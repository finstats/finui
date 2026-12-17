import type { ReactNode } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Card } from '@/components/ui/card';
import { ChipChoice } from '@/components/ui/chip';
import { DropdownMenu } from '@/components/ui/dropdown-menu';
import { FileDrop } from '@/components/ui/file-drop';
import { Icon } from '@/components/ui/icon';
import { MediaCard, MediaGrid } from '@/components/ui/media-card';
import { Pagination } from '@/components/ui/pagination';
import { Poster } from '@/components/ui/poster';
import { ProgressBar } from '@/components/ui/progress';
import { Shelf } from '@/components/ui/shelf';
import { Steps } from '@/components/ui/steps';
import { TagInput } from '@/components/ui/tag-input';

export interface LibraryBlockProps {
  /** What to show: a kind, genres to keep to, an order. */
  filters?: boolean;
  /** A page of titles as cards. */
  titles?: boolean;
  /** What a search found. */
  search?: boolean;
  /** Somebody's page: who, and what they are in. */
  person?: boolean;
  /** Bringing history in from a backup. */
  importing?: boolean;
}

/** A library to find things in. */
export function LibraryBlock({ filters = true, titles = true, search, person, importing }: LibraryBlockProps) {
  return (
    <Card title="Library">
      <div className="blk-stack blk-stack--loose">
        {filters && <Filters />}
        {titles && <Titles />}
        {search && <SearchResults />}
        {person && <PersonPage />}
        {importing && <Import />}
      </div>
    </Card>
  );
}

const FILMS = ['Big Buck Bunny', 'Sintel', 'Tears of Steel', 'Cosmos Laundromat', 'Elephants Dream', 'Spring'];

function Filters() {
  return (
    <div className="blk-stack blk-stack--tight">
      <div className="blk-row">
        <ChipChoice label="Kind" defaultValue="films" options={[{ value: 'films', label: 'Films' }, { value: 'shows', label: 'Shows' }, { value: 'music', label: 'Music' }]} />
        <DropdownMenu label="Newest first" icon="sliders" size="sm" items={[{ label: 'Newest first' }, { label: 'Most watched' }, { label: 'A to Z' }]} />
      </div>
      <TagInput label="Genres" defaultValue={['Drama']} placeholder="Keep to a genre…" />
    </div>
  );
}

function Titles() {
  return (
    <div className="blk-stack">
      <MediaGrid>
        {FILMS.map((name, i) => <MediaCard key={name} href="#" poster={<Poster name={name} size="grid" />} name={name} sub={2006 + i} />)}
      </MediaGrid>
      <Pagination page={1} perPage={6} total={48} onPage={() => {}} />
    </div>
  );
}

/** Titles, then people. */
function SearchResults() {
  return (
    <div className="blk-stack">
      <div className="fui-field__search">
        <Icon name="search" size={14} />
        <input className="fui-field__input fui-field__input--search" type="search" defaultValue="steel" aria-label="Search the library" />
      </div>
      <p className="muted">Titles</p>
      <ul className="blk-list">
        <Found picture={<Poster name="Tears of Steel" size="sm" />} name="Tears of Steel" line="Film · 2012 · 12 min" />
        <Found picture={<Poster name="Man of Steel" size="sm" />} name="Man of Steel" line="Not on the server" />
      </ul>
      <p className="muted">People</p>
      <ul className="blk-list">
        <Found picture={<Avatar name="Ian Hubert" size={32} />} name="Ian Hubert" line="Directed Tears of Steel" />
      </ul>
    </div>
  );
}

function Found({ picture, name, line }: { picture: ReactNode; name: string; line: string }) {
  return (
    <li className="blk-list__row">
      {picture}
      <div className="blk-list__text"><strong>{name}</strong><span className="muted">{line}</span></div>
    </li>
  );
}

function PersonPage() {
  return (
    <div className="blk-stack">
      <Breadcrumb items={[{ label: 'Cast & crew', href: '#' }, { label: 'Ian Hubert' }]} />
      <div className="blk-profile">
        <Avatar name="Ian Hubert" size={48} />
        <div className="blk-stack blk-stack--tight">
          <strong className="blk-title__name">Ian Hubert</strong>
          <span className="muted">Director · in 3 titles here</span>
        </div>
      </div>
      <Shelf label="In the library">
        {FILMS.slice(0, 5).map((name, i) => <MediaCard key={name} href="#" poster={<Poster name={name} size="grid" />} name={name} sub={2008 + i} />)}
      </Shelf>
    </div>
  );
}

/** Where the import is, the file being read, and how far along it is. */
function Import() {
  return (
    <div className="blk-stack">
      <Steps steps={[{ label: 'Choose' }, { label: 'Check' }, { label: 'Import' }]} current={2} done={[0, 1]} onGo={() => {}} />
      <FileDrop
        label="Drop a Jellystat backup here"
        help="A .jsonl or .jsonl.gz, up to 2 GB."
        accept=".jsonl,.jsonl.gz"
        files={[{ name: 'jellystat-backup-2026-09.jsonl.gz', size: 412 * 1024 ** 2, progress: 1 }]}
      />
      <ProgressBar label="Importing plays" value={0.62} elapsed={190} detail="7,940 of 12,804 plays" />
    </div>
  );
}
