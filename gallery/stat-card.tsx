import { StatCard, StatCards } from '@/components/ui/stat-card';
import type { Meta } from './meta';

const FILMS = [
  { href: '#', name: 'Big Buck Bunny', value: '31' },
  { href: '#', name: 'Sintel', value: '18' },
  { href: '#', name: 'Tears of Steel', value: '9' },
  { href: '#', name: 'Cosmos Laundromat', value: '4' },
];
const SHOWS = [
  { href: '#', name: 'The Rookery', value: '6' },
  { href: '#', name: 'Low Orbit', value: '5' },
  { href: '#', name: 'Harbour Street', value: '3' },
];

export const meta: Meta = {
  name: 'stat-card',
  purpose: 'Shows one statistic as a card: what leads it in a picture, the measure, and the ranked rows beneath.',
  use: 'A home page of statistics: the most watched shows, the most active people, a library’s counts (ranked={false}).',
  avoid: 'More than about ten rows (a table sorts them). A single figure (stat-tile).',
  variants: ['ranked', 'a list of facts (ranked={false})', 'with a picture', 'with art behind it'],
  states: ['the first row is large, its value in the accent'],
  a11y: 'A section with its own heading; the ranking is an ordered list, the art decoration.',
  props: {
    StatCard: {
      title: 'The statistic',
      column: 'What the rows are ranked by: Plays, Users',
      rows: '{ name, value, sub?, href? }[]',
      ranked: 'false drops the numbers, for a list of facts',
      picture: 'What leads it, on the left: a poster, an avatar, a tile',
      art: 'The address of a picture drawn dimmed behind the card',
    },
    StatCards: { children: 'The cards, in a grid' },
  },
  playground: {
    controls: [
      { key: 'ranked', label: 'Ranked', on: true },
      { key: 'picture', label: 'A picture', on: true },
    ],
    render: ({ ranked, picture }) => {
      const poster = picture && <span className="fui-stat-card__demo-poster" aria-hidden="true" />;
      return (
        <StatCards>
          <StatCard title="Most watched films" column={ranked && 'Plays'} ranked={ranked} picture={poster} rows={FILMS} />
          <StatCard title="Most popular shows" column="Users" ranked={ranked} picture={poster} rows={SHOWS} />
        </StatCards>
      );
    },
  },
};
