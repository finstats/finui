import { Fragment, useState, type MouseEvent, type ReactNode } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { DataTable, type Column } from '@/components/ui/data-table';
import { Icon } from '@/components/ui/icon';
import { Meter } from '@/components/ui/meter';
import { PageHeader } from '@/components/ui/page-header';
import { SectionLayout, SectionNav } from '@/components/ui/sections';
import { SettingRow } from '@/components/ui/setting-row';
import { Sparkline } from '@/components/ui/sparkline';
import { StatTile, StatTiles } from '@/components/ui/stat-tile';
import { Toggle } from '@/components/ui/toggle';

export interface PageBlockProps {
  content?: keyof typeof CONTENT;
  /** The app's menu beside the page. */
  sidebar?: boolean;
  header?: boolean;
  /** The numbers that matter, over the content. */
  numbers?: boolean;
}

/** A page of an app: what it holds, and what is around it. */
export function PageBlock({ content = 'table', sidebar, header = true, numbers }: PageBlockProps) {
  const Content = CONTENT[content];
  return (
    <div className={sidebar ? 'blk-page blk-page--side' : 'blk-page'}>
      {sidebar && <Card><AppMenu /></Card>}
      <div className="blk-page__main">
        {header && <PageHeader title="Overview" sub="The last 30 days on this server" />}
        {numbers && <Numbers />}
        <Content />
      </div>
    </div>
  );
}

const NUMBERS = [
  { label: 'Watch time', value: '42h', current: 42, previous: 36, weeks: [8, 11, 13, 17, 11, 15, 12, 15, 16, 20, 20, 15] },
  { label: 'Plays', value: '128', current: 128, previous: 140, weeks: [8, 14, 15, 12, 16, 12, 14, 15, 16, 19, 21, 19] },
  { label: 'Transcodes', value: '9', current: 9, previous: 14, weeks: [8, 9, 10, 15, 13, 17, 15, 16, 16, 17, 15, 16] },
];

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

// ---------------------------------------------------------------- what it holds

interface Play { who: string; title: string; how: string; watched: number }

const PLAYS: Play[] = [
  { who: 'alice', title: 'Big Buck Bunny', how: 'Direct play', watched: 1 },
  { who: 'bob', title: 'Sintel', how: 'Transcode', watched: 0.42 },
  { who: 'carol', title: 'Tears of Steel', how: 'Direct play', watched: 0.87 },
  { who: 'dave', title: 'Cosmos Laundromat', how: 'Direct stream', watched: 0.15 },
  { who: 'erin', title: 'Elephants Dream', how: 'Direct play', watched: 0.64 },
];

const COLUMNS: Column<Play>[] = [
  { key: 'who', header: 'Who', cell: ({ who }) => <span className="blk-who"><Avatar name={who} size={24} />{who}</span> },
  { key: 'title', header: 'Title', cell: ({ title }) => title },
  { key: 'how', header: 'How', cell: ({ how }) => <Badge dot={how === 'Direct play'}>{how}</Badge> },
  {
    key: 'watched',
    header: 'Watched',
    align: 'right',
    className: 'nowrap',
    value: ({ watched }) => watched,
    cell: ({ watched }) => <span className="blk-watched"><Meter value={watched} />{Math.round(watched * 100)}%</span>,
  },
];

/** Recent plays, in a table that sorts. */
function PlaysTable() {
  return (
    <Card title="Recent plays" flush>
      <DataTable columns={COLUMNS} rows={PLAYS} rowKey={({ who }) => who} />
    </Card>
  );
}

const SECTIONS = [
  { key: 'account', label: 'Account', icon: 'user', group: 'You' },
  { key: 'appearance', label: 'Appearance', icon: 'sliders', group: 'You' },
  { key: 'notifications', label: 'Notifications', icon: 'inbox', group: 'You' },
  { key: 'collection', label: 'Collection', icon: 'database', group: 'Server' },
  { key: 'security', label: 'Security', icon: 'shield', group: 'Server' },
  { key: 'tasks', label: 'Tasks', icon: 'clock', group: 'Server' },
] as const;

/** One section at a time: the list to move between them, the open one marked, and its rows. */
function SettingsPage() {
  const [open, setOpen] = useState('appearance');

  // In an app the address says which section is open. There is none here, so a press does.
  function follow(event: MouseEvent) {
    const link = (event.target as Element).closest('a');
    if (!link) return;
    event.preventDefault();
    setOpen(link.getAttribute('href')!.split('/').pop()!);
  }

  return (
    <Card title="Settings" sub="One section at a time, the open one marked">
      <SectionLayout
        nav={<div onClick={follow}><SectionNav base="#" sections={[...SECTIONS]} current={open} label="Settings" /></div>}
      >
        <div className="blk-stack">
          <div className="fui-setting-row__rows"><SettingsRows section={open} /></div>
          <div className="blk-row blk-row--end">
            <Button variant="ghost">Cancel</Button>
            <Button variant="primary">Save</Button>
          </div>
        </div>
      </SectionLayout>
    </Card>
  );
}

