// FinUI: calendar's dates. A day is its key, 'YYYY-MM-DD', and worked out in UTC: a day is a day, whatever the clock does
// that night. Pure, so a test reads it without a page.

export interface DayRange { from: string | null; to: string | null }

/** What is picked in each mode: a day, several of them in order, or a range. */
export interface Picked { single: string; multiple: string[]; range: DayRange }
export type Mode = keyof Picked;

export interface Limits { min?: string | null; max?: string | null }

const DAY = 86_400_000;
const toDate = (key: string) => {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(Date.UTC(year!, month! - 1, day));
};
const toKey = (date: Date) => date.toISOString().slice(0, 10);

/** Today where the person is, as a key. */
export function today(): string {
  const now = new Date();
  return toKey(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
}

export const addDays = (key: string, n: number): string => toKey(new Date(toDate(key).getTime() + n * DAY));

/** How many days `to` is after `from`. */
export const daysBetween = (from: string, to: string): number => (toDate(to).getTime() - toDate(from).getTime()) / DAY;

/** The same day `n` months on, or the month's last when it has no such day (31 January → 28 February). */
export function addMonths(key: string, n: number): string {
  const date = toDate(key);
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + n;
  const last = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return toKey(new Date(Date.UTC(year, month, Math.min(date.getUTCDate(), last))));
}

/** The first day of the month a day is in. */
export const monthOf = (key: string): string => `${key.slice(0, 7)}-01`;

/** How many days into its week a day is. */
const intoWeek = (key: string, weekStart: number) => (toDate(key).getUTCDay() - weekStart + 7) % 7;

/** The month a day is in, as whole weeks of seven, no fewer than `atLeast`; `weekStart` 1 is Monday, 0 Sunday. */
export function weeks(key: string, weekStart = 1, atLeast = 0): { key: string; inMonth: boolean }[][] {
  const first = monthOf(key);
  const inMonth = (day: string) => monthOf(day) === first;
  const rows = [];
  let start = addDays(first, -intoWeek(first, weekStart));
  do {
    const week = [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(start, i));
    rows.push(week.map((key) => ({ key, inMonth: inMonth(key) })));
    start = addDays(start, 7);
  } while (inMonth(start) || rows.length < atLeast);
  return rows;
}

/** Where a key takes the focus in a grid of days; null for a key that moves nothing. Shift with Page keys moves a year. */
export function move(day: string, key: string, weekStart = 1, shift = false): string | null {
  switch (key) {
    case 'ArrowRight': return addDays(day, 1);
    case 'ArrowLeft': return addDays(day, -1);
    case 'ArrowDown': return addDays(day, 7);
    case 'ArrowUp': return addDays(day, -7);
    case 'Home': return addDays(day, -intoWeek(day, weekStart));
    case 'End': return addDays(day, 6 - intoWeek(day, weekStart));
    case 'PageUp': return addMonths(day, shift ? -12 : -1);
    case 'PageDown': return addMonths(day, shift ? 12 : 1);
    default: return null;
  }
}

/** A day between `min` and `max`, either of which may be left out. */
export const allowed = (key: string, { min, max }: Limits = {}): boolean => (!min || key >= min) && (!max || key <= max);

/** The day itself, or the first or the last there is when it is outside them. */
export function within(key: string, { min, max }: Limits): string {
  if (min && key < min) return min;
  return max && key > max ? max : key;
}

/** The first of the `months` side by side that show `day`: `first` still, when they do already, or no further from it than
 *  that takes. The last of them is never past the month of `max`. */
export function showing(first: string, day: string, months = 1, { max }: Limits = {}): string {
  const month = monthOf(day);
  let to = first;
  if (month < first) to = month;
  else if (month > addMonths(first, months - 1)) to = addMonths(month, 1 - months);
  const latest = max && addMonths(monthOf(max), 1 - months);
  return latest && to > latest ? latest : to;
}

const PICK: { [M in Mode]: (value: Picked[M] | null, key: string, limit: number) => Picked[M] } = {
  single: (_, key) => key,
  multiple: (days, key, limit) => {
    if (!days) return [key];
    if (days.includes(key)) return days.filter((day) => day !== key);
    return days.length >= limit ? days : [...days, key].sort();
  },
  range: (range, key) => {
    if (!range?.from || range.to) return { from: key, to: null };
    return key < range.from ? { from: key, to: range.from } : { from: range.from, to: key };
  },
};

/** What a click on `key` makes of `value`: single, one day; multiple, days in order, toggled, at most `limit`; range, the
 *  first click starts it, the second ends it either way round, a third starts again. */
export function pick<M extends Mode>(
  mode: M,
  value: Picked[M] | null,
  key: string,
  { limit = Infinity, ...limits }: Limits & { limit?: number } = {},
): Picked[M] | null {
  return allowed(key, limits) ? PICK[mode](value, key, limit) : value;
}

const DAYS: { [M in Mode]: (value: Picked[M]) => (string | null)[] } = {
  single: (day) => [day],
  multiple: (days) => days,
  range: ({ from, to }) => [from, to],
};

/** The days picked: the day, each of the days, or the range's two ends. */
export const daysOf = <M extends Mode>(mode: M, value: Picked[M] | null): (string | null)[] =>
  (value === null ? [] : DAYS[mode](value));

/** Is `key` one of the days picked. */
export const picked = <M extends Mode>(mode: M, value: Picked[M] | null, key: string): boolean => daysOf(mode, value).includes(key);

/** Inside a range, its ends included. */
export const inRange = (key: string, range: DayRange | null): boolean =>
  !!range?.from && !!range.to && key >= range.from && key <= range.to;
