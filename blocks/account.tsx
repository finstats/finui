import { Avatar } from '@/components/ui/avatar';
import { AvatarGroup } from '@/components/ui/avatar-group';
import { Button } from '@/components/ui/button';
import { Callout } from '@/components/ui/callout';
import { Card } from '@/components/ui/card';
import { ChoiceGroup } from '@/components/ui/choice';
import { DropdownMenu } from '@/components/ui/dropdown-menu';
import { FormField } from '@/components/ui/field';
import { Icon } from '@/components/ui/icon';
import { NumberStepper } from '@/components/ui/number-stepper';
import { Otp } from '@/components/ui/otp';
import { SettingRow } from '@/components/ui/setting-row';
import { Slider } from '@/components/ui/slider';
import { Steps } from '@/components/ui/steps';
import { Tabs } from '@/components/ui/tabs';
import { toast } from '@/components/ui/toast';
import { Toggle } from '@/components/ui/toggle';

export interface AccountBlockProps {
  /** A step of setting up. */
  setup?: boolean;
  settings?: boolean;
  /** What the app told somebody. */
  notes?: boolean;
  /** A person, at the top of their page. */
  profile?: boolean;
  /** A two-step code. */
  code?: boolean;
}

/** Setting up, settings, what happened, a person's header, and a two-step code. */
export function AccountBlock({ setup, settings = true, notes, profile, code }: AccountBlockProps) {
  return (
    <Card title="Account">
      <div className="blk-stack blk-stack--loose">
        {setup && <SetupStep />}
        {settings && <SettingsTabs />}
        {notes && <Notifications />}
        {profile && <ProfileHeader />}
        {code && <CodeStep />}
      </div>
    </Card>
  );
}

/** Where it is in the wizard, the question it asks, and the way on. */
function SetupStep() {
  return (
    <div className="blk-stack">
      <Steps steps={[{ label: 'Jellyfin' }, { label: 'Sign in' }, { label: 'History' }, { label: 'Done' }]} current={1} done={[0]} onGo={() => {}} />
      <FormField id="blk-setup-user" label="A Jellyfin administrator" placeholder="alice" help="Only to create the key FinStats reads with." />
      <div className="blk-row blk-row--end">
        <Button variant="ghost">Back</Button>
        <Button variant="primary">Next</Button>
      </div>
    </div>
  );
}

function SettingsTabs() {
  return (
    <Tabs
      label="Settings"
      tabs={[
        { key: 'collect', label: 'Collection', panel: <CollectionSettings /> },
        { key: 'kinds', label: 'What counts', panel: <WhatCounts /> },
      ]}
    />
  );
}

function CollectionSettings() {
  return (
    <div className="fui-setting-row__rows">
      <SettingRow id="blk-shortest" label="Shortest play counted" help="Shorter plays are left out of totals.">
        <div className="blk-slider">
          <Slider label="Shortest play counted" hideLabel min={0} max={30} defaultValue={2} format={(minutes) => (minutes ? `${minutes} min` : 'Every play')} />
        </div>
      </SettingRow>
      <SettingRow id="blk-keep" label="Backups kept">
        <NumberStepper label="Backups kept" defaultValue={5} min={1} max={30} unit="copies" />
      </SettingRow>
      <SettingRow id="blk-home" label="Plays from home count as local">
        <Toggle defaultChecked aria-labelledby="blk-home-label" />
      </SettingRow>
    </div>
  );
}

function WhatCounts() {
  return (
    <ChoiceGroup
      label="Count these"
      kind="checkbox"
      defaultValue={['films', 'shows']}
      options={[
        { value: 'films', label: 'Films' },
        { value: 'shows', label: 'Shows' },
        { value: 'music', label: 'Music', help: 'Tracks shorter than a minute are never counted.' },
      ]}
    />
  );
}

const NOTES = [
  { icon: 'download', text: 'Low Orbit S2E5 is on the server', when: '2 min ago', unread: true },
  { icon: 'users', text: 'bob and carol watched together', when: '1 h ago', unread: true },
  { icon: 'check', text: 'The backup is written', when: 'Yesterday', unread: false },
] as const;

/** What needs a look first, then the rest, newest first, and a way to read them all. */
function Notifications() {
  return (
    <div className="blk-stack">
      <Callout tone="warning" title="Sonarr is not answering" action={<Button size="sm">Look at it</Button>}>
        Coming up shows what it knew an hour ago.
      </Callout>
      <ul className="blk-list">
        {NOTES.map(({ icon, text, when, unread }) => (
          <li key={text} className={unread ? 'blk-list__row is-unread' : 'blk-list__row'}>
            <span className="blk-feed__mark" aria-hidden="true"><Icon name={icon} size={13} /></span>
            <div className="blk-list__text"><strong>{text}</strong><span className="muted">{when}</span></div>
          </li>
        ))}
      </ul>
      <div className="blk-row blk-row--end">
        <Button size="sm" variant="ghost" onClick={() => toast({ text: 'Every notification is read.', tone: 'good', action: 'Undo' })}>
          <Icon name="check" size={14} />Mark all as read
        </Button>
      </div>
    </div>
  );
}

const FRIENDS = ['bob', 'carol', 'dave', 'erin', 'frank'];

/** Their face, their year, who they watch with, and what can be done. */
function ProfileHeader() {
  return (
    <div className="blk-profile">
      <Avatar name="alice" size={56} />
      <div className="blk-stack blk-stack--tight">
        <strong className="blk-title__name">alice</strong>
        <span className="muted">Watching since 2021 · 212 hours this year</span>
        <div className="blk-row">
          <AvatarGroup people={FRIENDS.map((name) => ({ name }))} max={4} size={24} />
          <span className="muted">watches with 5 others</span>
        </div>
      </div>
      <DropdownMenu
        label="alice"
        icon="menu"
        iconOnly
        items={[
          { label: 'Timeline', icon: 'activity' },
          { label: 'Watchlist', icon: 'bookmark' },
          { label: 'Share the profile', icon: 'share' },
        ]}
      />
    </div>
  );
}

function CodeStep() {
  return (
    <div className="blk-stack">
      <p>Type the six digits from your authenticator.</p>
      <Otp label="Code" length={6} grouped />
      <div className="blk-row blk-row--end"><Button variant="primary">Verify</Button></div>
    </div>
  );
}