function SettingsRows({ section }: { section: string }) {
  if (section === 'appearance') {
    return (
      <>
        <SwitchRow id="blk-groups" label="Watched together" help="Plays of one title by two people within a minute count as one evening." on />
        <SettingRow id="blk-min" label="Shortest play counted" help="Shorter plays are left out of every statistic." labelFor="blk-min-in">
          <input className="fui-field__input fui-field__input--num" id="blk-min-in" type="number" defaultValue={120} />
        </SettingRow>
        <SettingRow id="blk-name" label="Server name" labelFor="blk-name-in">
          <input className="fui-field__input" id="blk-name-in" type="text" defaultValue="Living room" autoComplete="off" />
        </SettingRow>
      </>
    );
  }
  if (section === 'notifications') {
    return (
      <>
        <SwitchRow id="blk-n1" label="A play starts" help="Who, what and on which device." on />
        <SwitchRow id="blk-n2" label="Failed sign-ins" help="Three in a row from one address." />
      </>
    );
  }
  const { label } = SECTIONS.find(({ key }) => key === section)!;
  return <p className="muted">{label}: nothing to set in this example.</p>;
}

function SwitchRow({ id, label, help, on }: { id: string; label: string; help: string; on?: boolean }) {
  return (
    <SettingRow id={id} label={label} help={help}>
      <Toggle defaultChecked={on} aria-labelledby={`${id}-label`} aria-describedby={`${id}-help`} />
    </SettingRow>
  );
}

/** A page that is not there, said plainly, with two ways on. */
function NotFound() {
  return (
    <Card>
      <div className="blk-stack blk-center">
        <span className="blk-404 mono">404</span>
        <strong className="blk-big">Nothing lives here</strong>
        <p className="muted">The address may be old, or the title was removed from the library.</p>
        <label className="fui-field__search">
          <Icon name="search" size={14} />
          <input className="fui-field__input fui-field__input--search" type="search" placeholder="Search instead…" aria-label="Search" />
        </label>
        <Button variant="primary"><Icon name="home" size={14} />Back to the dashboard</Button>
      </div>
    </Card>
  );
}

const CONTENT = { table: PlaysTable, settings: SettingsPage, notFound: NotFound };

// ---------------------------------------------------------------- what is around it

const MENU = [
  {
    group: 'Watch',
    pages: [
      { icon: 'home', label: 'Dashboard' },
      { icon: 'activity', label: 'Activity' },
      { icon: 'library', label: 'Libraries' },
      { icon: 'together', label: 'Together' },
    ],
  },
  {
    group: 'Server',
    pages: [
      { icon: 'server', label: 'Server' },
      { icon: 'shield', label: 'Security' },
      { icon: 'settings', label: 'Settings' },
    ],
  },
] as const;

/** An app's menu: its name, its pages in groups, the open one marked, and who is signed in. */
function AppMenu() {
  const [open, setOpen] = useState('Dashboard');
  return (
    <nav className="blk-side" aria-label="An app’s menu">
      <div className="blk-side__brand">
        <span className="blk-side__logo" aria-hidden="true">f</span>
        <strong>finstats</strong>
        <span className="muted">Living room</span>
      </div>
      {MENU.map(({ group, pages }) => (
        <Fragment key={group}>
          <p className="blk-side__group">{group}</p>
          {pages.map(({ icon, label }) => (
            <MenuLink key={label} active={label === open} onOpen={() => setOpen(label)}>
              <Icon name={icon} size={15} /><span>{label}</span>
            </MenuLink>
          ))}
        </Fragment>
      ))}
      <div className="blk-side__user">
        <Avatar name="alice" size={28} />
        <div className="blk-list__text"><strong>alice</strong><span className="muted">Administrator</span></div>
      </div>
    </nav>
  );
}

function MenuLink({ active, onOpen, children }: { active: boolean; onOpen: () => void; children: ReactNode }) {
  return (
    <a
      href="#"
      className={active ? 'blk-side__item is-active' : 'blk-side__item'}
      aria-current={active ? 'page' : undefined}
      onClick={(e) => { e.preventDefault(); onOpen(); }}
    >
      {children}
    </a>
  );
}
