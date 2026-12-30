export type HolidayKind =
  | 'cn'              // 国内放假
  | 'workday'         // 国内调休补班
  | 'foreign'         // 国外公共假日
  | 'solarTerm'       // 二十四节气
  | 'lunarFestival'   // 传统农历节日
  | 'birthday';       // 生日

export interface HolidayItem {
  date: string; // YYYY-MM-DD（本地日期，不含时区）
  name: string;
  kind: HolidayKind;
  region?: string; // CN / US / JP / ...
  detail?: string; // 补充信息，如当地语言名称
}

export interface DayInfo {
  date: string;
  year: number;
  month: number;
  day: number;
  weekday: number; // 0=周日 ... 6=周六
  isWeekend: boolean;
  isWorkdayOverride: boolean;  // 兼容旧字段：调休补班
  isMakeupWorkday: boolean;    // 调休补班（显示「班」）
  isRestDay: boolean;          // 休息日（法定放假或周末且非补班，显示「休」并标红）
  lunarText: string; // 农历日或节气
  items: HolidayItem[];
}

export type BirthdayType = 'solar' | 'lunar';

export interface Birthday {
  id: string;
  name: string;
  type: BirthdayType;
  month: number;       // 1-12
  day: number;         // 公历 1-31；农历 1-30
  leapMonth?: boolean; // 农历闰月
  remindDaysBefore: number; // 0 / 1 / 3 / 7
  note?: string;
  createdAt: number;
}

export interface CountryOption {
  code: string;
  name: string;
  flag?: string;
}

export interface CnHolidayPeriod {
  name: string;
  start: string; // YYYY-MM-DD
  end: string;   // YYYY-MM-DD
}

export interface CnYearSchedule {
  year: number;
  source: string;
  notice: string;
  periods: CnHolidayPeriod[];
  workdays: string[];
}
