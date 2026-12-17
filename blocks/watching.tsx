import { AvatarGroup } from '@/components/ui/avatar-group';
import { Status } from '@/components/ui/badge';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { DropdownMenu } from '@/components/ui/dropdown-menu';
import { Fact, Facts } from '@/components/ui/facts';
import { Icon } from '@/components/ui/icon';
import { Meter } from '@/components/ui/meter';
import { Poster } from '@/components/ui/poster';
import { ProgressRing } from '@/components/ui/progress';
import { Tabs } from '@/components/ui/tabs';

export interface WatchingBlockProps {
  /** What is playing now. */
  now?: boolean;
  /** A title's own page, at its top. */
  title?: boolean;
  /** A show's seasons and what is seen of each episode. */
  episodes?: boolean;
  /** What plays next, by itself unless cancelled. */
  next?: boolean;
}

/** What is on now, a title's page, its episodes, and what plays next. */
export function WatchingBlock({ now = true, title, episodes, next }: WatchingBlockProps) {
  return (
    <Card title="Watching">
      <div className="blk-stack blk-stack--loose">
        {now && <NowPlaying />}
        {title && <TitlePage />}
        {episodes && <Seasons />}
        {next && <UpNext />}
      </div>
    </Card>
  );
}

const STREAMS = [
  { title: 'Sintel', who: ['alice'], device: 'Living room TV', tone: 'good', how: 'Direct play', at: 0.62, left: '5 min left' },
  { title: 'Low Orbit · S2E5', who: ['bob', 'carol'], device: 'Phone', tone: 'warning', how: 'Transcode', at: 0.18, left: '38 min left' },
  { title: 'Tears of Steel', who: ['dave'], device: 'Laptop', tone: 'good', how: 'Direct stream', at: 0.91, left: '1 min left' },
] as const;

/** Each stream's title, who is watching it and where, how it plays, and how far along it is. */
function NowPlaying() {
  return (
    <ul className="blk-list">
      {STREAMS.map(({ title, who, device, tone, how, at, left }) => (
        <li key={title} className="blk-list__row">
          <Poster name={title} size="sm" />
          <div className="blk-list__text">
            <strong>{title}</strong>
            <span className="muted">{device} · {left}</span>
            <Meter value={at} block label={`${title}, how far along`} />
          </div>
          <div className="blk-value">
            <AvatarGroup people={who.map((name) => ({ name }))} max={3} size={24} />
            <Status tone={tone}>{how}</Status>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Its poster, what it is, what can be done with it, and its parts under tabs. */
function TitlePage() {
  return (
    <div className="blk-stack">
      <div className="blk-title">
        <Poster name="Low Orbit" size="grid" />
        <div className="blk-stack blk-stack--tight">
          <Breadcrumb items={[{ label: 'Shows', href: '#' }, { label: 'Low Orbit' }]} />
          <strong className="blk-title__name">Low Orbit</strong>
          <span className="muted">2021 · 2 seasons · Drama, Science fiction</span>
          <div className="blk-row">
            <Button variant="primary" size="sm"><Icon name="play" size={13} />Open in Jellyfin</Button>
            <Button size="sm"><Icon name="bookmark" size={13} />Watchlist</Button>
            <DropdownMenu label="More" icon="menu" iconOnly items={[{ label: 'Copy link', icon: 'link' }, { label: 'Mark as watched', icon: 'check' }]} />
          </div>
        </div>
      </div>
      <Tabs
        label="Low Orbit"
        tabs={[
          { key: 'about', label: 'Overview', panel: <AboutTitle /> },
          { key: 'plays', label: 'Plays', count: 31, panel: <p className="muted">31 plays by 4 people, the last on Friday.</p> },
        ]}
      />
    </div>
  );
}

function AboutTitle() {
  return (
    <Facts>
      <Fact label="Seen by">4 people</Fact>
      <Fact label="Plays">31</Fact>
      <Fact label="Files">1080p HEVC</Fact>
      <Fact label="Added">3 weeks ago</Fact>
    </Facts>
  );
}

const EPISODES = [
  { name: 'Lift-off', minutes: 42, seen: 1 },
  { name: 'Burn', minutes: 43, seen: 1 },
  { name: 'Drift', minutes: 44, seen: 1 },
  { name: 'The Far Side', minutes: 45, seen: 0.4 },
  { name: 'Re-entry', minutes: 46, seen: 0 },
];

function Seasons() {
  return (
    <Tabs
      label="Seasons"
      defaultValue="s2"
      tabs={[
        { key: 's1', label: 'Season 1', count: 5, panel: <Episodes /> },
        { key: 's2', label: 'Season 2', count: 5, panel: <Episodes /> },
      ]}
    />
  );
}

function Episodes() {
  return (
    <ol className="blk-episodes">
      {EPISODES.map(({ name, minutes, seen }, i) => (
        <li key={name} className={seen === 1 ? 'blk-episodes__row is-seen' : 'blk-episodes__row'}>
          <span className="blk-rank mono">E{i + 1}</span>
          <div className="blk-list__text">
            <strong>{name}</strong>
            {seen > 0 && seen < 1
              ? <Meter value={seen} block label={`${name}, how far along`} />
              : <span className="muted">{seen ? 'Seen' : `${minutes} min`}</span>}
          </div>
          {seen === 1 && <Icon name="check" size={15} />}
        </li>
      ))}
    </ol>
  );
}

/** The ring closes as it waits. */
function UpNext() {
  return (
    <div className="blk-upnext">
      <ProgressRing label="Starts in 6 seconds" value={0.4} size={44} />
      <div className="blk-list__text">
        <span className="muted">Up next, in 6 seconds</span>
        <strong>Low Orbit · S2E6 · Re-entry</strong>
      </div>
      <Button size="sm">Cancel</Button>
    </div>
  );
}
