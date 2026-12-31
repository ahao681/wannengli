import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_COUNTRIES } from '../constants/countries';
import type { Birthday, HolidayItem } from '../types';
import { CATCHUP_MARKER_PREFIX } from './birthdayReminderPlan';

const KEYS = {
  birthdays: 'wannengli:birthdays',
  countries: 'wannengli:countries',
  foreignCache: (year: number, code: string) => `wannengli:foreign:${year}:${code}`,
};

const CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export async function loadBirthdays(): Promise<Birthday[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.birthdays);
    return raw ? (JSON.parse(raw) as Birthday[]) : [];
  } catch {
    return [];
  }
}

export async function saveBirthdays(list: Birthday[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.birthdays, JSON.stringify(list));
}

export async function loadCountries(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.countries);
    return raw ? (JSON.parse(raw) as string[]) : DEFAULT_COUNTRIES;
  } catch {
    return DEFAULT_COUNTRIES;
  }
}

export async function saveCountries(codes: string[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.countries, JSON.stringify(codes));
}

interface ForeignCache {
  updatedAt: number;
  items: HolidayItem[];
}

export async function readForeignCache(
  year: number,
  countryCode: string,
): Promise<ForeignCache | null> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.foreignCache(year, countryCode));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ForeignCache;
    if (Date.now() - parsed.updatedAt > CACHE_TTL_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function writeForeignCache(
  year: number,
  countryCode: string,
  items: HolidayItem[],
): Promise<void> {
  try {
    await AsyncStorage.setItem(
      KEYS.foreignCache(year, countryCode),
      JSON.stringify({ updatedAt: Date.now(), items } satisfies ForeignCache),
    );
  } catch {
    // 缓存写入失败不影响主流程
  }
}

/** 读取过期缓存作为离线兜底 */
export async function readStaleForeignCache(
  year: number,
  countryCode: string,
): Promise<HolidayItem[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.foreignCache(year, countryCode));
    return raw ? (JSON.parse(raw) as ForeignCache).items ?? [] : [];
  } catch {
    return [];
  }
}

/**
 * 读取「生日当天提醒」的去重标记。
 * 标记语义：这条生日今天已经安排过提醒（今天 09:00 的 calendar 或当天补发）／已经提醒过。
 * 只保留 date 当天的标记，更早的标记会在读取时被清理，避免 key 无限增长。
 *
 * @param date 当天日期 YYYY-MM-DD
 * @returns 当天的标记 key 集合（形如 bday-catchup:<birthdayId>:<YYYY-MM-DD>）
 */
export async function readBirthdayCatchupMarkers(date: string): Promise<Set<string>> {
  try {
    const allKeys = await AsyncStorage.getAllKeys();
    const markers = allKeys.filter((key) => key.startsWith(CATCHUP_MARKER_PREFIX));
    const todaySuffix = `:${date}`;
    const fresh = markers.filter((key) => key.endsWith(todaySuffix));
    const stale = markers.filter((key) => !key.endsWith(todaySuffix));
    if (stale.length > 0) {
      await AsyncStorage.multiRemove(stale);
    }
    return new Set(fresh);
  } catch {
    return new Set<string>();
  }
}

/**
 * 写入「生日当天提醒」的去重标记。
 * 写入失败不影响主流程（最坏情况是下次启动重复补发一次）。
 */
export async function writeBirthdayCatchupMarkers(keys: string[]): Promise<void> {
  if (keys.length === 0) return;
  try {
    await AsyncStorage.multiSet(keys.map((key) => [key, '1'] as [string, string]));
  } catch {
    // 标记写入失败时忽略：通知已经发出，去重标记只是体验优化
  }
}
