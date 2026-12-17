import { Fragment, useState, type ComponentType } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Sparkline } from '@/components/ui/sparkline';
import { StatTile, StatTiles } from '@/components/ui/stat-tile';

export interface ChartBlockProps {
  kind?: keyof typeof KINDS;
  legend?: boolean;
  /** The numbers that matter, over the chart. */
  numbers?: boolean;
  /** What the chart says, in a sentence under it. */
  summary?: boolean;
  /** A way to take the numbers away. */
  exportButton?: boolean;
}

/** One chart, of the kind chosen, and what goes with it. */
export function ChartBlock({ kind = 'bars', legend = true, numbers, summary, exportButton }: ChartBlockProps) {
  const { title, sub, Chart, key } = KINDS[kind];
  return (
    <Card title={title} sub={sub}>
      <div className="blk-stack">
        {numbers && <Numbers />}
        {exportButton && <ExportButton />}
        <Chart />
        {legend && <Legend items={key} />}
        {summary && (
          <p className="muted">
            <strong>312 hours</strong> this month: 16% more than the month before, most of it on Friday evenings.
          </p>
        )}
      </div>
    </Card>
  );
}

type Key = [name: string, colour: string][];

function Legend({ items }: { items: Key }) {
  return (
    <ul className="blk-legend">
      {items.map(([name, colour]) => (
        <li key={name}><span className="blk-key" aria-hidden="true" style={{ background: colour }} />{name}</li>
      ))}
    </ul>
  );
}

const NUMBERS = [
  { label: 'Watch time', value: '42h', current: 42, previous: 36, weeks: [8, 11, 13, 17, 11, 15, 12, 15, 16, 20, 20, 15] },
  { label: 'Plays', value: '128', current: 128, previous: 140, weeks: [8, 14, 15, 12, 16, 12, 14, 15, 16, 19, 21, 19] },
  { label: 'Transcodes', value: '9', current: 9, previous: 14, weeks: [8, 9, 10, 15, 13, 17, 15, 16, 16, 17, 15, 16] },
];

/** Each number with how it moved and its last weeks. */
function Numbers() {
  return (
    <StatTiles className="blk-stats">
      {NUMBERS.map(({ weeks, ...number }) => (
        <StatTile
          key={number.label}
          {...number}
          vsLabel="vs last week"
          spark={<Sparkline values={weeks} label={`${number.label}, the last twelve weeks`} width={72} height={22} area={false} />}
        />
      ))}
    </StatTiles>
  );
}

function ExportButton() {
  const [saved, setSaved] = useState(false);
  return (
    <div className="blk-row blk-row--end">
      <span className="muted" aria-live="polite">{saved && 'Saved as plays.csv'}</span>
      <Button variant="ghost" size="sm" onClick={() => setSaved(true)}><Icon name="download" size={14} />Export</Button>
    </div>
  );
}

// ---------------------------------------------------------------- drawing: points, lines, rings

type Point = [x: number, y: number];

/** Values from left to right across `width`, the highest `room` under the top. */
function points(values: number[], width: number, height: number, room: number, top = Math.max(...values)): Point[] {
  return values.map((value, i) => [(i / (values.length - 1)) * width, height - (value / top) * (height - room)]);
}

const lineThrough = (through: Point[]) => through.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

function GridLines({ width, at }: { width: number; at: number[] }) {
  return at.map((y) => <line key={y} x1={0} x2={width} y1={y} y2={y} stroke="var(--grid)" />);
}

interface ArcProps { radius: number; from?: number; share: number; width: number; colour: string; round?: boolean }

/** A share of a ring, from the top and clockwise; `from` is where it starts, as a share too. */
function Arc({ radius, from = 0, share, width, colour, round }: ArcProps) {
  const around = 2 * Math.PI * radius;
  return (
    <circle
      cx={60}
      cy={60}
      r={radius}
      fill="none"
      stroke={colour}
      strokeWidth={width}
      strokeDasharray={`${share * around} ${around}`}
      strokeDashoffset={-from * around}
      strokeLinecap={round ? 'round' : undefined}
      transform="rotate(-90 60 60)"
    />
  );
}

// ---------------------------------------------------------------- the charts

/** Hours a day for two weeks: films, episodes, music and the rest. */
const DAYS = [
  [0, 55, 4, 3], [29, 32, 5, 11], [30, 33, 10, 9], [33, 15, 5, 10], [28, 3, 10, 7], [37, 48, 2, 7], [37, 41, 9, 8],
  [36, 55, 5, 5], [33, 20, 2, 4], [17, 18, 13, 8], [29, 53, 1, 4], [22, 31, 6, 3], [36, 3, 5, 5], [27, 55, 7, 2],
];
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

