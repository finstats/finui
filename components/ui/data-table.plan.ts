// FinUI: data-table, what a cell is worth when a column is sorted. A table sorts by what its cells *mean*, not what they
// say: "3d 2h", "1.4 GB", "42%", "1:02:03" and "1,204" all sort by their value. Empty cells go last in either direction,
// as does a word among dates ("Never"). Pure; tested in FinUI's repository.

import { locale, say } from '../../lib/i18n';

export type SortDir = 'asc' | 'desc';

/** What a cell is worth: its number when it has one, the words it says, and whether the number is a moment in time. */
export interface CellValue {
  number: number | null;
  text: string;
  date?: boolean;
}

// ---------------------------------------------------------------- reading text

const BYTES: Record<string, number> = { B: 1, KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3, TB: 1024 ** 4, PB: 1024 ** 5 };
const RATES: Record<string, number> = { kbps: 1e3, Mbps: 1e6 };
const SCALE: Record<string, number> = { K: 1e3, M: 1e6, B: 1e9 };

// Durations and "5 of 26" as the app writes them, from the words it handed FinUI (`units`: `{count}` templates for days,
// hours, minutes and seconds, and `of`); English and the Nordic letters are always read too.
const SECONDS = { days: 86400, hours: 3600, minutes: 60, seconds: 1 };
const KNOWN: [string, number][] = [['d', 86400], ['h', 3600], ['t', 3600], ['m', 60], ['min', 60], ['s', 1]];

interface Reader {
  /** What stands between thousands, and before the decimals. */
  group: string;
  decimal: string;
  /** The seconds in one of each unit the language writes. */
  units: Map<string, number>;
  /** One step of a duration: "3 d". */
  step: RegExp;
  /** "5 of 26" in the app's words, and which of its two numbers is the value. */
  share: { pattern: RegExp; group: number } | null;
}

const escaped = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The value is the placeholder that is not the total: "{seen} of {total}", "{total} में से {seen}". */
function shareReader(of: string): Reader['share'] {
  if (!of.includes('{total}')) return null;
  const names = [...of.matchAll(/\{([a-z_]+)\}/g)].map((m) => m[1]);
  const words = of.split(/\{[a-z_]+\}/).map((word) => escaped(word.trim()).replace(/\s+/g, '\\s*'));
  return { pattern: new RegExp(`^${words.join('\\s*([\\d.,\\s]+?)\\s*')}$`), group: names.findIndex((n) => n !== 'total') + 1 };
}

// The separators the app itself prints with (num() in FinUI's format.ts, in the app's language), not the browser's:
// read with another language's, "1,204" was 1.204 and "12,345,678" was not a number at all.
function separators(): Pick<Reader, 'group' | 'decimal'> {
  const parts = new Intl.NumberFormat(locale()).formatToParts(12345.6);
  const written = (type: string) => parts.find((part) => part.type === type)?.value;
  return { group: written('group') || ',', decimal: written('decimal') || '.' };
}

let reading: Reader | null = null;
let readingFor = '';

/** How the app's language writes numbers, durations and shares; worked out again only when it or its words change. */
function reader(): Reader {
  const templates = Object.entries(SECONDS).map(([unit, seconds]) => [say(`units.${unit}`, ''), seconds] as const);
  const of = say('units.of', '');
  const words = JSON.stringify([locale(), templates, of]);
  if (reading && words === readingFor) return reading;

  const units = new Map(KNOWN);
  for (const [template, seconds] of templates) {
    const unit = template.replace('{count}', '').trim();
    if (unit) units.set(unit, seconds);
  }
  const longestFirst = [...units.keys()].sort((a, b) => b.length - a.length).map(escaped).join('|');

  readingFor = words;
  reading = {
    ...separators(),
    units,
    step: new RegExp(`\\s*(\\d+)\\s*(${longestFirst})(?![\\p{L}])\\s*`, 'uy'),
    share: shareReader(of),
  };
  return reading;
}

/** "3d 2h", "3 d 2 t", "2 T. 4 h", "3時間 12分" in seconds; null when any part of it is something else. */
function duration(text: string): number | null {
  const { units, step } = reader();
  let total = 0;
  step.lastIndex = 0;
  while (step.lastIndex < text.length) {
    const part = step.exec(text);
    if (!part) return null;
    total += Number(part[1]) * units.get(part[2]!)!;
  }
  return total;
}

function share(text: string): number | null {
  const own = reader().share;
  const said = own?.pattern.exec(text);
  return said ? plainNumber(said[own!.group]!) : null;
}

