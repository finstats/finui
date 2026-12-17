import { Shelf } from '@/components/ui/shelf';
import { initials } from '@/lib/format';
import type { Meta } from './meta';

const FILMS = ['Big Buck Bunny', 'Sintel', 'Tears of Steel', 'Cosmos Laundromat', 'Elephants Dream', 'Spring', 'Agent 327', 'Caminandes'];

export const meta: Meta = {
  name: 'shelf',
  purpose: 'Lays out a row of cards that goes on past the edge, moved by hand or a page at a time by its arrows and keys.',
  use: 'Recently added, coming up, a person’s films: many of one kind, browsed rather than read. Each child is a card (a MediaCard, a Poster). useShelf, with ShelfRow and ShelfArrows, when the arrows stand somewhere else, such as a card’s actions.',
  avoid: 'Everything there is (a grid with a way to page or filter). Scroll snapping: a short wheel notch springs back and the row barely moves.',
  variants: ['with arrows', 'without', 'the arrows placed by the page (useShelf)'],
  states: ['at the start (back unavailable)', 'at the end (on unavailable)'],
  a11y: 'A section named by its label; the row is focusable and named too: the arrow keys move it a card, Home and End to its ends; the buttons say aria-disabled at an end.',
  props: {
    Shelf: { label: 'Its name, written above the row', arrows: 'The two buttons beside the name', children: 'The cards' },
    useShelf: { label: 'The row’s name; gives { atStart, atEnd, fits, glide } and what the two parts below need' },
    ShelfRow: { shelf: 'What useShelf gave', children: 'The cards' },
    ShelfArrows: { shelf: 'What useShelf gave' },
  },
  playground: {
    controls: [
      { key: 'arrows', label: 'Arrows', on: true },
      { key: 'many', label: 'Many cards', on: true },
    ],
    render: ({ arrows, many }) => (
      <div className="fui-shelf__demo">
        <Shelf label="Recently added" arrows={arrows}>
          {(many ? FILMS : FILMS.slice(0, 3)).map((name, i) => (
            <a key={name} className="fui-shelf__demo-card" href="#">
              <span className="fui-shelf__demo-art">{initials(name)}</span>
              <span>{name}</span>
              <span className="muted">{2006 + i}</span>
            </a>
          ))}
        </Shelf>
      </div>
    ),
  },
};
