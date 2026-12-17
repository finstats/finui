// The page the landing restyles: the components together, the way a page of FinStats uses them. Invented data only.

import { Avatar } from '@/components/ui/avatar';
import { Badge, Status } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Chip, ChipSet } from '@/components/ui/chip';
import { DataTable, type Column } from '@/components/ui/data-table';
import { EmptyState } from '@/components/ui/empty';
import { Fact, Facts } from '@/components/ui/facts';
import { FormField } from '@/components/ui/field';
import { Icon } from '@/components/ui/icon';
import { MediaCard, MediaGrid } from '@/components/ui/media-card';
import { Meter } from '@/components/ui/meter';
import { PageHeader } from '@/components/ui/page-header';
import { Pagination } from '@/components/ui/pagination';
import { Poster } from '@/components/ui/poster';
import { RankList } from '@/components/ui/rank-list';
import { Segmented } from '@/components/ui/segmented';
import { StatTile, StatTiles } from '@/components/ui/stat-tile';
import { Toggle } from '@/components/ui/toggle';
import { num } from '@/lib/format';

const FILMS = ['Big Buck Bunny', 'Sintel', 'Tears of Steel', 'Cosmos Laundromat', 'Elephants Dream', 'Spring'];
const PEOPLE = ['alice', 'bob', 'carol'];

interface Play { title: string; who: string; how: string; watched: string; share: number }
const PLAYS: Play[] = [
  { title: 'Big Buck Bunny', who: 'alice', how: 'Direct play', watched: '1h 0m', share: 100 },
  { title: 'Sintel', who: 'bob', how: 'Transcode', watched: '2h 12m', share: 62 },
  { title: 'Tears of Steel', who: 'carol', how: 'Direct play', watched: '3h 24m', share: 30 },
  { title: 'Cosmos Laundromat', who: 'dave', how: 'Direct stream', watched: '4h 36m', share: 90 },
];
const PLAY_COLUMNS: Column<Play>[] = [
  { key: 'title', header: 'Title', cell: (play) => play.title },
  { key: 'who', header: 'Who', cell: (play) => play.who },
  { key: 'how', header: 'How', cell: (play) => <Badge dot>{play.how}</Badge> },
  { key: 'watched', header: 'Watched', align: 'right', className: 'mono', cell: (play) => play.watched },
  {
    key: 'progress',
    header: 'Progress',
    align: 'right',
    cell: (play) => <span className="demo-row"><Meter value={play.share / 100} /><span className="mono">{play.share}%</span></span>,
  },
];

export function LivingRoom() {
  return (
    <div className="demo-stack demo-living">
      <PageHeader title="Living room" sub="An invented week on an invented server" />
      <StatTiles>
        <StatTile label="Watch time" value="42h 10m" current={42} previous={36} vsLabel="vs last week" />
        <StatTile label="Plays" value="128" current={128} previous={140} vsLabel="vs last week" />
        <StatTile label="People" value="5" current={5} previous={5} vsLabel="vs last week" />
        <StatTile label="Last played" value="just now" hint="Spring" />
      </StatTiles>
      <div className="demo-grid-2">
        <MostWatched />
        <WhoWatched />
      </div>
      <RecentlyAdded />
      <Card title="Plays" flush>
        <DataTable filter columns={PLAY_COLUMNS} rows={PLAYS} rowKey={(play) => play.title} />
        <Pagination page={1} perPage={4} total={128} onPage={() => {}} />
      </Card>
      <div className="demo-grid-2">
        <File />
        <Settings />
      </div>
      <Card title="Nothing yet">
        <EmptyState title="No plays in this range" action={<Button size="sm"><Icon name="refresh" size={13} />Look again</Button>}>
          Plays appear here as they happen.
        </EmptyState>
      </Card>
    </div>
  );
}

function MostWatched() {
  const rows = FILMS.slice(0, 5).map((film, i) => ({
    href: '#',
    thumb: <Poster name={film} size="sm" />,
    name: film,
    sub: `${2008 + i * 2} · ${5 - i} users`,
    value: `${12 - i * 2}h ${10 + i * 7}m`,
    note: `${num(31 - i * 5)} plays`,
  }));
  return <Card title="Most watched" sub="By watch time"><RankList rows={rows} /></Card>;
}

function WhoWatched() {
  const rows = PEOPLE.map((person, i) => ({
    href: '#',
    thumb: <Avatar name={person} size={36} />,
    name: person,
    value: `${20 - i * 6}h`,
    note: `${num(40 - i * 11)} plays`,
  }));
  return <Card title="Who watched"><RankList rows={rows} /></Card>;
}

function RecentlyAdded() {
  return (
    <Card
      title="Recently added"
      actions={<Button size="sm" variant="ghost" href="#">Everything in it<Icon name="chevronRight" size={13} /></Button>}
    >
      <MediaGrid>
        {FILMS.map((film, i) => (
          <MediaCard key={film} href="#" poster={<Poster name={film} size="grid" />} name={film} sub={`${2006 + i} · added ${i + 1}d ago`} />
        ))}
      </MediaGrid>
    </Card>
  );
}

function File() {
  return (
    <Card title="A file">
      <Facts>
        <Fact label="Resolution">1080p HEVC</Fact>
        <Fact label="Size" mono>4.1 GB</Fact>
        <Fact label="Audio">English · Japanese</Fact>
        <Fact label="Added">3 days ago</Fact>
        <Fact label="Path" wide><span className="mono">/media/films/Big Buck Bunny (2008)/Big Buck Bunny.mkv</span></Fact>
      </Facts>
      <p className="fui-field__help">Everything here is invented.</p>
      <div className="demo-row">
        <Status tone="good">Connected</Status>
        <Status tone="warning">Slow to answer</Status>
        <Badge live>Live</Badge>
      </div>
      <ChipSet><Chip>Drama</Chip><Chip>Animation</Chip><Chip>Short</Chip></ChipSet>
    </Card>
  );
}

function Settings() {
  return (
    <Card title="Settings">
      <div className="demo-stack">
        <FormField id="demo-name" label="Name" placeholder="Living room" help="What this server is called here." />
        <div className="demo-row">
          <span id="demo-pub">Public profiles</span>
          <Toggle defaultChecked aria-labelledby="demo-pub" />
        </div>
        <Segmented
          label="Measure"
          defaultValue="time"
          options={[{ value: 'time', label: 'Watch time' }, { value: 'plays', label: 'Plays' }]}
        />
        <div className="demo-row">
          <Button variant="primary">Save</Button>
          <Button variant="ghost">Cancel</Button>
        </div>
      </div>
    </Card>
  );
}