function plainNumber(text: string): number | null {
  const { group, decimal } = reader();
  const plain = text.split(group).join('').replace(/\s/g, '').split(decimal).join('.');
  return /^[-+−]?\d+(\.\d+)?$/.test(plain) ? Number(plain.replace('−', '-')) : null;
}

const times = (n: number | null, by: number) => (n == null ? null : n * by);

// What else the app writes, and what each is worth. `\s` is every space a language groups with (no-break, narrow no-break).
const FORMATS: [RegExp, (m: RegExpExecArray) => number | null][] = [
  // Turkish writes the sign first: %42.
  [/^%\s*([\d.,\s]+)$/, (m) => plainNumber(m[1]!)],
  [/^([\d.,\s]+?)\s*%/, (m) => plainNumber(m[1]!)],
  [/^([\d.,\s]+?)\s*(B|KB|MB|GB|TB|PB)$/, (m) => times(plainNumber(m[1]!), BYTES[m[2]!]!)],
  [/^([\d.,\s]+?)\s*(kbps|Mbps)$/, (m) => times(plainNumber(m[1]!), RATES[m[2]!]!)],
  [/^([\d.,]+)(K|M|B)$/, (m) => times(plainNumber(m[1]!), SCALE[m[2]!]!)],
  // A place in a film: h:mm:ss, and m:ss within its first hour.
  [/^(?:(\d+):)?(\d{1,2}):(\d{2})$/, (m) => Number(m[1] || 0) * 3600 + Number(m[2]) * 60 + Number(m[3])],
  [/^★\s*([\d.,]+)$/, (m) => plainNumber(m[1]!)],
  [/^([\d.,\s]+?)\s+(?:of|av)\s+[\d.,\s]+$/, (m) => plainNumber(m[1]!)],
];

/** What a piece of cell text is worth: a number when it is one of the app's formats, else null. */
export function textValue(raw: unknown): number | null {
  const text = String(raw ?? '').trim();
  if (!text || text === '–' || text === '-') return null;

  const read = duration(text) ?? share(text);
  if (read != null) return read;
  for (const [format, worth] of FORMATS) {
    const said = format.exec(text);
    if (said) return worth(said);
  }
  return plainNumber(text);
}

/** What a value a column gives itself is worth. */
export function ownValue(raw: string | number | null | undefined): CellValue {
  const text = String(raw ?? '');
  const number = text === '' ? NaN : Number(text);
  return { number: Number.isFinite(number) ? number : null, text };
}

// ---------------------------------------------------------------- putting rows in order

let collator: Intl.Collator | null = null;
let collatorFor = '';
function inOrder(a: string, b: string): number {
  if (!collator || collatorFor !== locale()) {
    collatorFor = locale();
    collator = new Intl.Collator(collatorFor, { numeric: true, sensitivity: 'base' });
  }
  return collator.compare(a, b);
}

/** Is a column of these cells sorted as numbers? One worded cell makes it text, except among dates: there a word
 *  ("Never") says there is no date, and goes last like an empty cell. */
function isNumeric(values: CellValue[]): boolean {
  if (!values.some((v) => v.number != null)) return false;
  return values.some((v) => v.date) || values.every((v) => v.number != null || !v.text);
}

/** The way a column opens: numbers largest first, words A to Z. */
export const firstDir = (values: CellValue[]): SortDir => (isNumeric(values) ? 'desc' : 'asc');

/** The order a press on a header gives: the way the column opens, then the other way, then none. */
export function nextDir(first: SortDir, now: SortDir | '' | undefined): SortDir | null {
  if (!now) return first;
  if (now !== first) return null;
  return first === 'asc' ? 'desc' : 'asc';
}

/** The places of `values` once sorted: [2, 0, 1] puts the third one first. Equal ones keep the order they came in. */
export function sortedPlaces(values: CellValue[], dir: SortDir): number[] {
  const numeric = isNumeric(values);
  const sign = dir === 'asc' ? 1 : -1;
  const empty = (v: CellValue) => (numeric ? v.number == null : !v.text);

  return values.map((_, place) => place).sort((i, j) => {
    const a = values[i]!, b = values[j]!;
    if (empty(a) || empty(b)) return Number(empty(a)) - Number(empty(b));
    return sign * (numeric ? a.number! - b.number! : inOrder(a.text, b.text));
  });
}

/** Does a row's text hold every word of the filter? */
export function matches(text: string, query: string): boolean {
  const said = text.toLowerCase();
  return query.toLowerCase().split(/\s+/).every((word) => said.includes(word));
}
