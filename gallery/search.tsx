import { useState } from 'react';
import { Icon } from '@/components/ui/icon';
import { SearchPanel, type SearchRow } from '@/components/ui/search';
import type { IconName } from '@/lib/icons';
import type { Meta } from './meta';

const thumb = (name: IconName) => <span className="fui-search__icon"><Icon name={name} size={15} /></span>;
const row = (icon: IconName, label: string, sub?: string): SearchRow => ({ label, sub, thumb: thumb(icon) });

const GROUPS = [
  { title: 'Pages', rows: [row('home', 'Dashboard'), row('activity', 'Activity'), row('library', 'Libraries')] },
  { title: 'Library', rows: [row('film', 'Big Buck Bunny', 'Film · 2008'), row('film', 'Sintel', 'Film · 2010'), row('tv', 'Low Orbit', 'Series')] },
  { title: 'People', rows: [row('user', 'alice', 'On this server'), row('user', 'Mira Vance', 'Actor · 4 titles')] },
];

function Demo({ hints }: { hints: boolean }) {
  const [words, setWords] = useState('');
  const found = GROUPS.map(({ title, rows }) => ({ title, rows: rows.filter((row) => row.label.toLowerCase().includes(words.trim().toLowerCase())) }));

  return (
    <div className="fui-search__demo">
      <SearchPanel
        value={words}
        onChange={setWords}
        groups={found}
        note={`Nothing holds “${words.trim()}”.`}
        placeholder="Titles, people and pages"
        keys={hints}
        onPick={() => {}}
      />
    </div>
  );
}

export const meta: Meta = {
  name: 'search',
  purpose: 'Search that lives where it was opened (in a menu or in the page), never as a dialog over everything.',
  use: 'One at a time. The app finds what the words name (pages at once, the rest when its answer comes) and decides where it lives; grow() plays it out of the control that opened it and shrink() back into it.',
  avoid: 'A dialog with a backdrop for it. Finding things in the component: it is given what it shows. Fetching per keystroke without the app’s own debounce.',
  variants: ['in a menu (desktop-nav, mobile-nav)', 'in the page'],
  states: ['is-active: the row Enter opens (aria-activedescendant)', 'nothing found, or a note while searching', 'a row that keeps a control: Ctrl+Enter presses it'],
  a11y: 'A combobox over a listbox: the arrows move aria-activedescendant through the rows, Enter opens, Esc gives up and the app returns the focus to what had it when search opened: the control pressed, or the place a shortcut was pressed in. Rows say aria-selected. Still with reduced motion.',
  props: {
    SearchPanel: {
      value: 'The words typed',
      onChange: '(words) => …',
      groups: '[{ title, rows: [{ label, sub, thumb, href, keep }] }], as often as there is something new',
      note: 'What to say while there is nothing: searching, or what was not found',
      onPick: '(row, event) => …: a row was opened',
      onEscape: 'Esc, or the close button',
      placeholder: 'In the empty field',
      label: 'Names the field',
      keys: 'What the keys do, at the foot; on unless told',
      autoFocus: 'Takes the focus as it opens',
      ref: 'The panel, for grow() and shrink(); inputRef is its field',
    },
    'grow({ from, host, panel, show, fresh, ghost })': { '→ void': 'Draws the search (show sets the state) and plays it out of `from`, or out of the host as it was' },
    'shrink({ to, host, panel, show, hide, gone, ghost })': { '→ Promise': 'Plays it back; when the promise is kept, take the panel away' },
  },
  playground: {
    controls: [{ key: 'hints', label: 'Keys at the foot', on: true }],
    render: ({ hints }) => <Demo hints={hints} />,
  },
};
