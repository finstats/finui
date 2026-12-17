import { TagInput } from '@/components/ui/tag-input';
import type { Meta } from './meta';

export const meta: Meta = {
  name: 'tag-input',
  purpose: 'Takes a short list of words in one field, each a tag with its own way out.',
  use: 'Genres to filter by, addresses that count as home, words to look for. Enter or a comma makes a tag; a pasted list makes several; max stops it.',
  avoid: 'Choosing from a fixed list (combobox, several). Long text (a textarea).',
  variants: ['empty', 'with tags', 'at most a number of them'],
  states: ['typing', 'full (the field steps aside)'],
  a11y: 'One text input named by its label; each tag is a removable chip whose × says which tag it removes; the count is announced.',
  props: {
    TagInput: {
      label: 'Names the field',
      value: 'The tags',
      onChange: '(tags) => …',
      defaultValue: 'The tags to begin with, for an input that holds its own state',
      placeholder: 'In the empty field',
      max: 'The most tags, counted beside them',
    },
  },
  playground: {
    controls: [
      { key: 'some', label: 'Some already', on: true },
      { key: 'max', label: 'At most four' },
    ],
    render: ({ some, max }) => (
      <div className="fui-tag-input__demo">
        <TagInput
          key={String(some)}
          label="Genres"
          placeholder="Add a genre…"
          defaultValue={some ? ['Drama', 'Animation'] : []}
          max={max ? 4 : undefined}
        />
      </div>
    ),
  },
};
