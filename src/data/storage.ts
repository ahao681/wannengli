import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_COUNTRIES } from '../constants/countries';
import type { Birthday, HolidayItem } from '../types';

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
