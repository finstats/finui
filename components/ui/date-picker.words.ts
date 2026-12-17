// FinUI: the words of a field a day is typed in (date-picker's, and date-range's two): how the app's language writes a day,
// and what is said of one that is not taken.

import { useMemo } from 'react';
import { say } from '../../lib/i18n';
import type { Wrong } from './date-picker.plan';

export type DayWriters = ReturnType<typeof useDayWriters>;

/** A day as one is typed: the example a field gives. */
export const exampleDay = (write: DayWriters): string => write.short('2026-10-05');

/** What was wrong with a typed day, in words. */
export function sayWrong(wrong: Wrong, write: DayWriters): string {
  const example = exampleDay(write);
  if (wrong === 'outside') return say('date_picker.outside', 'That day is outside what can be chosen.');
  return say('date_picker.not_a_day', `That is not a day. Try ${example} or 2026-10-05.`, { example });
}

/** How a language writes a day, in full and short, and its twelve months, whole and short, to read a typed one by. */
export function useDayWriters(language: string) {
  return useMemo(() => {
    const writer = (options: Intl.DateTimeFormatOptions) => {
      const format = new Intl.DateTimeFormat(language, { ...options, timeZone: 'UTC' });
      return (day: string) => format.format(new Date(`${day}T12:00:00Z`));
    };
    const forms = [writer({ month: 'long' }), writer({ month: 'short' })];
    const inEachMonth = Array.from({ length: 12 }, (_, i) => `2026-${String(i + 1).padStart(2, '0')}-15`);
    return {
      full: writer({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
      short: writer({ day: 'numeric', month: 'short', year: 'numeric' }),
      months: inEachMonth.map((day) => forms.map((write) => write(day))),
    };
  }, [language]);
}
