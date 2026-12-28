/* Dates in the browser's time zone, written the way C-LINK screens write them: 2026-12-11 09:00. */

/** The first and last day of a range. */
export interface DateRange {
  /** The first day. */
  from: Date;
  /** The last day. */
  to: Date;
}

const two = (value: number) => String(value).padStart(2, "0");

export const formatDate = (date: Date) =>
  `${String(date.getFullYear()).padStart(4, "0")}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;

export const formatTime = (date: Date) => `${two(date.getHours())}:${two(date.getMinutes())}`;

export const formatDateTime = (date: Date, showTime = false) =>
  showTime ? `${formatDate(date)} ${formatTime(date)}` : formatDate(date);

export const isSameDay = (a: Date, b: Date) => formatDate(a) === formatDate(b);

export const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

/** 2026-12-11 00:00 – 23:59 on one day, and both dates otherwise. */
export function formatDateRange({ from, to }: DateRange, showTime = false): string {
  if (isSameDay(from, to)) {
    return showTime ? `${formatDateTime(from, true)} – ${formatTime(to)}` : formatDate(from);
  }
  return `${formatDateTime(from, showTime)} – ${formatDateTime(to, showTime)}`;
}

/** Days in the range, with the first and the last one. */
export function countDays(from: Date, to: Date): number {
  const day = (date: Date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.round((day(to) - day(from)) / 86_400_000) + 1;
}

/** Reads 9:05 or 0905. Gives null when it is not a time. */
export function parseTime(text: string): { hours: number; minutes: number } | null {
  const match = /^(\d{1,2}):?(\d{2})$/.exec(text.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours < 24 && minutes < 60 ? { hours, minutes } : null;
}

export function withTime(date: Date, time: { hours: number; minutes: number }): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), time.hours, time.minutes);
}

const datePattern = /(\d{4})[-/.年]\s?(\d{1,2})[-/.月]\s?(\d{1,2})日?/g;
const timePattern = /(?<![\d:])(\d{1,2}:\d{2})(?![\d:])/g;

function findDates(text: string): { dates: Date[]; times: { hours: number; minutes: number }[] } | null {
  const dates: Date[] = [];
  for (const [, year, month, day] of text.matchAll(datePattern)) {
    const date = new Date(Number(year), Number(month) - 1, Number(day));
    // 2026-02-30 would become 2 March.
    if (date.getMonth() !== Number(month) - 1 || date.getDate() !== Number(day)) return null;
    dates.push(date);
  }
  const times: { hours: number; minutes: number }[] = [];
  for (const [, time] of text.replace(datePattern, " ").matchAll(timePattern)) {
    const parsed = parseTime(time!);
    if (!parsed) return null;
    times.push(parsed);
  }
  return { dates, times };
}

/** Reads a typed date. Without a time it is 00:00. */
export function parseDate(text: string, showTime = false): Date | null {
  const found = findDates(text);
  if (!found || found.dates.length !== 1 || found.times.length > 1) return null;
  const time = found.times[0];
  return showTime && time ? withTime(found.dates[0]!, time) : found.dates[0]!;
}

/** Reads one or two typed dates. Without times the range runs from 00:00 to 23:59. */
export function parseDateRange(text: string, showTime = false): DateRange | null {
  const found = findDates(text);
  if (!found || found.dates.length < 1 || found.dates.length > 2 || found.times.length > 2) return null;
  const from = found.dates[0]!;
  const to = found.dates[1] ?? from;
  if (!showTime) return from <= to ? { from, to } : null;
  const range = {
    from: withTime(from, found.times[0] ?? { hours: 0, minutes: 0 }),
    to: withTime(to, found.times[1] ?? { hours: 23, minutes: 59 }),
  };
  return range.from <= range.to ? range : null;
}
