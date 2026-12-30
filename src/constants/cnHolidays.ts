import type { CnYearSchedule, HolidayItem } from '../types';

/**
 * 国内放假调休数据，依据国务院办公厅每年发布的通知维护。
 * 每年 11 月左右发布次年安排后，在此追加一年的 schedule 即可。
 */
export const CN_SCHEDULES: CnYearSchedule[] = [
  {
    year: 2026,
    source: '国务院办公厅关于2026年部分节假日安排的通知（国办发明电〔2025〕7号）',
    notice: 'https://politics.people.com.cn/n1/2025/1104/c1001-40596715.html',
    periods: [
      { name: '元旦', start: '2026-01-01', end: '2026-01-03' },
      { name: '春节', start: '2026-02-15', end: '2026-02-23' },
      { name: '清明节', start: '2026-04-04', end: '2026-04-06' },
      { name: '劳动节', start: '2026-05-01', end: '2026-05-05' },
      { name: '端午节', start: '2026-06-19', end: '2026-06-21' },
      { name: '中秋节', start: '2026-09-25', end: '2026-09-27' },
      { name: '国庆节', start: '2026-10-01', end: '2026-10-07' },
    ],
    workdays: [
      '2026-01-04',
      '2026-02-14', '2026-02-28',
      '2026-05-09',
      '2026-09-20', '2026-10-10',
    ],
  },
  {
    year: 2027,
    source: '国务院办公厅关于2027年部分节假日安排的通知（国办发明电〔2026〕10号）',
    notice: 'https://www.gov.cn/zhengce/content/202611/content_7085101.htm',
    periods: [
      { name: '元旦', start: '2027-01-01', end: '2027-01-03' },
      { name: '春节', start: '2027-02-05', end: '2027-02-13' },
      { name: '清明节', start: '2027-04-03', end: '2027-04-05' },
      { name: '劳动节', start: '2027-05-01', end: '2027-05-05' },
      { name: '端午节', start: '2027-06-09', end: '2027-06-09' },
      { name: '中秋节', start: '2027-09-15', end: '2027-09-15' },
      { name: '国庆节', start: '2027-10-01', end: '2027-10-07' },
    ],
    workdays: [
      '2027-01-31', '2027-02-14',
      '2027-05-08',
      '2027-09-26', '2027-10-09',
    ],
  },
];

export function buildCnHolidayMap(): Record<string, HolidayItem[]> {
  const map: Record<string, HolidayItem[]> = {};
  const push = (date: string, item: HolidayItem) => {
    if (!map[date]) map[date] = [];
    map[date].push(item);
  };

  for (const schedule of CN_SCHEDULES) {
    for (const period of schedule.periods) {
      let cursor = period.start;
      while (cursor <= period.end) {
        const isFirstDay = cursor === period.start;
        push(cursor, {
          date: cursor,
          name: isFirstDay ? `${period.name} · 放假` : period.name,
          kind: 'cn',
          region: 'CN',
          detail: schedule.source,
        });
        cursor = nextDate(cursor);
      }
    }
    for (const date of schedule.workdays) {
      push(date, {
        date,
        name: '调休补班',
        kind: 'workday',
        region: 'CN',
        detail: schedule.source,
      });
    }
  }
  return map;
}

function nextDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d + 1);
  return formatDate(dt);
}

export function formatDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
