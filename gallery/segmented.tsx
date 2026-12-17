import { Segmented } from '@/components/ui/segmented';
import type { Meta } from './meta';

const SORTS = [
  { value: 'name', label: 'Name' },
  { value: 'year', label: 'Year' },
  { value: 'added', label: 'Added' },
  { value: 'size', label: 'Size' },
];

export const meta: Meta = {
  name: 'segmented',
  purpose: 'Picks one of a few choices that exclude each other, with all of them in view.',
  use: "Two to six short choices: a measure (Watch time · Plays), a range, a sort, a view. size='sm' beside a card title.",
  avoid: 'Choices that can be on together (chips that toggle). More than six, or long labels (a select or a combobox). Navigation between pages (links).',
  variants: ['default', 'small'],
  states: ['checked', 'hover', 'focus-visible'],
  a11y: 'role="radiogroup" with role="radio" buttons and aria-checked; only the checked one is in the tab order; arrow keys move and choose.',
  props: {
    Segmented: {
      options: '[{ value, label, title, icon, opens }]. One with opens is pressed to open something to choose in, instead of being chosen; an arrow only stops at it',
      value: 'The value chosen',
      onChange: '(value) => …, when another is chosen',
      defaultValue: 'The one chosen to begin with, for a control that holds its own state',
      label: 'Names the group',
      size: "'sm' | 'md'",
    },
  },
  playground: {
    controls: [
      { key: 'choices', label: 'Choices', choices: [[2, 'Two'], [4, 'Four']] },
      { key: 'small', label: 'Small' },
    ],
    render: ({ choices, small }) => (
      <Segmented label="Sort by" options={SORTS.slice(0, choices)} defaultValue="name" size={small ? 'sm' : 'md'} />
    ),
  },
};
