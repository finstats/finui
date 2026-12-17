// FinUI: progress, the rules that are not drawing: the time left worked out from the rate so far (never guessed before
// anything has moved), and said in the words a person uses. Pure; tested in FinUI's repository.

import { say } from '../../lib/i18n';

/** Seconds left at `fraction` done after `elapsed` seconds; null with nothing done yet. */
export function remaining({ fraction, elapsed }: { fraction: number; elapsed: number }): number | null {
  if (!(fraction > 0)) return null;
  if (fraction >= 1) return 0;
  return Math.round((elapsed * (1 - fraction)) / fraction);
}

/** "about 3 minutes left", "a few seconds left", "done"; null for no estimate. */
export function timeLeft(seconds: number | null): string | null {
  if (seconds == null) return null;
  if (seconds <= 0) return say('progress.done', 'done');
  if (seconds < 15) return say('progress.seconds_left', 'a few seconds left');
  if (seconds < 60) return say('progress.under_a_minute', 'under a minute left');
  if (seconds < 3600) return minutesLeft(Math.round(seconds / 60));

  const time = hoursAndMinutes(Math.floor(seconds / 3600), Math.round((seconds % 3600) / 60));
  return say('progress.about_left', `about ${time} left`, { time });
}

function minutesLeft(count: number): string {
  if (count === 1) return say('progress.a_minute_left', 'about a minute left');
  return say('progress.minutes_left', `about ${count} minutes left`, { count });
}

function hoursAndMinutes(hourCount: number, minuteCount: number): string {
  const hours = say('progress.hours', plural(hourCount, 'hour', 'hours'), { count: hourCount });
  if (!minuteCount) return hours;
  const minutes = say('progress.minutes', plural(minuteCount, 'minute', 'minutes'), { count: minuteCount });
  return say('progress.hours_minutes', `${hours} ${minutes}`, { hours, minutes });
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
