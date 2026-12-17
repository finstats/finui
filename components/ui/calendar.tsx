import { useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { cn } from '../../lib/cn';
import { locale as appLocale, say } from '../../lib/i18n';
import type { IconName } from '../../lib/icons';
import { useControlled } from '../../lib/use-controlled';
import {
  addMonths, allowed, daysOf, inRange, monthOf, move, pick, picked, showing, today, weeks, within,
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
  /** Two months side by side, the one on the left first. Days of the months around them are left out: they stand beside. */
  months?: 1 | 2;
  /** Six weeks whatever the month, so that what is under it stays where it is as the months turn. */
  sixWeeks?: boolean;
  /** The language of its months and days; by default the app's. */
  locale?: string;
  label?: string;
}

/** Noon, so that no time zone makes it the day before. */
const dateOf = (key: string) => new Date(`${key}T12:00:00Z`);

/**
 * A month to pick in, or two of them. The arrows move a day or a week, Home and End to the week's ends, Page Up and Down a
 * month (with Shift a year). Given another value from outside, it turns to the month of the day that is new in it.
 */
export function Calendar<M extends Mode = 'single'>({
  mode = 'single' as M, value, defaultValue = null, onChange, month, marks = {}, min, max, limit, weekStart = 1,
  months = 1, sixWeeks = false, locale = appLocale(), label = say('calendar.label', 'Calendar'),
}: CalendarProps<M>) {
  const [held, setHeld] = useControlled<Picked[M], null>(value, defaultValue, onChange);
  const limits = { min, max };
  const days = daysOf(mode, held);
  const range = mode === 'range' ? (held as DayRange | null) : null;

  // The one day in the tab order: what is picked, where the month it opens on has it, or that month's first day.
  const [focus, setFocus] = useState(() => {
    const opening = monthOf(month ?? days[0] ?? today());
    return within(days[0] && monthOf(days[0]) === opening ? days[0] : opening, limits);
  });
  const [first, setFirst] = useState(() => showing(monthOf(focus), focus, months, limits));
  const focusButton = useRef<HTMLButtonElement>(null);
  const write = useWriters(locale);

  const last = addMonths(first, months - 1);
  const previous = addMonths(first, -1);
  const next = addMonths(last, 1);

  function turnTo(day: string) {
    setFocus(day);
    setFirst(showing(first, day, months, limits));
  }

  // Given a day it did not have (typed in a field beside it, say), it turns to it.
  const [seen, setSeen] = useState(days);
  if (days.join() !== seen.join()) {
    setSeen(days);
    const fresh = days.find((day) => day && !seen.includes(day));
    if (fresh) turnTo(fresh);
  }

  /** The focus goes to `day`, and the calendar to its month. */
  function moveTo(day: string) {
    flushSync(() => turnTo(day));
    focusButton.current?.focus();
  }

  function turn(by: 1 | -1) {
    setFirst(addMonths(first, by));
    setFocus(within(addMonths(focus, by), limits));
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
    if (allowed(to, limits)) moveTo(to);
  }

  const dayCell = (day: string, inMonth: boolean) => {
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
          disabled={!allowed(day, limits)}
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
  };

  const toPrevious = (
    <Turn
      icon="chevronLeft"
      name={say('calendar.previous_month', 'Previous month')}
      disabled={!!min && previous < monthOf(min)}
      onClick={() => turn(-1)}
    />
  );
  const toNext = (
    <Turn
      icon="chevronRight"
      name={say('calendar.next_month', 'Next month')}
      disabled={!!max && next > monthOf(max)}
      onClick={() => turn(1)}
    />
  );
  const page = { write, weekStart, atLeast: sixWeeks ? 6 : 0 };

  return (
    <div className={cn('fui-calendar', `fui-calendar--${mode}`, months === 2 && 'fui-calendar--two')} role="group" aria-label={label}>
      {months === 1 ? (
        <Month {...page} month={first} before={toPrevious} after={toNext}>{dayCell}</Month>
      ) : (
        <>
          <div className="fui-calendar__month">
            <Month {...page} month={first} before={toPrevious} after={<NoTurn />}>{inMonthOnly(dayCell)}</Month>
          </div>
          <div className="fui-calendar__month">
            <Month {...page} month={last} before={<NoTurn />} after={toNext}>{inMonthOnly(dayCell)}</Month>
          </div>
        </>
      )}
    </div>
  );
}

type DayCell = (day: string, inMonth: boolean) => ReactNode;

/** Beside another month, a day of the one around it stands there already: its place here is empty. */
const inMonthOnly = (cell: DayCell): DayCell => (day, inMonth) =>
  (inMonth ? cell(day, true) : <td key={day} role="gridcell" className="is-outside" />);

interface MonthProps {
  /** Its first day. */
  month: string;
  weekStart: number;
  /** The fewest weeks it has room for. */
  atLeast: number;
  write: ReturnType<typeof useWriters>;
  /** On either side of its name: what turns to another month. */
  before: ReactNode;
  after: ReactNode;
  children: DayCell;
}

/** A month under its name: its weeks, a cell for each day. */
function Month({ month, weekStart, atLeast, write, before, after, children: cell }: MonthProps) {
  const rows = weeks(month, weekStart, atLeast);
  const caption = write.month.format(dateOf(month));

  return (
    <>
      <div className="fui-calendar__head">
        {before}
        <span className="fui-calendar__caption" aria-live="polite">{caption}</span>
        {after}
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
          {rows.map((week) => <tr key={week[0]!.key}>{week.map(({ key, inMonth }) => cell(key, inMonth))}</tr>)}
        </tbody>
      </table>
    </>
  );
}

interface TurnProps {
  icon: IconName;
  name: string;
  disabled: boolean;
  onClick: () => void;
}

function Turn({ icon, name, disabled, onClick }: TurnProps) {
  return (
    <button type="button" className="fui-calendar__nav" aria-label={name} disabled={disabled} onClick={onClick}>
      <Icon name={icon} size={16} />
    </button>
  );
}

/** The room of a <Turn>, so that the month's name stays in the middle. */
const NoTurn = () => <span className="fui-calendar__nav" />;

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
