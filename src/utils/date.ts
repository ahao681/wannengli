export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatDate(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function parseDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(dateStr: string, days: number): string {
  const d = parseDate(dateStr);
  d.setDate(d.getDate() + days);
  return formatDate(d);
}

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function getWeekday(dateStr: string): number {
  return parseDate(dateStr).getDay();
}

/** 返回某月的日历网格，按周一为每周第一天，补 null 对齐 */
export function buildMonthGrid(year: number, month: number): Array<string | null> {
  const first = new Date(year, month - 1, 1);
  const mondayIndex = (first.getDay() + 6) % 7; // 周一=0 ... 周日=6
  const total = daysInMonth(year, month);
  const cells: Array<string | null> = [];
  for (let i = 0; i < mondayIndex; i++) cells.push(null);
  for (let d = 1; d <= total; d++) {
    cells.push(`${year}-${pad2(month)}-${pad2(d)}`);
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export function monthLabel(year: number, month: number): string {
  return `${year} 年 ${month} 月`;
}

export function shiftMonth(year: number, month: number, delta: number): [number, number] {
  const d = new Date(year, month - 1 + delta, 1);
  return [d.getFullYear(), d.getMonth() + 1];
}

export function todayStr(): string {
  return formatDate(new Date());
}
