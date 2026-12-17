import { useState } from 'react';
import { Status } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { Card } from '@/components/ui/card';
import { ChipToggle } from '@/components/ui/chip';

export interface CalendarBlockProps {
  /** Up to five days rather than one. */
  several?: boolean;
  /** From one day to another. */
  range?: boolean;
  /** Marks the days something comes out, and says what on those picked. */
  releases?: boolean;
  /** A time to start, on the day picked. */
  times?: boolean;
  /** What is planned in the week of the day picked. */
  week?: boolean;
  /** Says the pick back in words. */
  words?: boolean;
  /** Weeks start on Sunday. */
  sunday?: boolean;
}

/** A month to pick in, and what goes with the pick. */
export function CalendarBlock({ several, range, releases, times, week, words = true, sunday }: CalendarBlockProps) {
  const [day, setDay] = useState<string | null>('2026-10-09');
  const [days, setDays] = useState<string[]>([]);
  const [span, setSpan] = useState<Span>({ from: null, to: null });

  const month = {
    month: '2026-10-01',
    label: 'Calendar',
    locale: 'en-GB',
    weekStart: sunday ? 0 : 1,
    marks: releases ? RELEASES : undefined,
  } as const;

  let picked = day ? [day] : [];
  let calendar = <Calendar {...month} value={day} onChange={setDay} />;
  let said = day ? inWords(day) : 'Pick a day.';
  if (several) {
    picked = days;
    calendar = <Calendar {...month} mode="multiple" limit={5} value={days} onChange={setDays} />;
    said = severalInWords(days);
  } else if (range) {
    picked = daysOf(span);
    calendar = <Calendar {...month} mode="range" value={span} onChange={setSpan} />;
    said = rangeInWords(span);
  }

  return (
    <Card title="Calendar" sub="Pick a day, and what goes with it">
      <div className="blk-stack">
        {calendar}
        {releases && <Releases days={picked} />}
        {times && <Times day={picked.at(-1)} />}
        {week && <Week of={picked.at(-1) ?? '2026-10-09'} />}
        {words && <p className="muted" aria-live="polite">{said}</p>}
      </div>
    </Card>
  );
}

// ---------------------------------------------------------------- days, as 'YYYY-MM-DD'

interface Span { from: string | null; to: string | null }

const noon = (day: string) => new Date(`${day}T12:00:00Z`);
const writer = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' });
const dayAndMonth = writer({ day: 'numeric', month: 'long' });
const shortDay = writer({ weekday: 'short', day: 'numeric' });

/** '2026-10-09' → '9 October'. */
const inWords = (day: string) => dayAndMonth.format(noon(day));

function addDays(day: string, count: number): string {
  const date = noon(day);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}

/** Each day of a range; the one day while it has no end. */
function daysOf({ from, to }: Span): string[] {
  const days: string[] = [];
  for (let day = from; day && day <= (to ?? from!); day = addDays(day, 1)) days.push(day);
  return days;
}

const sameMonth = (day: string, other?: string | null) => day.slice(0, 7) === other?.slice(0, 7);
const justDay = (day: string) => String(Number(day.slice(8)));
const counted = (days: string[]) => `${days.length} day${days.length === 1 ? '' : 's'}`;

function severalInWords(days: string[]): string {
  if (!days.length) return 'Pick up to five days.';
  // Days of one month name it once: "3 days: 3, 10, 17 October".
  return `${counted(days)}: ${days.map((day, i) => (sameMonth(day, days[i + 1]) ? justDay(day) : inWords(day))).join(', ')}`;
}

function rangeInWords(span: Span): string {
  if (!span.from) return 'Pick where it starts, then where it ends.';
  if (!span.to) return `From ${inWords(span.from)}: now pick where it ends.`;
  const from = sameMonth(span.from, span.to) ? justDay(span.from) : inWords(span.from);
  return `${from} – ${inWords(span.to)} · ${counted(daysOf(span))}`;
}

// ---------------------------------------------------------------- what goes with the pick

const RELEASES: Record<string, string> = {
  '2026-10-02': 'Sintel, season 2, episode 3',
  '2026-10-09': 'Sintel, season 2, episode 4',
  '2026-10-14': 'Tears of Steel',
  '2026-10-22': 'Cosmos Laundromat, episode 1',
  '2026-10-30': 'Spring',
};

function Releases({ days }: { days: string[] }) {
  const out = days.filter((day) => RELEASES[day]);
  return (
    <ul className="blk-list" aria-live="polite">
      {out.map((day) => (
        <li key={day} className="blk-list__row">
          <div className="blk-list__text"><strong>{RELEASES[day]}</strong><span className="muted">{inWords(day)}</span></div>
          <Status tone="info">Coming up</Status>
        </li>
      ))}
      {!out.length && <li className="muted">Nothing comes out then.</li>}
    </ul>
  );
}

const TIMES = ['18:00', '19:00', '20:00', '21:00', '22:00'];

function Times({ day }: { day?: string }) {
  const [time, setTime] = useState('20:00');
  return (
    <div className="blk-stack blk-stack--tight">
      <div className="blk-slots" role="group" aria-label="Start at">
        {TIMES.map((t) => <ChipToggle key={t} pressed={t === time} onChange={() => setTime(t)}>{t}</ChipToggle>)}
      </div>
      <p className="muted" aria-live="polite">{day ? `Starts at ${time} on ${inWords(day)}` : `Starts at ${time}: pick a day`}</p>
    </div>
  );
}

const PLANS: Record<string, { time: string; title: string; what: string }[]> = {
  '2026-10-05': [{ time: '21:00', title: 'Sintel', what: 'S2 · E3' }],
  '2026-10-07': [{ time: '20:30', title: 'Tears of Steel', what: 'Film' }, { time: '22:45', title: 'Spring', what: 'Short' }],
  '2026-10-09': [{ time: '21:00', title: 'Sintel', what: 'S2 · E4' }],
  '2026-10-14': [{ time: '20:00', title: 'Cosmos Laundromat', what: 'S1 · E1' }],
};

/** The week a day is in, Monday first, and what is planned on each of its days. */
function Week({ of: day }: { of: string }) {
  const monday = addDays(day, -((noon(day).getUTCDay() + 6) % 7));
  return (
    <ul className="blk-agenda">
      {[0, 1, 2, 3, 4, 5, 6].map((n) => addDays(monday, n)).map((date) => (
        <li key={date} className="blk-agenda__day">
          <span className="blk-agenda__date">{shortDay.format(noon(date))}</span>
          <div className="blk-agenda__items">
            {PLANS[date]?.map(({ time, title, what }) => (
              <div key={time} className="blk-agenda__item">
                <span className="mono muted">{time}</span><strong>{title}</strong><span className="muted">{what}</span>
              </div>
            )) ?? <span className="muted">Nothing planned</span>}
          </div>
        </li>
      ))}
    </ul>
  );
}
