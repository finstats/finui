import type { ReactNode } from 'react';
import { BarChart } from '@/components/ui/bar-chart';
import { BarList } from '@/components/ui/bar-list';
import { Button } from '@/components/ui/button';
import { Callout } from '@/components/ui/callout';
import { Card } from '@/components/ui/card';
import { Heatmap } from '@/components/ui/heatmap';
import { LineChart } from '@/components/ui/line-chart';
import { ProgressBar } from '@/components/ui/progress';
import { Sparkline } from '@/components/ui/sparkline';
import { StatTile, StatTiles } from '@/components/ui/stat-tile';
import { Timeline, type TimelineEvent } from '@/components/ui/timeline';

export interface DashboardBlockProps {
  numbers?: boolean;
  /** A week of watch time. */
  week?: boolean;
  /** A year of plays. */
  year?: boolean;
  /** The most watched titles. */
  top?: boolean;
  /** When people watch. */
  when?: boolean;
  /** What happened lately. */
  activity?: boolean;
  downloads?: boolean;
}

/** Numbers over charts, what happened and what is on its way, in as many columns as there is room for. */
export function DashboardBlock({ numbers = true, week = true, year, top, when, activity, downloads }: DashboardBlockProps) {
  return (
    <Card title="Overview">
      <div className="blk-dash">
        {numbers && <Part><Numbers /></Part>}
        {week && <Part><WatchTimeThisWeek /></Part>}
        {year && <Part><PlaysThisYear /></Part>}
        {top && <Part><MostWatched /></Part>}
        {when && <Part><WhenPeopleWatch /></Part>}
        {activity && <Part><Timeline events={EVENTS} /></Part>}
        {downloads && <Part><Downloads /></Part>}
      </div>
    </Card>
  );
}

function Part({ children }: { children: ReactNode }) {
  return <div className="blk-dash__part">{children}</div>;
}

const HOURS_A_WEEK = [20, 23, 27, 28, 32, 36, 36, 34, 36, 46, 47, 43];
const PLAYS_A_WEEK = [59, 52, 50, 54, 45, 49, 42, 44, 39, 39, 33, 36];

/** Each number with how it moved and its last weeks as a sparkline. */
function Numbers() {
  return (
    <StatTiles>
      <StatTile label="Watch time" value="42h" current={42} previous={36} vsLabel="vs last week" spark={<Sparkline values={HOURS_A_WEEK} label="Watch time each week, rising" />} />
      <StatTile label="Plays" value="128" current={128} previous={140} vsLabel="vs last week" spark={<Sparkline values={PLAYS_A_WEEK} label="Plays each week, falling" />} />
      <StatTile label="People" value="5" current={5} previous={5} vsLabel="vs last week" />
    </StatTiles>
  );
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function WatchTimeThisWeek() {
  return (
    <BarChart
      title="Watch time"
      sub="Each day this week"
      categories={WEEKDAYS}
      format={(hours) => `${hours}h`}
      series={[
        { name: 'Films', values: [0, 2.6, 2, 2.9, 3.6, 1.7, 0.1] },
        { name: 'Episodes', values: [1, 1, 1, 2.5, 1.7, 3.7, 2.4] },
        { name: 'Music', values: [0.4, 1.2, 1.3, 0.5, 0.7, 1.3, 1.4] },
      ]}
    />
  );
}

function PlaysThisYear() {
  return (
    <LineChart
      title="Plays"
      sub="Each month of the last year"
      labels={['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct']}
      series={[{ name: 'Plays', values: [80, 106, 95, 104, 119, 129, 143, 150, 157, 145, 174, 170] }]}
    />
  );
}

const TITLES = [
  { name: 'Big Buck Bunny', value: 31 },
  { name: 'Sintel', value: 26 },
  { name: 'Low Orbit', value: 22 },
  { name: 'Tears of Steel', value: 21 },
  { name: 'Cosmos Laundromat', value: 16 },
  { name: 'Spring', value: 9 },
];

function MostWatched() {
  return (
    <div className="blk-stack blk-stack--tight">
      <strong>Most watched</strong>
      <BarList items={TITLES.map((title) => ({ ...title, href: '#' }))} format={(plays) => `${plays} plays`} max={5} />
    </div>
  );
}

const HOURS = Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, '0'));
const QUIET = Array<number>(12).fill(0);
/** Plays by hour, a row a weekday: nobody watches before noon. */
const PLAYS_BY_HOUR = [
  [...QUIET, 2, 1, 2, 1, 1, 1, 0, 4, 4, 5, 5, 0],
  [...QUIET, 2, 1, 1, 2, 1, 2, 1, 3, 2, 1, 5, 5],
  [...QUIET, 0, 2, 1, 1, 0, 0, 2, 3, 2, 1, 3, 2],
  [...QUIET, 1, 1, 1, 1, 2, 0, 1, 4, 6, 3, 6, 0],
  [...QUIET, 2, 1, 2, 0, 1, 0, 1, 5, 2, 1, 4, 2],
  [...QUIET, 1, 1, 3, 3, 3, 3, 3, 2, 7, 7, 5, 5],
  [...QUIET, 2, 0, 2, 2, 3, 4, 3, 5, 2, 2, 4, 3],
];

function WhenPeopleWatch() {
  return <Heatmap title="When people watch" sub="Plays by hour and weekday" rows={WEEKDAYS} cols={HOURS} values={PLAYS_BY_HOUR} />;
}

const october = (day: number, hour: number, minute: number) => new Date(2026, 9, day, hour, minute).getTime();
const EVENTS: TimelineEvent[] = [
  { at: october(5, 21, 4), title: 'alice started Sintel', detail: 'Living room TV · Direct play', icon: 'play' },
  { at: october(5, 20, 31), title: 'Low Orbit S2E5 arrived', detail: '1080p HEVC · 1.2 GB', icon: 'download', tone: 'good' },
  { at: october(4, 23, 12), title: 'Sonarr stopped answering', detail: 'Coming up shows what it knew at 22:58', icon: 'alert', tone: 'warning' },
  { at: october(4, 19, 2), title: 'bob finished Big Buck Bunny', detail: 'Phone · Transcode', icon: 'check' },
];

/** Each with how far along it is and the time left, and over them what needs a look. */
function Downloads() {
  return (
    <div className="blk-stack">
      <Callout tone="warning" title="One download is stalled" action={<Button size="sm">Look at it</Button>}>
        Spring has not moved for 20 minutes.
      </Callout>
      <ProgressBar label="Low Orbit · S2E6" value={0.64} elapsed={300} detail="780 MB of 1.2 GB" />
      <ProgressBar label="Cosmos Laundromat" value={0.21} elapsed={420} detail="0.9 GB of 4.1 GB" />
      <ProgressBar label="Spring" value={null} detail="Waiting for peers" tone="critical" />
    </div>
  );
}
