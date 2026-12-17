import { AvatarGroup } from '@/components/ui/avatar-group';
import type { Meta } from './meta';

const PEOPLE = ['alice', 'bob', 'carol', 'dave', 'erin', 'frank', 'grace'].map((name) => ({ name }));

export const meta: Meta = {
  name: 'avatar-group',
  purpose: 'Shows several people as a row of overlapping faces, as many as fit and how many more.',
  use: 'Who watched together, who follows a show, who is in a room. max sets the places; the last says +N when there are more.',
  avoid: 'A list to read names in (rank-list, a table). One person (avatar).',
  variants: ['a few', 'more than fit', 'small, large'],
  states: [],
  a11y: 'One image named by the people it shows (“alice, bob and 5 more”); the faces themselves are hidden from screen readers.',
  props: {
    AvatarGroup: {
      people: '{ name, src? }[]',
      max: 'How many places there are',
      size: 'The width and height of a face, in px',
    },
  },
  playground: {
    controls: [
      { key: 'many', label: 'More than fit', on: true },
      { key: 'large', label: 'Large' },
    ],
    render: ({ many, large }) => (
      <span className="fui-avatar-group__demo">
        <AvatarGroup people={many ? PEOPLE : PEOPLE.slice(0, 3)} size={large ? 40 : 28} />
        <span>{many ? 'watched together on Friday' : 'watch this'}</span>
      </span>
    ),
  },
};
