import { MediaCard, MediaGrid } from '@/components/ui/media-card';
import type { Meta } from './meta';

const FILMS = ['Big Buck Bunny', 'Sintel', 'Tears of Steel', 'Cosmos Laundromat', 'Elephants Dream', 'Spring', 'Caminandes', 'Agent 327'];

export const meta: Meta = {
  name: 'media-card',
  purpose: 'Shows a title as its poster, its name and a line under it, the whole card leading to it.',
  use: 'A grid of titles: what was added, everything in a library.',
  avoid: 'A row of titles that scrolls sideways (shelf). A card with buttons inside it: the card is one link.',
  variants: ['in a grid'],
  states: ['hover and focus outline the poster'],
  a11y: 'One link per card, named by the title; the poster is decoration.',
  props: {
    MediaCard: {
      href: 'Where it leads; without one the card is no link',
      poster: 'A <Poster size="grid">',
      name: 'The title',
      sub: 'A line under it',
      '...props': 'Everything an <a> takes',
    },
    MediaGrid: { children: 'The cards; each is an item of the list' },
  },
  playground: {
    controls: [
      { key: 'count', label: 'Cards', choices: [[4, 'Four'], [8, 'Eight']] },
      { key: 'sub', label: 'A line under the name', on: true },
    ],
    render: ({ count, sub }) => (
      <MediaGrid>
        {FILMS.slice(0, count).map((name, i) => (
          <MediaCard
            key={name}
            href="#"
            poster={<span className="fui-media-card__demo-poster" aria-hidden="true" />}
            name={name}
            sub={sub && 2008 + i * 2}
          />
        ))}
      </MediaGrid>
    ),
  },
};
