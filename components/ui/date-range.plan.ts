// FinUI: date-range, the rules that are not drawing: the days a preset covers, what the panel starts from, how what is typed
// in its two fields becomes the draft that its calendar and its slider show too, and how a span is said. Pure; tested in
// FinUI's repository.

import { addDays, daysBetween, today, within, type DayRange, type Limits } from './calendar.dates';
import type { readDay } from './date-picker.plan';

/** From one day to another, both included; days are 'YYYY-MM-DD'. */
export interface DateSpan { from: string; to: string }

/** How many days a span is, its first and its last included. */
export const countDays = ({ from, to }: DateSpan): number => daysBetween(from, to) + 1;

/** As much of a span as there are days for. */
export const clamped = ({ from, to }: DateSpan, limits: Limits): DateSpan => ({ from: within(from, limits), to: within(to, limits) });

/** The last `count` days there are, the last one included. */
function lastDays(count: number, limits: Limits): DateSpan {
  const to = limits.max ?? today();
  return clamped({ from: addDays(to, 1 - count), to }, limits);
}

/**
 * The days the panel opens on: the span chosen; the days a preset covers, when its value is a number of them; else all
 * there are, or the last 30 where nobody said when the first was.
 */
export function startingSpan(value: string | number | DateSpan, limits: Limits): DateSpan {
  if (typeof value === 'object') return clamped(value, limits);
  if (typeof value === 'number' && Number.isInteger(value) && value > 0) return lastDays(value, limits);
  return limits.min ? { from: limits.min, to: limits.max ?? today() } : lastDays(30, limits);
}

/** One end of the span, and the name of its field. */
export type End = 'from' | 'to';
/** Why what is typed in a field is not taken. */
export type Refusal = 'not_a_day' | 'outside' | 'wrong_way';

/** What the panel holds until it is applied. Its `to` is null between the two presses that pick a range. */
export interface Draft extends DayRange {
  from: string;
  /** What stands in a field and has not been read as a day. */
  typed: Partial<Record<End, string>>;
  /** Why not, once it was tried. */
  wrong: Partial<Record<End, Refusal>>;
}

/** A draft of days that were pressed, dragged to or given: nothing typed, nothing wrong. */
export const drafted = ({ from, to }: { from: string; to: string | null }): Draft => ({ from, to, typed: {}, wrong: {} });

/** The draft with other words in a field, or (null) with its day again. */
export function retyped(draft: Draft, end: End, text: string | null): Draft {
  const { [end]: _, ...typed } = draft.typed;
  return { ...draft, typed: text === null ? typed : { ...typed, [end]: text } };
}

/**
 * The draft with what was typed read into it. What is no day, or not one that can be chosen, stays in its field with the
 * reason. A last day before the first is refused; a first day after the last starts the range again, as one pressed on
 * the calendar does, so that a later range can be typed from its start.
 */
export function settle(draft: Draft, read: (text: string) => ReturnType<typeof readDay>): Draft {
  const next = drafted(draft);

  const refuse = (end: End, why: Refusal) => {
    next.typed[end] = draft.typed[end];
    next.wrong[end] = why;
  };

  if (draft.typed.from !== undefined) {
    const { day, wrong } = read(draft.typed.from);
    if (wrong) refuse('from', wrong);
    else next.from = day;
  }
  if (draft.typed.to !== undefined) {
    const { day, wrong } = read(draft.typed.to);
    if (wrong) refuse('to', wrong);
    else if (day < next.from) refuse('to', 'wrong_way');
    else next.to = day;
  }
  if (next.to && next.to < next.from) next.to = null;
  return next;
}

/** The span a draft has come to, or null while there is something left to put right. */
export const finished = ({ from, to, typed }: Draft): DateSpan | null =>
  (to && typed.from === undefined && typed.to === undefined ? { from, to } : null);

const FORMS = {
  short: { day: 'numeric', month: 'short' },
  full: { day: 'numeric', month: 'long', year: 'numeric' },
} as const;

export interface SpanWording {
  language: string;
  /** Briefly, with the year only when it is not this one, or in full. */
  form?: keyof typeof FORMS;
  today?: string;
}

/** A span as a language writes it: "1–31 Oct", "28 Dec 2025 – 4 Jan 2026". */
export function spanWords({ from, to }: DateSpan, { language, form = 'short', today: now = today() }: SpanWording): string {
  const thisYear = [from, to].every((day) => day.slice(0, 4) === now.slice(0, 4));
  const format = new Intl.DateTimeFormat(language, { ...FORMS[form], ...(!thisYear && { year: 'numeric' }), timeZone: 'UTC' });
  const noon = (day: string) => new Date(`${day}T12:00:00Z`);
  return format.formatRange(noon(from), noon(to));
}
