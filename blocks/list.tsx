import { useState } from 'react';
import { Badge, Status } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChipSet, ChipToggle, RemovableChip } from '@/components/ui/chip';
import { Icon } from '@/components/ui/icon';
import { Meter } from '@/components/ui/meter';
import { Poster } from '@/components/ui/poster';

export interface ListBlockProps {
  /** Numbered, the first on top. */
  ranked?: boolean;
  pictures?: boolean;
  lineUnder?: boolean;
  /** A figure at the end of each row, and a smaller one under it. */
  values?: boolean;
  progress?: boolean;
  states?: boolean;
  /** Unread rows are marked, with a way to read them all. */
  unread?: boolean;
  roles?: boolean;
  /** The rows hang on a line, as things that happened. */
  timeline?: boolean;
  /** A search that narrows the rows as it is typed, and filters that come off when told to. */
  filters?: boolean;
}

const TITLES = [
  {
    title: 'Big Buck Bunny', sub: '2008 · alice, on the living room TV', value: '12h 4m', note: '31 plays', progress: 0.64, tone: 'good', state: 'On the server',
    unread: true, who: 'alice', role: 'Administrator', did: 'started', when: '2 min ago', mark: 'play',
  },
  {
    title: 'Sintel', sub: '2010 · bob, on a phone', value: '6h 50m', note: '18 plays', progress: 0.21, tone: 'warning', state: 'Downloading',
    unread: true, who: 'bob', role: 'Manager', did: 'finished', when: '18 min ago', mark: 'check',
  },
  {
    title: 'Tears of Steel', sub: '2012 · carol, in a browser', value: '3h 2m', note: '9 plays', progress: 0.87, tone: 'info', state: 'Requested',
    unread: false, who: 'carol', role: 'Viewer', did: 'requested', when: '1 h ago', mark: 'plus',
  },
  {
    title: 'Cosmos Laundromat', sub: '2015 · dave, on a tablet', value: '1h 1m', note: '2 plays', progress: 0.15, tone: 'critical', state: 'Failed',
    unread: false, who: 'dave', role: 'Viewer', did: 'rated', when: '3 h ago', mark: 'heart',
  },
] as const;

/** One set of rows; each feature asked for is added to every row. */
export function ListBlock(props: ListBlockProps) {
  const { ranked, pictures = true, lineUnder = true, values = true, progress, states, unread, roles, timeline, filters } = props;
  const [query, setQuery] = useState('');
  const [allRead, setAllRead] = useState(false);
  const rows = TITLES.filter(({ title }) => title.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <Card title={titleFor({ ...props, values })}>
      <div className="blk-stack">
        {unread && <ReadAll done={allRead} onDone={() => setAllRead(true)} />}
        {filters && <Filters query={query} onQuery={setQuery} />}
        <ul className={timeline ? 'blk-list blk-feed' : 'blk-list'}>
          {rows.map((row) => {
            const isUnread = unread && row.unread && !allRead;
            return (
              <li key={row.title} className={isUnread ? 'blk-list__row is-unread' : 'blk-list__row'}>
                {ranked && <span className="blk-rank mono">{TITLES.indexOf(row) + 1}</span>}
                {pictures && <Poster name={row.title} size="sm" />}
                {unread && <span className="blk-inbox__dot" {...(isUnread && { role: 'img', 'aria-label': 'Unread' })} />}
                {timeline && <span className="blk-feed__mark" aria-hidden="true"><Icon name={row.mark} size={13} /></span>}
                <div className="blk-list__text">
                  <strong>{row.title}</strong>
                  {lineUnder && <span className="muted">{row.sub}</span>}
                  {progress && <Meter value={row.progress} block label={`${row.title}, how far along`} />}
                  {timeline && <span className="muted">{row.who} {row.did} it · {row.when}</span>}
                </div>
                {values && (
                  <div className="blk-value"><strong className="mono">{row.value}</strong><span className="muted">{row.note}</span></div>
                )}
                {states && <Status tone={row.tone}>{row.state}</Status>}
                {roles && <Role who={row.who} role={row.role} />}
              </li>
            );
          })}
        </ul>
      </div>
    </Card>
  );
}

/** What the list is of follows what its rows say. */
function titleFor({ unread, timeline, roles, filters, progress, values }: ListBlockProps): string {
  if (unread) return 'Notifications';
  if (timeline) return 'What happened';
  if (roles) return 'People';
  if (filters) return 'Find something';
  return progress && !values ? 'Now playing' : 'Most watched';
}

function ReadAll({ done, onDone }: { done: boolean; onDone: () => void }) {
  return (
    <div className="blk-row blk-row--end">
      <Button variant="ghost" size="sm" disabled={done} onClick={onDone}>
        <Icon name="check" size={14} />{done ? 'All read' : 'Mark all as read'}
      </Button>
    </div>
  );
}

function Filters({ query, onQuery }: { query: string; onQuery: (query: string) => void }) {
  const [filters, setFilters] = useState(['Drama', 'After 2010']);
  return (
    <div className="blk-stack blk-stack--tight">
      <label className="fui-field__search">
        <Icon name="search" size={14} />
        <input
          className="fui-field__input fui-field__input--search"
          type="search"
          placeholder="Find a title…"
          aria-label="Find a title"
          value={query}
          onChange={(e) => onQuery(e.currentTarget.value)}
        />
      </label>
      <ChipSet>
        {filters.map((filter) => (
          <RemovableChip key={filter} removeLabel={`Remove the filter ${filter}`} onRemove={() => setFilters(filters.filter((f) => f !== filter))}>
            {filter}
          </RemovableChip>
        ))}
        <ChipToggle defaultPressed>Unwatched</ChipToggle>
      </ChipSet>
    </div>
  );
}

function Role({ who, role }: { who: string; role: string }) {
  if (role === 'Administrator') return <Badge>Jellyfin admin</Badge>;
  return (
    <select className="fui-field__input blk-select-sm" aria-label={`${who}'s role`} defaultValue={role}>
      <option value="Viewer">Viewer</option>
      <option value="Manager">Manager</option>
    </select>
  );
}
