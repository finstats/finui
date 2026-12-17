// FinUI i18n: the words a component writes itself (a button's "Try again", a dialog's "Close", an empty table's line)
// are English unless the app hands FinUI its own, and numbers are written in the app's language. FinUI ships no
// catalogue: `words(dict, locale)` is how an app speaks through it, and a key it has no word for is the English
// the component passed beside it.

/** { component: { key: text } }: a text with `{name}` placeholders, or an object of plural forms ({ one, other }). */
export interface Words { [key: string]: string | Words }
export type Vars = Record<string, string | number | null | undefined>;

let given: Words = {};
let tag = 'en-GB';
let rules = new Intl.PluralRules(tag);

/** Speak `locale` (a BCP 47 tag) with `dict`. Call it once, before the first render. */
export function words(dict: Words | null, locale?: string): void {
  given = dict || {};
  if (locale) { tag = locale; rules = new Intl.PluralRules(tag); }
}

/** The language numbers and dates are written in. */
export const locale = (): string => tag;

/** The app's word for `key` ('error.title'), else `english`; `{name}` filled from `vars`. */
export function say(key: string, english: string, vars?: Vars): string {
  let v: string | Words | undefined = given;
  for (const part of key.split('.')) v = v && typeof v === 'object' ? v[part] : undefined;
  if (v && typeof v === 'object' && typeof v.other === 'string') {
    const n = vars && vars.count != null ? Number(vars.count) : NaN;
    v = v[Number.isFinite(n) ? rules.select(n) : 'other'] ?? v.other;
  }
  const text = typeof v === 'string' ? v : english;
  return vars ? text.replace(/\{([a-z_]+)\}/g, (m, name: string) => (name in vars ? String(vars[name]) : m)) : text;
}
