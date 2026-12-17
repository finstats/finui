import { Combobox, MultiSelect } from '@/components/ui/combobox';
import type { Meta } from './meta';

const PEOPLE = [
  { value: 'u1', label: 'alice' },
  { value: 'u2', label: 'bob' },
  { value: 'u3', label: 'carol' },
  { value: 'u4', label: 'dave' },
];
const TYPES = [
  { value: 'Movie', label: 'Movies' },
  { value: 'Episode', label: 'Episodes' },
  { value: 'Audio', label: 'Music' },
];

export const meta: Meta = {
  name: 'combobox',
  purpose: 'Chooses one or several things from a list too long to show all at once.',
  use: 'Someone out of the household; anything with a search box’s worth of options. MultiSelect for a handful you tick (media types, trackers).',
  avoid: 'Two to six options that fit in a row (segmented). A free text field.',
  variants: ['single, searchable', 'several (multiple)', 'MultiSelect: ticked, no search'],
  states: ['closed', 'open', 'has a value', 'nothing found'],
  a11y: 'The button says aria-haspopup="listbox" and aria-expanded; the search is role="combobox" with aria-activedescendant; options are role="option" with aria-selected. Arrows, Enter, and Esc to close (which stops there and goes no further back).',
  props: {
    Combobox: {
      options: '[{ value, label }]; leave it out while the list is being fetched',
      value: 'The value chosen; several are joined with commas, as an address holds them; "" for all',
      onChange: '(value) => …',
      defaultValue: 'The value to begin with, for a combobox that holds its own state',
      label: 'What is chosen: "User"',
      allLabel: 'What it says while nothing is chosen, and the option that clears the rest',
      placeholder: 'What it says while its value has no name yet',
      multiple: 'Several can be ticked',
      searchable: 'A field narrows the list; on unless told',
      iconName: 'The icon before the words; null for none',
    },
    MultiSelect: { '...props': 'A Combobox’s: a handful, ticked, with no field' },
  },
  playground: {
    controls: [
      { key: 'kind', label: 'Picks', choices: [['one', 'Someone'], ['several', 'Several, ticked']] },
      { key: 'icon', label: 'With an icon' },
    ],
    render: ({ kind, icon }) => {
      if (kind === 'several') {
        return <MultiSelect label="Type" allLabel="All types" iconName={icon ? 'film' : null} options={TYPES} defaultValue="Movie" />;
      }
      return <Combobox label="User" options={PEOPLE} iconName={icon ? 'user' : null} />;
    },
  },
};