function StackedBars() {
  const width = 560;
  const height = 180;
  const gap = 8;
  const bar = (width - gap * (DAYS.length - 1)) / DAYS.length;
  const scale = (height - 6) / Math.max(...DAYS.map(sum));
  return (
    <svg className="blk-chart" viewBox={`0 0 ${width} ${height + 18}`} role="img" aria-label="Watch time a day for two weeks, stacked by kind">
      <GridLines width={width} at={[0.75, 0.5, 0.25, 0].map((share) => height * share)} />
      {DAYS.map((day, i) => {
        const x = i * (bar + gap);
        return (
          <g key={i}>
            {day.map((hours, kind) => (
              <rect
                key={kind}
                x={x}
                y={height - sum(day.slice(0, kind + 1)) * scale}
                width={bar}
                height={Math.max(0, hours * scale - 1)}
                rx={2}
                fill={`var(--series-${kind + 1})`}
              />
            ))}
            {i % 2 === 0 && <text x={x + bar / 2} y={height + 14} textAnchor="middle" className="blk-tick">{i + 1}</text>}
          </g>
        );
      })}
    </svg>
  );
}

const THIS_MONTH = [40, 52, 55, 62, 53, 51, 57, 52, 47, 41, 32, 41, 42, 45, 41];
const MONTH_BEFORE = [31, 46, 42, 46, 45, 52, 36, 32, 34, 21, 18, 29, 27, 38, 36];

function TwoLines() {
  const top = Math.max(...THIS_MONTH, ...MONTH_BEFORE);
  const line = (values: number[]) => lineThrough(points(values, 320, 130, 8, top));
  return (
    <svg className="blk-chart" viewBox="0 0 320 130" role="img" aria-label="Plays a day, this month and the month before">
      <GridLines width={320} at={[32.5, 65, 97.5]} />
      <path d={line(MONTH_BEFORE)} fill="none" stroke="var(--series-2)" strokeWidth="2" strokeDasharray="4 4" />
      <path d={line(THIS_MONTH)} fill="none" stroke="var(--series-1)" strokeWidth="2.5" />
    </svg>
  );
}

const MONTHS = [30, 46, 48, 52, 54, 49, 30, 21, 17, 34, 24, 40];

/** One quantity, so one colour and its peak. */
function AreaOfOne() {
  const through = points(MONTHS, 320, 120, 10);
  const [peakX, peakY] = through[MONTHS.indexOf(Math.max(...MONTHS))]!;
  return (
    <svg className="blk-chart" viewBox="0 0 320 120" role="img" aria-label="Plays a month for a year">
      <GridLines width={320} at={[40, 80]} />
      <path d={`${lineThrough(through)} L320,120 L0,120 Z`} fill="var(--single)" opacity=".16" />
      <path d={lineThrough(through)} fill="none" stroke="var(--single)" strokeWidth="2" />
      <circle cx={peakX} cy={peakY} r={4} fill="var(--peak)" />
    </svg>
  );
}

const DEVICES: [name: string, percent: number][] = [['Living room TV', 46], ['Phone', 24], ['Laptop', 18], ['Tablet', 12]];

function Donut() {
  return (
    <div className="blk-donut-wrap">
      <svg className="blk-donut" viewBox="0 0 120 120" role="img" aria-label="Plays by device">
        {DEVICES.map(([name, percent], i) => {
          const before = sum(DEVICES.slice(0, i).map(([, share]) => share));
          return <Arc key={name} radius={46} from={before / 100} share={percent / 100 - 0.007} width={16} colour={`var(--series-${i + 1})`} />;
        })}
        <text x={60} y={60} textAnchor="middle" className="blk-donut__value">935</text>
        <text x={60} y={76} textAnchor="middle" className="blk-tick">plays</text>
      </svg>
    </div>
  );
}

const SHOWS: [name: string, percent: number][] = [['Finished', 72], ['Started', 48], ['Requested', 30]];

/** Three rings, each how far one thing has come. */
function Rings() {
  return (
    <div className="blk-donut-wrap">
      <svg className="blk-donut" viewBox="0 0 120 120" role="img" aria-label="Shows finished, started and requested this year">
        {SHOWS.map(([name, percent], i) => (
          <g key={name}>
            <circle cx={60} cy={60} r={50 - i * 14} fill="none" stroke="var(--track)" strokeWidth={9} />
            <Arc radius={50 - i * 14} share={percent / 100} width={9} colour={`var(--series-${i + 1})`} round />
          </g>
        ))}
      </svg>
    </div>
  );
}

const GENRES: [name: string, share: number][] = [['Drama', 0.9], ['Comedy', 0.55], ['Animation', 0.8], ['Sci-fi', 0.65], ['Documentary', 0.3], ['Horror', 0.2]];

/** One shape over a web of six. */
function Radar() {
  const at = (spoke: number, share: number): Point => {
    const turn = (spoke / GENRES.length) * 2 * Math.PI;
    return [80 + Math.sin(turn) * 58 * share, 80 - Math.cos(turn) * 58 * share];
  };
  const shape = (shares: number[]) => shares.map((share, i) => at(i, share).join(',')).join(' ');
  return (
    <svg className="blk-radar" viewBox="0 0 160 160" role="img" aria-label="Watch time by genre">
      {[0.33, 0.66, 1].map((share) => <polygon key={share} points={shape(GENRES.map(() => share))} fill="none" stroke="var(--grid)" />)}
      {GENRES.map(([name], i) => {
        const [x, y] = at(i, 1);
        const [labelX, labelY] = at(i, 1.22);
        return (
          <g key={name}>
            <line x1={80} y1={80} x2={x} y2={y} stroke="var(--grid)" />
            <text x={labelX} y={labelY + 2.5} textAnchor="middle" className="blk-radar__label">{name}</text>
          </g>
        );
      })}
      <polygon points={shape(GENRES.map(([, share]) => share))} fill="var(--single)" fillOpacity=".22" stroke="var(--single)" strokeWidth="2" />
    </svg>
  );
}

