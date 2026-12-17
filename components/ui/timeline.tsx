import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { locale } from '../../lib/i18n';
import type { IconName } from '../../lib/icons';
import { Icon } from './icon';
import { byDay, newestFirst } from './timeline.plan';

export interface TimelineEvent {
  /** When it happened, in ms. */
  at: number;
  title: ReactNode;
  /** A line more. */
  detail?: ReactNode;
  icon?: IconName | null;
  /** What went well or wrong. The words say so too: the mark only repeats it. */
  tone?: 'good' | 'warning' | 'critical';
}

export interface TimelineProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** In any order: the newest is shown first. */
  events: TimelineEvent[];
  /** Under each day's name; `false` for one list. */
  days?: boolean;
}

/** What happened, newest first, along a line. */
export function Timeline({ events, days = true, className, ...props }: TimelineProps) {
  if (!days) {
    return <ol {...props} className={cn('fui-timeline', className)}><Events events={newestFirst(events)} /></ol>;
  }

  const dayName = new Intl.DateTimeFormat(locale(), { weekday: 'long', day: 'numeric', month: 'long' });
  return (
    <div {...props} className={cn('fui-timeline__days', className)}>
      {byDay(events).map(({ day, events: onDay }) => (
        <section key={day} className="fui-timeline__day">
          <h3 className="fui-timeline__day-name">{dayName.format(new Date(`${day}T12:00:00`))}</h3>
          <ol className="fui-timeline"><Events events={onDay} /></ol>
        </section>
      ))}
    </div>
  );
}

function Events({ events }: { events: TimelineEvent[] }) {
  const clock = new Intl.DateTimeFormat(locale(), { hour: '2-digit', minute: '2-digit' });

  return events.map(({ at, title, detail, icon, tone }, i) => (
    <li key={i} className={cn('fui-timeline__event', tone && `fui-timeline__event--${tone}`)}>
      <span className="fui-timeline__mark" aria-hidden="true">{icon && <Icon name={icon} size={13} />}</span>
      <div className="fui-timeline__words">
        <div className="fui-timeline__line">
          <span className="fui-timeline__title">{title}</span>
          <time className="fui-timeline__time" dateTime={new Date(at).toISOString()}>{clock.format(at)}</time>
        </div>
        {detail && <p className="fui-timeline__detail">{detail}</p>}
      </div>
    </li>
  ));
}
