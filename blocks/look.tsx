import { useState, type ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Chip, ChipToggle } from '@/components/ui/chip';
import { Fact, Facts } from '@/components/ui/facts';
import { Icon } from '@/components/ui/icon';
import { Meter } from '@/components/ui/meter';
import { Pagination } from '@/components/ui/pagination';
import { Spinner } from '@/components/ui/spinner';

export interface LookBlockProps {
  colours?: boolean;
  type?: boolean;
  buttons?: boolean;
  /** Badges and chips. */
  badges?: boolean;
  /** The focus ring, held still, and icons. */
  focus?: boolean;
  /** Keyboard keys. */
  keys?: boolean;
  facts?: boolean;
}

/** The look of a preset, part by part. */
export function LookBlock({ colours = true, type = true, buttons, badges, focus, keys, facts }: LookBlockProps) {
  return (
    <Card title="The look" sub="A preset, part by part">
      <div className="blk-stack blk-look">
        {colours && <Colours />}
        {type && <TypeSample />}
        {buttons && <Buttons />}
        {badges && <Badges />}
        {focus && <FocusAndIcons />}
        {keys && <Shortcuts />}
        {facts && <SomeFacts />}
      </div>
    </Card>
  );
}

const TOKENS = [
  'bg', 'bg-2', 'text', 'text-muted', 'accent', 'accent-wash', 'border', 'good', 'warning', 'critical',
  'series-1', 'series-2', 'series-3', 'series-4', 'single', 'peak',
];

/** Each colour with its token's name. */
function Colours() {
  return (
    <div className="blk-swatches">
      {TOKENS.map((token) => (
        <div key={token} className="blk-swatch">
          <span className="blk-swatch__chip" style={{ background: `var(--${token})` }} />
          <span className="blk-swatch__name mono">{token}</span>
        </div>
      ))}
    </div>
  );
}

/** A heading over body text, with numbers in mono and faint words. */
function TypeSample() {
  return (
    <div className="blk-stack blk-stack--tight">
      <h3 className="blk-specimen__title">Every film has a second life in somebody’s evening.</h3>
      <p>
        Body text sits in the font a preset chose, headings in theirs. Numbers and codes, such as{' '}
        <span className="mono">1h 42m</span> and <span className="mono">S02E04</span>, take the mono face.
      </p>
      <p className="muted">Faint words like these are what the contrast choice lifts.</p>
    </div>
  );
}

function Buttons() {
  const [page, setPage] = useState(2);
  return (
    <div className="blk-stack blk-stack--tight">
      <div className="blk-row">
        <Button variant="primary"><Icon name="play" size={14} />Primary</Button>
        <Button>Default</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="danger">Delete</Button>
      </div>
      <div><Pagination page={page} perPage={50} total={640} onPage={setPage} /></div>
    </div>
  );
}

function Badges() {
  return (
    <div className="blk-stack blk-stack--tight">
      <div className="blk-row">
        <ChipToggle defaultPressed>Films</ChipToggle>
        <ChipToggle>Shows</ChipToggle>
        <Chip>Drama</Chip>
        <Chip>Science Fiction</Chip>
      </div>
      <div className="blk-row">
        <Badge live>Live</Badge>
        <Badge count>12</Badge>
        <Badge dot>Direct play</Badge>
        <Spinner size={16} />
      </div>
    </div>
  );
}

const ICONS = ['play', 'settings', 'calendar', 'shield', 'download', 'trophy', 'heart', 'compass'] as const;

function FocusAndIcons() {
  return (
    <div className="blk-stack blk-stack--tight">
      <div className="blk-row">
        <Button className="blk-focused">Focused</Button>
        <Button variant="primary">Not focused</Button>
      </div>
      <div className="blk-row blk-icons">{ICONS.map((name) => <Icon key={name} name={name} size={18} />)}</div>
    </div>
  );
}

/** Keyboard keys, each beside what it does. */
function Shortcuts() {
  return (
    <ul className="blk-shortcuts">
      <Shortcut keys={['/']}>Search</Shortcut>
      <Shortcut keys={['g', 'd']}>Go to the dashboard</Shortcut>
      <Shortcut keys={['Esc']}>Go back</Shortcut>
    </ul>
  );
}

function Shortcut({ keys, children }: { keys: string[]; children: ReactNode }) {
  return (
    <li>
      <span>{children}</span>
      <span className="blk-keys">{keys.map((key) => <kbd key={key} className="blk-kbd mono">{key}</kbd>)}</span>
    </li>
  );
}

function SomeFacts() {
  return (
    <div className="blk-stack blk-stack--tight">
      <Facts>
        <Fact label="Films">418</Fact>
        <Fact label="Episodes">6,032</Fact>
        <Fact label="Size" mono>14.2 TB</Fact>
        <Fact label="Last read">4 min ago</Fact>
      </Facts>
      <Meter value={0.81} block label="Disk used" />
    </div>
  );
}