/** How busy each hour of each day is, from 0 to 6, midnight first. */
const WEEK: [day: string, hours: string][] = [
  ['Mon', '000010000001001112355543'],
  ['Tue', '010011001001101023444554'],
  ['Wed', '110010110101101122455543'],
  ['Thu', '001000000001010223346543'],
  ['Fri', '001110011010100013445553'],
  ['Sat', '111212122221221234556655'],
  ['Sun', '222121121122112333456665'],
];

function Heat() {
  return (
    <div className="blk-heat" role="img" aria-label="Plays by weekday and hour">
      {WEEK.map(([day, hours]) => (
        <Fragment key={day}>
          <span className="blk-heat__day">{day}</span>
          {[...hours].map((level, hour) => <span key={hour} className="blk-heat__cell" style={{ background: `var(--heat-${level})` }} />)}
        </Fragment>
      ))}
    </div>
  );
}

const APPS: [name: string, plays: number][] = [['Android TV', 412], ['Web', 298], ['iOS', 171], ['Kodi', 96], ['Roku', 44]];

/** Bars to compare, the number beside each. */
function Bars() {
  const most = Math.max(...APPS.map(([, plays]) => plays));
  return (
    <ul className="blk-bars">
      {APPS.map(([name, plays]) => (
        <li key={name} className="blk-bars__row">
          <span className="blk-bars__fill" aria-hidden="true" style={{ width: `${(plays / most) * 100}%` }} />
          <span className="blk-bars__name">{name}</span>
          <span className="blk-bars__value mono">{plays}</span>
        </li>
      ))}
    </ul>
  );
}

const DISK: [name: string, terabytes: number, colour: string][] = [
  ['Films', 6.1, 'var(--series-1)'],
  ['Shows', 7.8, 'var(--series-2)'],
  ['Music', 0.3, 'var(--series-3)'],
  ['Free', 5.8, 'var(--track)'],
];

/** One bar of parts: how much each library takes, and what is free. */
function Storage() {
  return (
    <div className="blk-stack blk-stack--tight">
      <div className="blk-row blk-row--between">
        <strong className="blk-big">14.2 TB</strong>
        <span className="muted">of 20 TB</span>
      </div>
      <div className="blk-stackbar" role="img" aria-label="Disk use by library">
        {DISK.map(([name, terabytes, colour]) => <span key={name} style={{ width: `${(terabytes / 20) * 100}%`, background: colour }} />)}
      </div>
    </div>
  );
}

const KINDS = {
  bars: {
    title: 'Watch time by day',
    sub: 'Films, episodes, music and the rest',
    Chart: StackedBars,
    key: ['Films', 'Episodes', 'Music', 'Other'].map((name, i) => [name, `var(--series-${i + 1})`]),
  },
  line: {
    title: 'Plays a day',
    sub: 'This month and the one before',
    Chart: TwoLines,
    key: [['This month', 'var(--series-1)'], ['The month before', 'var(--series-2)']],
  },
  area: {
    title: 'Plays a month',
    sub: 'This year, the busiest month marked',
    Chart: AreaOfOne,
    key: [['Plays', 'var(--single)'], ['The busiest month', 'var(--peak)']],
  },
  donut: {
    title: 'Where people watch',
    sub: 'Plays by device',
    Chart: Donut,
    key: DEVICES.map(([name, percent], i) => [`${name} · ${percent}%`, `var(--series-${i + 1})`]),
  },
  rings: {
    title: 'Shows this year',
    sub: 'Finished, started and requested',
    Chart: Rings,
    key: SHOWS.map(([name, percent], i) => [`${name} · ${percent}%`, `var(--series-${i + 1})`]),
  },
  radar: {
    title: 'Taste',
    sub: 'Watch time by genre',
    Chart: Radar,
    key: [['Watch time this year', 'var(--single)']],
  },
  heatmap: {
    title: 'When people watch',
    sub: 'Plays by weekday and hour',
    Chart: Heat,
    key: [['Quiet', 'var(--heat-1)'], ['Busy', 'var(--heat-6)']],
  },
  barList: {
    title: 'Plays by app',
    sub: 'The last 30 days',
    Chart: Bars,
    key: [['Plays in the last 30 days', 'var(--accent-wash)']],
  },
  storage: {
    title: 'Storage',
    sub: 'What each library takes',
    Chart: Storage,
    key: DISK.map(([name, terabytes, colour]) => [`${name} · ${terabytes} TB`, colour]),
  },
} satisfies Record<string, { title: string; sub: string; Chart: ComponentType; key: Key }>;
