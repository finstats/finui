import {
  Children,
  isValidElement,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import { Icon } from './icon';
import { ends, target, type Box } from './shelf.plan';

export interface ShelfProps extends Omit<HTMLAttributes<HTMLElement>, 'aria-label'> {
  /** Its name, written above the row. */
  label: string;
  /** The two buttons beside the name. */
  arrows?: boolean;
  /** The cards, one child each. */
  children?: ReactNode;
}

/** A named row of cards that goes on past the edge, moved by hand, by its arrows or by the keys. */
export function Shelf({ label, arrows = true, className, children, ...props }: ShelfProps) {
  const shelf = useShelf(label);
  return (
    <section {...props} className={cn('fui-shelf', className)} aria-label={label}>
      <div className="fui-shelf__head">
        <h3 className="fui-shelf__title">{label}</h3>
        {arrows && <ShelfArrows shelf={shelf} />}
      </div>
      <ShelfRow shelf={shelf}>{children}</ShelfRow>
    </section>
  );
}

export interface ShelfState {
  label: string;
  row: RefObject<HTMLUListElement | null>;
  atStart: boolean;
  atEnd: boolean;
  /** Every card is in view: there is nowhere to go, so the arrows may be left out. */
  fits: boolean;
  /** Glides a page of whole cards on (1) or back (-1). */
  glide: (direction: 1 | -1) => void;
  /** Reads again where the row stands. */
  measure: () => void;
}

/**
 * One shelf in two pieces, for a row whose arrows stand somewhere else, such as a card's actions:
 *
 *   const shelf = useShelf('Recently added');
 *   <Card title="Recently added" actions={!shelf.fits && <ShelfArrows shelf={shelf} />}>
 *     <ShelfRow shelf={shelf}>{cards}</ShelfRow>
 *   </Card>
 */
export function useShelf(label: string): ShelfState {
  const row = useRef<HTMLUListElement>(null);
  const [place, setPlace] = useState({ atStart: true, atEnd: true });

  const measure = () => {
    if (!row.current) return;
    const { start: atStart, end: atEnd } = ends(row.current.scrollLeft, boxOf(row.current));
    setPlace((was) => (was.atStart === atStart && was.atEnd === atEnd ? was : { atStart, atEnd }));
  };
  const glide = (direction: 1 | -1) => {
    if (row.current) scrollTo(row.current, target(row.current.scrollLeft, direction, boxOf(row.current)));
  };

  return { label, row, ...place, fits: place.atStart && place.atEnd, glide, measure };
}

/** The two buttons that glide a shelf a page of whole cards at a time. */
export function ShelfArrows({ shelf, className }: { shelf: ShelfState; className?: string }) {
  const label = shelf.label.toLowerCase();
  // At an end a button stays where it is and says it is unavailable, so the focus is not lost on the last press.
  return (
    <div className={cn('fui-shelf__arrows', className)}>
      <button
        type="button"
        className="fui-shelf__arrow"
        aria-label={say('shelf.back', `Back along ${label}`, { label })}
        aria-disabled={shelf.atStart}
        onClick={() => shelf.glide(-1)}
      >
        <Icon name="chevronLeft" size={15} />
      </button>
      <button
        type="button"
        className="fui-shelf__arrow"
        aria-label={say('shelf.on', `On along ${label}`, { label })}
        aria-disabled={shelf.atEnd}
        onClick={() => shelf.glide(1)}
      >
        <Icon name="chevronRight" size={15} />
      </button>
    </div>
  );
}

export interface ShelfRowProps extends Omit<HTMLAttributes<HTMLUListElement>, 'aria-label' | 'onScroll' | 'onKeyDown'> {
  shelf: ShelfState;
  /** The cards, one child each. */
  children?: ReactNode;
}

/** The row itself. No scroll snapping: with it a short wheel notch springs back and the row barely moves. */
export function ShelfRow({ shelf, className, children, ...props }: ShelfRowProps) {
  const { row, measure } = shelf;

  // Cards come and go and the window changes width, and either can bring an end into view.
  useEffect(measure);
  useLayoutEffect(() => {
    const watch = new ResizeObserver(measure);
    watch.observe(row.current!);
    return () => watch.disconnect();
  }, []);

  return (
    <ul
      {...props}
      ref={row}
      className={cn('fui-shelf__row', className)}
      tabIndex={0}
      aria-label={shelf.label}
      onScroll={measure}
      onKeyDown={moveByKey}
    >
      {Children.toArray(children).map((card, i) => (
        <li key={isValidElement(card) ? card.key : i} className="fui-shelf__item">{card}</li>
      ))}
    </ul>
  );
}

/** The arrow keys move a card, Home and End to the ends. */
function moveByKey(event: KeyboardEvent<HTMLUListElement>) {
  const row = event.currentTarget;
  const { card, scrollWidth } = boxOf(row);
  const to: Record<string, number> = {
    ArrowRight: row.scrollLeft + card,
    ArrowLeft: row.scrollLeft - card,
    Home: 0,
    End: scrollWidth,
  };
  if (!(event.key in to)) return;
  event.preventDefault();
  scrollTo(row, to[event.key]);
}

function scrollTo(row: HTMLElement, left: number) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  row.scrollTo({ left, behavior: still ? 'auto' : 'smooth' });
}

function boxOf(row: HTMLElement): Box {
  const [first, second] = row.children as HTMLCollectionOf<HTMLElement>;
  const card = first && second ? second.offsetLeft - first.offsetLeft : first?.offsetWidth ?? 200;
  return { width: row.clientWidth, scrollWidth: row.scrollWidth, card };
}
