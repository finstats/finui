import { Avatar } from '@/components/ui/avatar';
import { RankList } from '@/components/ui/rank-list';
import type { Meta } from './meta';

const FILMS = [
  { name: 'Big Buck Bunny', sub: '2008 · 4 users', value: '12h 4m', note: '31 plays' },
  { name: 'Sintel', sub: '2010 · 3 users', value: '6h 50m', note: '18 plays' },
  { name: 'Tears of Steel', sub: '2012 · 1 user', value: '1h 2m', note: '1 play' },
];

export const meta: Meta = {
  name: 'rank-list',
  purpose: 'Lists the most of something in order, with the figure each was ranked by.',
  use: 'Most watched titles, people, libraries: ten or so rows, each a link to its own page.',
  avoid: 'A list that is not ranked (use a plain list). More than about fifteen rows (a table sorts).',
  variants: ['with posters', 'with avatars', 'without pictures'],
  states: [],
  a11y: 'An ordered list: the order is the ranking. The name is the link.',
  props: { RankList: { rows: '{ name, value, note?, sub?, thumb?, href? }[], the most first' } },
  playground: {
    controls: [
      { key: 'thumb', label: 'Pictures', on: true },
      { key: 'sub', label: 'A line under the name', on: true },
      { key: 'note', label: 'A note under the value', on: true },
    ],
    render: (shown) => (
      <RankList
        rows={FILMS.map(({ name, sub, value, note }) => ({
          href: '#',
          name,
          value,
          sub: shown.sub && sub,
          note: shown.note && note,
          thumb: shown.thumb && <Avatar name={name} size={36} />,
        }))}
      />
    ),
  },
};
