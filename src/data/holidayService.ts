import Constants from 'expo-constants';
import { buildCnHolidayMap } from '../constants/cnHolidays';
import type { Birthday, DayInfo, HolidayItem } from '../types';
import { getWeekday, parseDate } from '../utils/date';
import { getLunarInfo, lunarBirthdayToSolar } from '../utils/lunar';
import {
  readForeignCache,
  readStaleForeignCache,
  writeForeignCache,
} from './storage';

const API_BASE =
  (Constants.expoConfig?.extra?.holidayApiBase as string | undefined) ??
  'https://date.nager.at/api/v3';

interface NagerHoliday {
  date: string;
  localName?: string;
  name: string;
  countryCode: string;
  global?: boolean;
  types?: string[];
}

export const CN_HOLIDAY_MAP = buildCnHolidayMap();

/** 拉取指定年份、指定国家的国外公共假日，带本地缓存与离线兜底 */
export async function loadForeignHolidays(
  year: number,
  countryCodes: string[],
): Promise<Record<string, HolidayItem[]>> {
  const entries = await Promise.all(
    countryCodes.map(async (code) => {
      const cached = await readForeignCache(year, code);
      if (cached) return [code, cached.items] as const;

      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 8000);
        const res = await fetch(`${API_BASE}/PublicHolidays/${year}/${code}`, {
          signal: controller.signal,
        });
        clearTimeout(timer);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as NagerHoliday[];
        const items: HolidayItem[] = (Array.isArray(data) ? data : [])
          .filter((h) => h.types?.includes('Public') ?? true)
          .map((h) => ({
            date: h.date.slice(0, 10),
            name: h.name,
            kind: 'foreign' as const,
            region: code,
            detail: h.localName && h.localName !== h.name ? h.localName : undefined,
          }));
        await writeForeignCache(year, code, items);
        return [code, items] as const;
      } catch {
        return [code, await readStaleForeignCache(year, code)] as const;
      }
    }),
  );

  const map: Record<string, HolidayItem[]> = {};
  for (const [code, items] of entries) {
    for (const item of items) {
      if (!map[item.date]) map[item.date] = [];
      map[item.date].push(item);
    }
  }
  return map;
}

/**
 * 生成指定公历年份内所有生日的日期映射（含农历生日换算）。
 * 按查看年份生成，而不是只算"下一次"，否则切换月份后其他月份的生日不会显示。
 */
export function buildBirthdayMap(
  birthdays: Birthday[],
  year: number = new Date().getFullYear(),
): Record<string, HolidayItem[]> {
  const map: Record<string, HolidayItem[]> = {};
  const prefix = `${year}-`;
  for (const b of birthdays) {
    // 农历腊月可能落在次年公历 1 月，故向前后各扩一年再按目标年份过滤
    for (let y = year - 1; y <= year + 1; y++) {
      let date: string | null;
      if (b.type === 'lunar') {
        date = lunarBirthdayToSolar(y, b.month, b.day, b.leapMonth);
      } else {
        date = `${y}-${String(b.month).padStart(2, '0')}-${String(b.day).padStart(2, '0')}`;
        if (!isValidSolarDate(date)) date = null;
      }
      if (!date || !date.startsWith(prefix)) continue;
      if (!map[date]) map[date] = [];
      map[date].push({
        date,
        name: `${b.name} 生日`,
        kind: 'birthday',
        detail: b.type === 'lunar' ? '农历生日' : '公历生日',
      });
    }
  }
  return map;
}

/** 计算生日下一次公历 occurrence */
export function nextOccurrence(b: Birthday, fromDate: string): string | null {
  const from = parseDate(fromDate);
  const startYear = from.getFullYear();
  const candidates: string[] = [];
  for (let year = startYear - 1; year <= startYear + 2; year++) {
    let dateStr: string | null;
    if (b.type === 'lunar') {
      dateStr = lunarBirthdayToSolar(year, b.month, b.day, b.leapMonth);
    } else {
      dateStr = `${year}-${String(b.month).padStart(2, '0')}-${String(b.day).padStart(2, '0')}`;
      if (!isValidSolarDate(dateStr)) dateStr = null;
    }
    if (dateStr) candidates.push(dateStr);
  }
  candidates.sort();
  return candidates.find((d) => d >= fromDate) ?? null;
}

function isValidSolarDate(dateStr: string): boolean {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

export interface DayContext {
  foreignMap: Record<string, HolidayItem[]>;
  birthdayMap: Record<string, HolidayItem[]>;
}

export function getDayInfo(dateStr: string, ctx: DayContext): DayInfo {
  const d = parseDate(dateStr);
  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  const day = d.getDate();
  const weekday = getWeekday(dateStr);
  const lunar = getLunarInfo(year, month, day);

  const items: HolidayItem[] = [
    ...(CN_HOLIDAY_MAP[dateStr] ?? []),
    ...(ctx.foreignMap[dateStr] ?? []),
    ...(ctx.birthdayMap[dateStr] ?? []),
  ];

  // 农历传统节日与节气（避免与国内放假重名时重复展示）
  if (lunar.solarTerm) {
    items.push({ date: dateStr, name: lunar.solarTerm, kind: 'solarTerm' });
  }
  for (const festival of lunar.festivals) {
    if (!items.some((i) => i.name.includes(festival))) {
      items.push({ date: dateStr, name: festival, kind: 'lunarFestival' });
    }
  }

  const isWeekend = weekday === 0 || weekday === 6;
  const isMakeupWorkday = items.some((i) => i.kind === 'workday');
  const isStatutoryRest = items.some((i) => i.kind === 'cn');
  // 只有「法定放假」和「周末」才算休息日；调休补班覆盖周末，不标红
  const isRestDay = !isMakeupWorkday && (isStatutoryRest || isWeekend);

  return {
    date: dateStr,
    year,
    month,
    day,
    weekday,
    isWeekend,
    isWorkdayOverride: isMakeupWorkday,
    isMakeupWorkday,
    isRestDay,
    lunarText: lunar.shortText,
    items,
  };
}
