import { Timeline, type TimelineEvent } from '@/components/ui/timeline';
import type { Meta } from './meta';

const october = (day: number, hour: number, minute: number) => new Date(2026, 9, day, hour, minute).getTime();

const EVENTS: TimelineEvent[] = [
  { at: october(5, 21, 4), title: 'alice started Sintel', detail: 'Living room TV · Direct play', icon: 'play' },
  { at: october(5, 20, 31), title: 'Low Orbit S2E5 arrived', detail: '1080p HEVC · 1.2 GB', icon: 'download', tone: 'good' },
  { at: october(4, 23, 12), title: 'Sonarr stopped answering', detail: 'Coming up shows what it knew at 22:58', icon: 'alert', tone: 'warning' },
  { at: october(4, 19, 2), title: 'bob finished Big Buck Bunny', detail: 'Phone · Transcode', icon: 'check' },
];

export const meta: Meta = {
  name: 'timeline',
  purpose: 'Shows what happened, newest first, along a line: when, what, and a line more.',
  use: 'An activity feed, a play’s pauses and seeks, a server’s log in brief. days puts the events under each day’s name; tone marks what went well or wrong.',
  avoid: 'A table of many columns to sort (data-table). Steps still to do (steps).',
  variants: ['by day', 'one list', 'with icons', 'good, warning, critical'],
  states: [],
  a11y: 'Ordered lists, each under its day’s heading; every time is a <time> with its moment; a tone is said in the words, the mark only repeats it.',
  props: {
    Timeline: {
      events: "{ at, title, detail?, icon?, tone? }[]: at in ms, tone 'good' | 'warning' | 'critical'",
      days: 'Under each day’s name; false for one list',
    },
  },
  playground: {
    controls: [
      { key: 'days', label: 'By day', on: true },
      { key: 'icons', label: 'Icons', on: true },
      { key: 'detail', label: 'A line more', on: true },
    ],
    render: ({ days, icons, detail }) => (
      <div className="fui-timeline__demo">
        <Timeline
          days={days}
          events={EVENTS.map((event) => ({ ...event, icon: icons && event.icon, detail: detail && event.detail }))}
        />
      </div>
    ),
  },
};
