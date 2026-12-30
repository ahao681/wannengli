import { Lunar, Solar } from 'lunar-javascript';
import { pad2 } from './date';

export interface LunarInfo {
  shortText: string;     // 格子小字：节气 / 传统节日 / 农历日
  monthText: string;     // 如 "正月"
  dayText: string;       // 如 "初一"
  isLeapMonth: boolean;
  festivals: string[];   // 农历与传统节日
  solarTerm: string;     // 节气名，空字符串表示无
}

export function getLunarInfo(year: number, month: number, day: number): LunarInfo {
  const lunar = Solar.fromYmd(year, month, day).getLunar();
  const monthNum = lunar.getMonth();
  const isLeapMonth = monthNum < 0;
  const monthText = lunar.getMonthInChinese();
  const dayText = lunar.getDayInChinese();
  const solarTerm = lunar.getJieQi() || '';
  const festivals = [...lunar.getFestivals(), ...lunar.getOtherFestivals()];

  let shortText = dayText === '初一' ? `${monthText}月` : dayText;
  if (solarTerm) shortText = solarTerm;
  else if (festivals.length > 0) shortText = festivals[0];

  return {
    shortText,
    monthText,
    dayText,
    isLeapMonth,
    festivals,
    solarTerm,
  };
}

/** 农历生日 → 指定公历年份对应的公历日期；闰月用负数月份表示 */
export function lunarBirthdayToSolar(
  solarYear: number,
  lunarMonth: number,
  lunarDay: number,
  leapMonth = false,
): string | null {
  const monthArg = leapMonth ? -Math.abs(lunarMonth) : Math.abs(lunarMonth);
  try {
    let lunar: InstanceType<typeof Lunar>;
    try {
      lunar = Lunar.fromYmd(solarYear, monthArg, lunarDay);
      if (lunar.getMonth() !== monthArg || lunar.getDay() !== lunarDay) {
        throw new Error('lunar date mismatch');
      }
    } catch {
      // 该农历年没有闰月，或该月没有三十，回退到普通月 / 廿九
      try {
        if (leapMonth) lunar = Lunar.fromYmd(solarYear, lunarMonth, lunarDay);
        else if (lunarDay === 30) lunar = Lunar.fromYmd(solarYear, lunarMonth, 29);
        else return null;
      } catch {
        return null;
      }
    }
    const solar = lunar.getSolar();
    return `${solar.getYear()}-${pad2(solar.getMonth())}-${pad2(solar.getDay())}`;
  } catch {
    return null;
  }
}
