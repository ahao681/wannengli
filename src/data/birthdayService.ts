import * as Contacts from 'expo-contacts';
import * as Notifications from 'expo-notifications';
import type { Birthday } from '../types';
import { addDays, formatDate, parseDate, todayStr } from '../utils/date';
import { lunarBirthdayToSolar } from '../utils/lunar';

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

/** 每次启动重建通知，避免系统重启后丢失或重复 */
export async function rescheduleBirthdayNotifications(birthdays: Birthday[]): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  const granted = await requestNotificationPermission();
  if (!granted) return;

  const today = todayStr();
  const startYear = parseDate(today).getFullYear();

  for (const b of birthdays) {
    for (let year = startYear - 1; year <= startYear + 2; year++) {
      let occasion: string | null = null;
      if (b.type === 'lunar') {
        occasion = lunarBirthdayToSolar(year, b.month, b.day, b.leapMonth);
      } else {
        const candidate = `${year}-${String(b.month).padStart(2, '0')}-${String(b.day).padStart(2, '0')}`;
        const d = parseDate(candidate);
        if (d.getFullYear() === year && d.getMonth() + 1 === b.month && d.getDate() === b.day) {
          occasion = candidate;
        }
      }
      if (!occasion) continue;

      const reminderDate = addDays(occasion, -b.remindDaysBefore);
      if (reminderDate < today) continue;
      const d = parseDate(reminderDate);
      const prefix =
        b.remindDaysBefore === 0
          ? '今天是'
          : `${b.remindDaysBefore} 天后是`;
      const body =
        b.type === 'lunar'
          ? `${prefix}${b.name}的农历生日，记得准备祝福`
          : `${prefix}${b.name}的生日，记得准备祝福`;

      await Notifications.scheduleNotificationAsync({
        content: { title: '万能历 · 生日提醒', body, sound: true },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
          year: d.getFullYear(),
          month: d.getMonth() + 1,
          day: d.getDate(),
          hour: 9,
          minute: 0,
        },
      });
    }
  }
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
