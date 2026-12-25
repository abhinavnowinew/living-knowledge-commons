/* Calendar helpers for the monthly module costing tranche.
   Legacy day helpers remain for date maths; the interface uses module sub-components, not calendar days. */

export const DEFAULT_MONTH_KEY = '2026-12';
export const DEFAULT_TRANCHE = 200000;

export interface MonthPlan {
  key: string;
  year: number;
  monthIndex: number;
  label: string;
  shortLabel: string;
  daysInMonth: number;
  sundays: number;
  technicalDays: number;
  technicalDone: number;
  technicalToday: boolean;
  technicalLeft: number;
  leftDates: Date[];
  basis: 'remaining' | 'full';
  basisDays: number;
  rangeLabel: string;
  leftListLabel: string;
  isCurrentMonth: boolean;
  isFutureMonth: boolean;
  isPastMonth: boolean;
  today: Date;
  weeks: (Date | null)[][];
  tranche: number;
  perDay: number;
}

const pad2 = (n: number) => String(n).padStart(2, '0');

export function toMonthKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}`;
}

export function parseMonthKey(key: string): { year: number; monthIndex: number } {
  const match = /^(\d{4})-(\d{2})$/.exec(key);
  if (match) {
    const year = Number(match[1]);
    const monthIndex = Number(match[2]) - 1;
    if (monthIndex >= 0 && monthIndex <= 11) return { year, monthIndex };
  }
  return { year: 2026, monthIndex: 11 };
}

export function shiftMonthKey(key: string, delta: number): string {
  const { year, monthIndex } = parseMonthKey(key);
  const d = new Date(year, monthIndex + delta, 1);
  return toMonthKey(d);
}

export const isTechnicalDay = (date: Date): boolean => date.getDay() !== 0;

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

const monthLabel = (year: number, monthIndex: number, month: 'long' | 'short') =>
  new Date(year, monthIndex, 1).toLocaleDateString('en-IN', { month, year: 'numeric' });

export function formatDayMonth(date: Date): string {
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export function monthPlan(key: string, tranche: number, now: Date = new Date()): MonthPlan {
  const { year, monthIndex } = parseMonthKey(key);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const first = new Date(year, monthIndex, 1);

  const dates: Date[] = [];
  for (let day = 1; day <= daysInMonth; day += 1) dates.push(new Date(year, monthIndex, day));
  const technicalDates = dates.filter(isTechnicalDay);
  const sundays = daysInMonth - technicalDates.length;

  const diff = (year - today.getFullYear()) * 12 + (monthIndex - today.getMonth());
  const isPastMonth = diff < 0;
  const isCurrentMonth = diff === 0;
  const isFutureMonth = diff > 0;

  const technicalDone = technicalDates.filter((d) => d < today).length;
  const technicalToday = technicalDates.some((d) => sameDay(d, today));

  /* Days left after today for the current month; every working day for a
     future month; none for a past month. */
  const leftDates = isFutureMonth
    ? technicalDates
    : isCurrentMonth
      ? technicalDates.filter((d) => d > today)
      : [];

  const basis: 'remaining' | 'full' = leftDates.length > 0 ? 'remaining' : 'full';
  const basisDays = basis === 'remaining' ? leftDates.length : technicalDates.length;
  const perDay = basisDays > 0 ? tranche / basisDays : 0;

  const rangeLabel =
    basis === 'remaining' && leftDates.length > 0
      ? `${formatDayMonth(leftDates[0])} – ${formatDayMonth(leftDates[leftDates.length - 1])}`
      : monthLabel(year, monthIndex, 'long');
  const leftListLabel = leftDates.map((d) => String(d.getDate())).join(', ');

  /* Monday-first calendar grid */
  const offset = (first.getDay() + 6) % 7;
  const cells: (Date | null)[] = [...Array.from({ length: offset }, () => null), ...dates];
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (Date | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  return {
    key: `${year}-${pad2(monthIndex + 1)}`,
    year,
    monthIndex,
    label: monthLabel(year, monthIndex, 'long'),
    shortLabel: monthLabel(year, monthIndex, 'short'),
    daysInMonth,
    sundays,
    technicalDays: technicalDates.length,
    technicalDone,
    technicalToday,
    technicalLeft: leftDates.length,
    leftDates,
    basis,
    basisDays,
    rangeLabel,
    leftListLabel,
    isCurrentMonth,
    isFutureMonth,
    isPastMonth,
    today,
    weeks,
    tranche,
    perDay,
  };
}
