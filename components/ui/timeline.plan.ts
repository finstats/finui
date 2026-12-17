// FinUI: timeline, the rules that are not drawing: events fall into the local days they happened on, newest day first,
// each day's events newest first. Pure; tested in FinUI's repository.

export interface Happened {
  /** When, in ms. */
  at: number;
}

export const newestFirst = <Event extends Happened>(events: Event[]): Event[] => [...events].sort((a, b) => b.at - a.at);

/** [{ day: 'YYYY-MM-DD', events }] */
export function byDay<Event extends Happened>(events: Event[]): { day: string; events: Event[] }[] {
  const days = new Map<string, Event[]>();
  for (const event of newestFirst(events)) {
    const day = dayOf(event.at);
    days.set(day, [...(days.get(day) ?? []), event]);
  }
  return [...days].map(([day, list]) => ({ day, events: list }));
}

function dayOf(at: number): string {
  const date = new Date(at);
  const two = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}
