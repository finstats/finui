// FinUI: date-picker, the rules that are not drawing: a day typed into its field, read in the ways people write one:
// 2026-10-05, 5.10.2026, 05/10/2026 (day first, as most of the world writes it), 5 October 2026, Oct 5, 2026. Pure;
// tested in FinUI's repository.

import { allowed, type Limits } from './calendar.dates';

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** The day as YYYY-MM-DD; null for one there is not (31 February, a thirteenth month). */
function toKey(year: string, month: number | null, day: string): string | null {
  if (!month) return null;
  const date = new Date(Date.UTC(Number(year), month - 1, Number(day)));
  if (date.getUTCFullYear() !== Number(year) || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== Number(day)) return null;
  return date.toISOString().slice(0, 10);
}

const bare = (word: string) => word.toLowerCase().replace(/\.$/, '');

/** Which month a word is, 1 to 12: as the language writes it, whole or from its third letter on, or in English. */
function monthNamed(word: string, names: string[][]): number | null {
  const typed = bare(word);
  const is = (form: string) => bare(form) === typed || (typed.length >= 3 && bare(form).startsWith(typed));
  const own = names.findIndex((forms) => forms.some(is));
  const index = own >= 0 ? own : MONTHS.indexOf(typed.slice(0, 3));
  return index < 0 ? null : index + 1;
}

/** The day `text` names, as YYYY-MM-DD; null when it names none. `names`: the months as a language writes them, twelve
 *  lists of forms ('oktober', 'okt.'), read beside the English. */
export function parseDay(text: string, names: string[][] = []): string | null {
  const typed = text.trim();

  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(typed);
  if (iso) return toKey(iso[1]!, Number(iso[2]), iso[3]!);

  const numbers = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec(typed);
  if (numbers) return toKey(numbers[3]!, Number(numbers[2]), numbers[1]!);

  const dayFirst = /^(\d{1,2})\.?\s+(\p{L}+)\.?,?\s+(\d{4})$/iu.exec(typed);
  if (dayFirst) return toKey(dayFirst[3]!, monthNamed(dayFirst[2]!, names), dayFirst[1]!);

  const monthFirst = /^(\p{L}+)\.?\s+(\d{1,2}),?\s+(\d{4})$/iu.exec(typed);
  if (monthFirst) return toKey(monthFirst[3]!, monthNamed(monthFirst[1]!, names), monthFirst[2]!);

  return null;
}

/** Why a typed day is not taken: it names none, or one that cannot be chosen. */
export type Wrong = 'not_a_day' | 'outside';

export interface Reading extends Limits {
  /** Asked first; null leaves it to parseDay. */
  parse?: (text: string) => string | null;
  /** The months as the language writes them. */
  months?: string[][];
}

/** The day somebody typed, or what is wrong with it. */
export function readDay(text: string, { parse, months, ...limits }: Reading = {}): { day: string; wrong?: undefined } | { day?: undefined; wrong: Wrong } {
  const day = parse?.(text) ?? parseDay(text, months);
  if (!day) return { wrong: 'not_a_day' };
  return allowed(day, limits) ? { day } : { wrong: 'outside' };
}
