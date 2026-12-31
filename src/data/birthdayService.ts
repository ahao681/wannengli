import * as Contacts from 'expo-contacts';
import * as Notifications from 'expo-notifications';
import type { Birthday } from '../types';
import { formatDate, parseDate } from '../utils/date';
import {
  CATCHUP_DELAY_SECONDS,
  catchupMarkerKey,
  planBirthdayReminders,
  REMINDER_HOUR,
  REMINDER_MINUTE,
  REMINDER_TITLE,
  type ReminderPlanItem,
} from './birthdayReminderPlan';
import { readBirthdayCatchupMarkers, writeBirthdayCatchupMarkers } from './storage';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function requestNotificationPermission(): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

/** 尚未触发的当天补发通知（cancelAll 之后需要重新排上，避免被二次 reschedule 冲掉） */
interface PendingCatchup {
  key: string;
  birthdayId: string;
  title: string;
  body: string;
}

/** 排程一条「立即补发」通知（延迟数秒）；data 里记录去重 key，供二次 reschedule 识别并保留 */
async function scheduleCatchup(
  title: string,
  body: string,
  key: string,
  birthdayId: string,
): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: { title, body, sound: true, data: { catchupKey: key, birthdayId } },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: CATCHUP_DELAY_SECONDS,
      repeats: false,
    },
  });
}

/** 读取当前仍挂起的当天补发通知（含其去重 key） */
async function collectPendingCatchups(): Promise<PendingCatchup[]> {
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    const result: PendingCatchup[] = [];
    for (const request of scheduled) {
      const data = request.content?.data as
        | { catchupKey?: unknown; birthdayId?: unknown }
        | undefined;
      const key = typeof data?.catchupKey === 'string' ? data.catchupKey : null;
      if (!key) continue;
      result.push({
        key,
        birthdayId: typeof data?.birthdayId === 'string' ? data.birthdayId : '',
        title: request.content?.title ?? REMINDER_TITLE,
        body: request.content?.body ?? '',
      });
    }
    return result;
  } catch {
    return [];
  }
}

/** 把单条排程计划交给 expo-notifications：calendar 按日期组件 09:00，immediate 延迟数秒立即弹出 */
async function schedulePlanItem(item: ReminderPlanItem): Promise<void> {
  if (item.kind === 'immediate') {
    await scheduleCatchup(
      item.title,
      item.body,
      catchupMarkerKey(item.birthdayId, item.date),
      item.birthdayId,
    );
    return;
  }

  const d = parseDate(item.date);
  await Notifications.scheduleNotificationAsync({
    content: { title: item.title, body: item.body, sound: true },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
      year: d.getFullYear(),
      month: d.getMonth() + 1,
      day: d.getDate(),
      hour: REMINDER_HOUR,
      minute: REMINDER_MINUTE,
    },
  });
}

/**
 * 每次启动重建通知，避免系统重启后丢失或重复。
 * 排程决策由纯函数 planBirthdayReminders 给出，这里只负责：
 * 保留仍挂起的当天补发 → 取消旧通知 → 读取去重标记 → 调 plan → 调 expo-notifications 排程 → 写回去重标记。
 */
export async function rescheduleBirthdayNotifications(birthdays: Birthday[]): Promise<void> {
  const pendingCatchups = await collectPendingCatchups();
  await Notifications.cancelAllScheduledNotificationsAsync();
  const granted = await requestNotificationPermission();
  if (!granted) return;

  const now = new Date();
  const today = formatDate(now);
  const todaySuffix = `:${today}`;
  const aliveIds = new Set(birthdays.map((b) => b.id));
  const alreadyNotified = await readBirthdayCatchupMarkers(today);
  const plan = planBirthdayReminders(birthdays, now, alreadyNotified);

  // 已经排好但还没弹出的当天补发通知：cancelAll 会把它一起清掉，
  // 由于去重标记已经写入、plan 不会再产出，所以必须在这里原样补排，否则这次提醒会丢。
  const catchupKeys: string[] = [];
  for (const pending of pendingCatchups) {
    if (!pending.key.endsWith(todaySuffix)) continue; // 跨天的旧补发直接丢弃
    if (!aliveIds.has(pending.birthdayId)) continue; // 生日已被删除
    if (catchupKeys.includes(pending.key)) continue;
    try {
      await scheduleCatchup(pending.title, pending.body, pending.key, pending.birthdayId);
      catchupKeys.push(pending.key);
    } catch {
      // 补排失败则丢弃标记语义：本次不再写入，下次启动可重试
      continue;
    }
  }

  for (const item of plan) {
    const key = catchupMarkerKey(item.birthdayId, item.date);
    // 同一个 key 的挂起补发刚刚已经被原样重排，plan 若再产出就跳过，避免同 key 排两条
    if (item.kind === 'immediate' && catchupKeys.includes(key)) continue;
    try {
      await schedulePlanItem(item);
    } catch {
      // 单条排程失败不影响其它通知；当天补发失败时不写去重标记，下次启动可重试
      continue;
    }
    // 当天标记语义 = 「这条生日今天已经安排过提醒 / 已经提醒过」：
    // immediate 补发要记，今天 09:00 的 calendar 也要记，否则 09:00 投递完后再次启动会再补发一条（当天弹两次）
    if (item.kind === 'immediate' || item.date === today) {
      if (!catchupKeys.includes(key)) catchupKeys.push(key);
    }
  }

  await writeBirthdayCatchupMarkers(catchupKeys);
}

export interface ImportedBirthday {
  name: string;
  month: number;
  day: number;
  type: 'solar' | 'lunar';
}

/** 从通讯录导入带生日字段的联系人（跳过已存在的同名同日期项） */
export async function importBirthdaysFromContacts(
  existing: Birthday[],
): Promise<ImportedBirthday[]> {
  const { status } = await Contacts.requestPermissionsAsync();
  if (status !== 'granted') return [];

  const contacts = await Contacts.Contact.getAll();

  const result: ImportedBirthday[] = [];
  for (const contact of contacts) {
    const [fullName, solar, lunar] = await Promise.all([
      contact.getFullName(),
      contact.getBirthday(),
      contact.getNonGregorianBirthday(),
    ]);
    if (!fullName) continue;

    let item: ImportedBirthday | null = null;
    if (lunar && lunar.calendar === Contacts.NonGregorianCalendar.chinese) {
      if (lunar.month >= 1 && lunar.month <= 12 && lunar.day >= 1 && lunar.day <= 30) {
        item = { name: fullName, month: lunar.month, day: lunar.day, type: 'lunar' };
      }
    } else if (solar) {
      if (solar.month >= 1 && solar.month <= 12 && solar.day >= 1 && solar.day <= 31) {
        item = { name: fullName, month: solar.month, day: solar.day, type: 'solar' };
      }
    }

    if (!item) continue;
    if (existing.some((e) => e.name === item!.name && e.month === item!.month && e.day === item!.day)) {
      continue;
    }
    result.push(item);
  }
  return result;
}

export function daysUntil(dateStr: string): number {
  const target = parseDate(dateStr);
  const now = parseDate(formatDate(new Date()));
  return Math.round((target.getTime() - now.getTime()) / (24 * 60 * 60 * 1000));
}
