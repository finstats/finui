import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { flushSync } from 'react-dom';
import { cn } from '../../lib/cn';
import { locale as appLocale, say } from '../../lib/i18n';
import { useControlled } from '../../lib/use-controlled';
import {
  addMonths, allowed, daysOf, inRange, monthOf, move, pick, picked, today, weeks,
  type DayRange, type Mode, type Picked,
} from './calendar.dates';
import { Icon } from './icon';

export interface CalendarProps<M extends Mode = 'single'> {
  /** One day, several days, or a range from one day to another. */
  mode?: M;
  /** Days are 'YYYY-MM-DD'. Single: a day. Multiple: an array of them. Range: { from, to }. */
  value?: Picked[M] | null;
  /** What is picked to begin with, for a calendar that holds its own state. */
  defaultValue?: Picked[M] | null;
  onChange?: (value: Picked[M]) => void;
  /** The month it opens on, as any day in it; by default the month of what is picked, or this one. */
  month?: string;
  /** What is on a day: { '2026-10-14': 'Tears of Steel' }. It carries a dot, and says so to a screen reader. */
  marks?: Record<string, string>;
  /** The first and the last day that can be picked. */
  min?: string | null;
  max?: string | null;
  /** The most days that can be picked in multiple. */
  limit?: number;
  /** 1 for Monday, 0 for Sunday. */
  weekStart?: 0 | 1;
  /** The language of its months and days; by default the app's. */
  locale?: string;
  label?: string;
}

/** Noon, so that no time zone makes it the day before. */
const dateOf = (key: string) => new Date(`${key}T12:00:00Z`);

/** A month to pick in. The arrows move a day or a week, Home and End to the week's ends, Page Up and Down a month (with Shift a year). */
export function Calendar<M extends Mode = 'single'>({
  mode = 'single' as M, value, defaultValue = null, onChange, month, marks = {}, min, max, limit, weekStart = 1,
  locale = appLocale(), label = say('calendar.label', 'Calendar'),
}: CalendarProps<M>) {
  const [held, setHeld] = useControlled<Picked[M], null>(value, defaultValue, onChange);
  // The one day in the tab order. The month shown is the month it is in.
  const [focus, setFocus] = useState(() => {
    const first = daysOf(mode, held)[0];
    const shown = monthOf(month ?? first ?? today());
    return first && monthOf(first) === shown ? first : shown;
  });
  const focusButton = useRef<HTMLButtonElement>(null);
  const write = useWriters(locale);

  const shown = monthOf(focus);
  const rows = weeks(shown, weekStart);
  const range = mode === 'range' ? (held as DayRange | null) : null;
  const caption = write.month.format(dateOf(shown));
  const previous = addMonths(shown, -1);
  const next = addMonths(shown, 1);

  /** The focus goes to `day`, and the calendar to its month. */
  function moveTo(day: string) {
    flushSync(() => setFocus(day));
    focusButton.current?.focus();
  }

  function choose(day: string) {
    moveTo(day);
    const picks = pick(mode, held, day, { min, max, limit });
    if (picks !== null) setHeld(picks);
  }

  function onKeyDown(event: KeyboardEvent, day: string) {
    const to = move(day, event.key, weekStart, event.shiftKey);
    if (!to) return;
    event.preventDefault();
    if (allowed(to, { min, max })) moveTo(to);
  }

  return (
    <div className={cn('fui-calendar', `fui-calendar--${mode}`)} role="group" aria-label={label}>
      <div className="fui-calendar__head">
        <button
          type="button"
          className="fui-calendar__nav"
          aria-label={say('calendar.previous_month', 'Previous month')}
          disabled={!!min && previous < monthOf(min)}
          onClick={() => setFocus(addMonths(focus, -1))}
        >
          <Icon name="chevronLeft" size={16} />
        </button>
        <span className="fui-calendar__caption" aria-live="polite">{caption}</span>
        <button
          type="button"
          className="fui-calendar__nav"
          aria-label={say('calendar.next_month', 'Next month')}
          disabled={!!max && next > monthOf(max)}
          onClick={() => setFocus(addMonths(focus, 1))}
        >
          <Icon name="chevronRight" size={16} />
        </button>
      </div>
      <table className="fui-calendar__grid" role="grid" aria-label={caption}>
        <thead>
          <tr>
            {rows[0]!.map(({ key }) => (
              <th key={key} scope="col" abbr={write.weekday.format(dateOf(key))}>
                {write.shortWeekday.format(dateOf(key)).slice(0, 2)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((week) => (
            <tr key={week[0]!.key}>
              {week.map(({ key: day, inMonth }) => {
                const on = picked(mode, held, day);
                return (
                  <td
                    key={day}
                    role="gridcell"
                    aria-selected={on}
                    className={cn(
                      !inMonth && 'is-outside',
                      !on && inRange(day, range) && 'is-in-range',
                      range?.from === day && !!range.to && 'is-range-start',
                      range?.to === day && 'is-range-end',
                    )}
                  >
                    <button
                      ref={day === focus ? focusButton : undefined}
                      type="button"
                      className="fui-calendar__day"
                      data-day={day}
                      tabIndex={day === focus ? 0 : -1}
                      disabled={!allowed(day, { min, max })}
                      aria-current={day === today() ? 'date' : undefined}
                      aria-label={[write.day.format(dateOf(day)), marks[day]].filter(Boolean).join(', ')}
                      onClick={() => choose(day)}
                      onKeyDown={(event) => onKeyDown(event, day)}
                    >
                      {Number(day.slice(8))}
                      {marks[day] && <span className="fui-calendar__mark" aria-hidden="true" />}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** How a language writes the month, a day in full, and the days of the week. */
function useWriters(locale: string) {
  return useMemo(() => {
    const writer = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' });
    return {
      month: writer({ month: 'long', year: 'numeric' }),
      day: writer({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
      weekday: writer({ weekday: 'long' }),
      shortWeekday: writer({ weekday: 'short' }),
    };
  }, [locale]);
}
