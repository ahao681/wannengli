import type { Birthday } from '../types';
import { addDays, formatDate, pad2 } from '../utils/date';
import { lunarBirthdayToSolar } from '../utils/lunar';

/**
 * 生日提醒的「排程决策」纯函数模块。
 *
 * 该文件不依赖 expo-notifications / AsyncStorage / React Native，
 * 只依赖日期与农历换算工具，可被 Node 脚本直接导入测试。
 */

/** 常规提醒固定时刻：上午 09:00 */
export const REMINDER_HOUR = 9;
export const REMINDER_MINUTE = 0;

/** 当天补发通知的延迟秒数：排程后约 5 秒弹出，让用户马上看到 */
export const CATCHUP_DELAY_SECONDS = 5;

/**
 * 当天提醒去重标记前缀（服务层写、storage 层扫描时也用同一个常量）。
 * 完整标记形如 `bday-catchup:<birthdayId>:<YYYY-MM-DD>`。
 */
export const CATCHUP_MARKER_PREFIX = 'bday-catchup:';

export const REMINDER_TITLE = '万能历 · 生日提醒';

export type ReminderKind = 'calendar' | 'immediate';

export interface ReminderPlanItem {
  birthdayId: string;
  /** calendar：按日期组件在提醒日 09:00 触发；immediate：排程后立即（延迟数秒）补发 */
  kind: ReminderKind;
  /** 触发日 YYYY-MM-DD；immediate 时即为当天 */
  date: string;
  title: string;
  body: string;
}

/** 当天补发去重标记的完整 key，同时用于 AsyncStorage 与 plan 的 alreadyNotified 集合 */
export function catchupMarkerKey(birthdayId: string, date: string): string {
  return `${CATCHUP_MARKER_PREFIX}${birthdayId}:${date}`;
}

function isValidSolarDate(dateStr: string): boolean {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

/** 某个公历年份内该生日的公历日期（农历会自动换算），无效日期返回 null */
function occasionInYear(b: Birthday, year: number): string | null {
  if (b.type === 'lunar') {
    return lunarBirthdayToSolar(year, b.month, b.day, b.leapMonth);
  }
  const candidate = `${year}-${pad2(b.month)}-${pad2(b.day)}`;
  return isValidSolarDate(candidate) ? candidate : null;
}

/** 收集 [startYear-1, startYear+2] 范围内的所有生日公历日期，升序 */
function collectOccasions(b: Birthday, startYear: number): string[] {
  const occasions: string[] = [];
  for (let year = startYear - 1; year <= startYear + 2; year++) {
    const occasion = occasionInYear(b, year);
    if (!occasion) continue;
    if (occasions.includes(occasion)) continue;
    occasions.push(occasion);
  }
  occasions.sort();
  return occasions;
}

/** 提醒文案：生日当天（或提前天数为 0）用「今天是…」，其余用「N 天后是…」 */
function buildBody(b: Birthday, remindDaysBefore: number, onBirthday: boolean): string {
  const subject = b.type === 'lunar' ? `${b.name}的农历生日` : `${b.name}的生日`;
  if (onBirthday) return `今天是${subject}，记得准备祝福`;
  return `${remindDaysBefore} 天后是${subject}，记得准备祝福`;
}

/** 规范化 remindDaysBefore：非法值兜底为 1，负数兜底为 0 */
function normalizeRemindDays(value: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.max(0, Math.floor(value));
}

/**
 * 计算一次排程应该产出哪些通知。
 *
 * 规则：
 * 1. 生日就在今天 → 保证今天收到一次「今天是…」提醒，且当天只提醒一次：
 *    - 提前天数为 0 且当前还没到 09:00 → 正常按 09:00 排程（不提前弹，也不看当天标记，
 *      避免 08:00 排程写下标记后 08:30 重启漏排今天 09:00 的提醒）；
 *    - 其余情况（提前提醒日已过今天，或今天 09:00 已到/已过）→ 立即补发一条，
 *      仅当当天没有标记时才补发（今天 09:00 的 calendar 已排/已投递时标记已存在，不会重复弹）。
 * 2. 生日不在今天 → 保持原有逻辑：提醒日 = 生日 - 提前天数，09:00 触发；
 *    提醒日早于今天（已错过）或提醒日是今天但 09:00 已过，则不再排程。
 * 3. 同一生日同一天最多补发一次（通过 alreadyNotified 传入的标记判断）。
 *
 * @param birthdays 生日列表
 * @param now 当前时间
 * @param alreadyNotified 当天「已安排过提醒 / 已提醒过」的标记集合（完整标记 key，见 catchupMarkerKey）
 */
export function planBirthdayReminders(
  birthdays: Birthday[],
  now: Date = new Date(),
  alreadyNotified: ReadonlySet<string> = new Set<string>(),
): ReminderPlanItem[] {
  const today = formatDate(now);
  const startYear = now.getFullYear();
  // 今天 09:00 的时间点，用于判断「应提醒时刻是否已过」
  const todayReminderTime = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    REMINDER_HOUR,
    REMINDER_MINUTE,
    0,
    0,
  );
  const isBeforeReminderTime = now.getTime() < todayReminderTime.getTime();

  const plan: ReminderPlanItem[] = [];

  for (const b of birthdays) {
    const remindDaysBefore = normalizeRemindDays(b.remindDaysBefore);
    const markerKey = catchupMarkerKey(b.id, today);
    const alreadyNotifiedToday = alreadyNotified.has(markerKey);

    for (const occasion of collectOccasions(b, startYear)) {
      if (occasion === today) {
        // 生日当天：必须让用户今天收到「今天是…」提醒
        if (remindDaysBefore === 0 && isBeforeReminderTime) {
          // 9 点前且提前天数为 0：正常排今天 09:00。
          // 这里刻意不看 alreadyNotifiedToday：08:00 排程会写下当天标记，
          // 若受标记约束，08:30 重启就会漏排今天 09:00 的这条提醒。
          plan.push({
            birthdayId: b.id,
            kind: 'calendar',
            date: today,
            title: REMINDER_TITLE,
            body: buildBody(b, remindDaysBefore, true),
          });
        } else if (!alreadyNotifiedToday) {
          // 应提醒时刻已过（提前提醒日已过去，或今天 09:00 已过）→ 立即补发；
          // 当天已安排/已发过（标记存在，含 09:00 calendar 已排或已投递）则不再补发。
          plan.push({
            birthdayId: b.id,
            kind: 'immediate',
            date: today,
            title: REMINDER_TITLE,
            body: buildBody(b, remindDaysBefore, true),
          });
        }
        continue;
      }

      // 非当天的生日：常规提前提醒
      const reminderDate = addDays(occasion, -remindDaysBefore);
      if (reminderDate < today) continue; // 提醒日已过，无法再排
      if (reminderDate === today && !isBeforeReminderTime) continue; // 今天 09:00 已过
      plan.push({
        birthdayId: b.id,
        kind: 'calendar',
        date: reminderDate,
        title: REMINDER_TITLE,
        body: buildBody(b, remindDaysBefore, remindDaysBefore === 0),
      });
    }
  }

  return plan;
}
