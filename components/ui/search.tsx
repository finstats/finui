import {
  Fragment, useId, useLayoutEffect, useRef, useState,
  type KeyboardEvent, type MouseEvent, type ReactNode, type Ref, type RefObject,
} from 'react';
import { flushSync } from 'react-dom';
import { say } from '../../lib/i18n';
import { stillMotion } from '../../lib/use-overlay';
import { useControlled } from '../../lib/use-controlled';
import { Icon } from './icon';
import { cut, flat, step, type Box } from './search.plan';

export interface SearchRow {
  label: string;
  /** A quieter line under the label. */
  sub?: string;
  /** What stands before it: a poster, an avatar, an icon in `fui-search__icon`. */
  thumb?: ReactNode;
  /** Where it leads, for the app's onPick; it also tells the rows of a group apart. */
  href?: string;
  /** A button the row keeps at its end (add to a list). Pressing it does not open the row; Ctrl+Enter presses it. */
  keep?: ReactNode;
}

export interface SearchGroup<Row extends SearchRow = SearchRow> {
  title: string;
  rows?: Row[];
}

export interface SearchPanelProps<Row extends SearchRow = SearchRow> {
  /** What is typed. Without it the panel keeps the words itself and tells them through onChange. */
  value?: string;
  onChange?: (words: string) => void;
  /** What was found for the words so far. A group with no rows is not shown. */
  groups: SearchGroup<Row>[];
  /** What to say while there is nothing: searching, or what was not found. */
  note?: ReactNode;
  onPick: (row: Row, event: MouseEvent | KeyboardEvent) => void;
  /** Esc, or the bar's close button. */
  onEscape?: () => void;
  placeholder?: string;
  label?: string;
  /** What the keys do, at the foot. */
  keys?: boolean;
  /** Takes the focus as it opens. */
  autoFocus?: boolean;
  ref?: Ref<HTMLDivElement>;
  inputRef?: RefObject<HTMLInputElement | null>;
}

/**
 * Search that lives in whatever opened it (a menu, or the page), never in a dialog over everything. The app finds what the
 * words name and gives it as groups of rows; the arrows move through them, Enter opens one, Esc gives up.
 */
export function SearchPanel<Row extends SearchRow>({
  value, onChange, groups, note, onPick, onEscape, keys = true, autoFocus = false, ref, inputRef,
  placeholder = say('search.search', 'Search'), label = say('search.search', 'Search'),
}: SearchPanelProps<Row>) {
  const id = `fui-search-${useId()}`;
  const ownInput = useRef<HTMLInputElement>(null);
  const input = inputRef ?? ownInput;
  const active = useRef<HTMLLIElement>(null);
  const [words, setWords] = useControlled(value, '', onChange);
  const [focused, setFocused] = useState(false);
  const [at, setAt] = useState(0);

  // Other words are another search: its first row is the one Enter opens.
  const [searched, setSearched] = useState(words);
  if (searched !== words) {
    setSearched(words);
    setAt(0);
  }

  const rows = flat(groups);
  const current = Math.min(at, Math.max(0, rows.length - 1));

  useLayoutEffect(() => {
    if (autoFocus) input.current?.focus({ preventScroll: true });
  }, []);

  function moveTo(next: number) {
    flushSync(() => setAt(next));
    active.current?.scrollIntoView({ block: 'nearest' });
  }

  function onKeyDown(event: KeyboardEvent) {
    const { key } = event;
    if (!['ArrowDown', 'ArrowUp', 'Enter', 'Escape'].includes(key)) return;
    event.preventDefault();

    const row = rows[current];
    if (key === 'Escape') {
      event.stopPropagation();
      onEscape?.();
    } else if (!row) return;
    else if (key !== 'Enter') moveTo(step(current, key === 'ArrowDown' ? 1 : -1, rows.length));
    else if (!event.ctrlKey && !event.metaKey) onPick(row, event);
    else if (row.keep) active.current?.querySelector<HTMLButtonElement>('button:not([hidden])')?.click();
  }

  let place = 0;
  return (
    <div className="fui-search" ref={ref}>
      <div className="fui-search__bar">
        <Icon name="search" size={16} />
        <input
          ref={input}
          className="fui-search__input"
          type="search"
          placeholder={placeholder}
          autoComplete="off"
          spellCheck="false"
          enterKeyHint="go"
          role="combobox"
          aria-expanded="true"
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-label={label}
          // Named to assistive technology while the field has the focus, which is the only time it is read.
          aria-activedescendant={focused && rows.length ? `${id}-${current}` : undefined}
          value={words}
          onChange={(event) => setWords(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={onKeyDown}
        />
        <kbd className="fui-search__esc" aria-hidden="true">Esc</kbd>
        <button type="button" className="fui-search__close" aria-label={say('search.close', 'Close search')} onClick={() => onEscape?.()}>
          <Icon name="x" size={15} />
        </button>
      </div>
      <ul className="fui-search__list" id={`${id}-list`} role="listbox" aria-label={say('search.results', 'Results')}>
        {!rows.length && (
          <li className="fui-search__none" role="presentation">{note || say('search.nothing_found', 'Nothing found')}</li>
        )}
        {groups.filter((group) => group.rows?.length).map((group) => (
          <Fragment key={group.title}>
            <li className="fui-search__group" role="presentation">{group.title}</li>
            {group.rows!.map((row, i) => {
              const k = place++;
              return (
                <Result
                  key={row.href ?? i}
                  ref={k === current ? active : undefined}
                  id={`${id}-${k}`}
                  row={row}
                  active={k === current}
                  onPoint={() => k !== current && setAt(k)}
                  onPick={(event) => onPick(row, event)}
                />
              );
            })}
          </Fragment>
        ))}
      </ul>
      {keys && <Keys keep={!!rows[current]?.keep} />}
    </div>
  );
}

interface ResultProps {
  id: string;
  row: SearchRow;
  active: boolean;
  onPoint: () => void;
  onPick: (event: MouseEvent) => void;
  ref?: Ref<HTMLLIElement>;
}

function Result({ id, row, active, onPoint, onPick, ref }: ResultProps) {
  // The control a row keeps is its own: pressing it does not open the row.
  const onKept = (event: MouseEvent) => !!row.keep && !!(event.target as Element).closest('button');

  return (
    <li
      ref={ref}
      className={active ? 'fui-search__row is-active' : 'fui-search__row'}
      role="option"
      id={id}
      aria-selected={active}
      onPointerMove={onPoint}
      onClick={(event) => !onKept(event) && onPick(event)}
    >
      {row.thumb}
      <span className="fui-search__text">
        <span className="fui-search__label">{row.label}</span>
        {row.sub && <span className="fui-search__sub">{row.sub}</span>}
      </span>
      {row.keep}
    </li>
  );
}

const onMac = () => /Mac|iPhone|iPad/.test(navigator.platform || '');

/** What the keys do; `keep`: the row they are on has a control of its own. */
function Keys({ keep }: { keep: boolean }) {
  return (
    <div className="fui-search__foot" aria-hidden="true">
      <span><kbd>↑</kbd><kbd>↓</kbd> {say('search.keys_move', 'to move')}</span>
      <span><kbd>↵</kbd> {say('search.keys_open', 'to open')}</span>
      <span hidden={!keep}>
        <kbd>{onMac() ? '⌘' : 'Ctrl'}</kbd><kbd>↵</kbd> {say('search.keys_watchlist', 'to add to your watchlist')}
      </span>
      <span><kbd>Esc</kbd> {say('search.keys_close', 'to close')}</span>
    </div>
  );
}

// ---------------------------------------------------------------- the motion
// One shape, never a reflow: the search is laid out at its end size from the first frame, and only its outline moves: a
// clip from exactly the shape it grows out of (the menu as it was, or the control that opened it, with its corners) to its
// own. What it grew out of is a snapshot laid over it (`ghost`), fading as it opens and back as it closes, so the menu and
// the search trade places without a cut. The curve is a sheet's: quick off the mark, long and soft into place.

const SHEET = 'cubic-bezier(.32, .72, 0, 1)';

const boxOf = (el: Element): Box => {
  const { left, top, width, height } = el.getBoundingClientRect();
  return { x: left, y: top, w: width, h: height };
};
const isShown = (el: Element | null | undefined): el is Element => !!el?.isConnected && el.getClientRects().length > 0;

/** The corner of a box, as a number of px, however its radius is written (a pill's 999px is half its height). */
const cornerOf = (el: Element, { w, h }: Box) => Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, Math.min(w, h) / 2);

/** The shape at rest: a little past the box, so its shadow is never cut off (where the browser takes a negative inset). */
const wholeShape = (radius: number) => {
  const past = CSS.supports('clip-path', 'inset(-1px)') ? 64 : 0;
  return `inset(${-past}px round ${radius + past}px)`;
};

/** An animation's end, or its length and a little more: a browser that stops drawing (a hidden tab) holds animations still,
 *  and what waits on them (a snapshot to remove, a search to take away) must not wait for ever. */
const ended = (animation: Animation, ms: number) =>
  Promise.race([animation.finished.catch(() => {}), new Promise((done) => setTimeout(done, ms + 80))]);

/** While the shape moves, the host's own CSS transitions (a rail's width) would move it a second way: off for the length.
 *  Holds nest: a close begun while the open still runs must not keep the open's "none" as the value to put back, or the
 *  host loses its own transitions for good (a rail that opens shut without moving). The last to let go puts it back. */
const holds = new WeakMap<HTMLElement, { count: number; was: string }>();
function hold(host: HTMLElement): () => void {
  const held = holds.get(host) ?? { count: 0, was: host.style.transition };
  holds.set(host, held);
  held.count += 1;
  host.style.transition = 'none';

  let done = false;
  return () => {
    if (done) return;
    done = true;
    held.count -= 1;
    if (held.count > 0) return;
    host.style.transition = held.was;
    holds.delete(host);
  };
}

/** The bar's own children, and everything of the search but its bar: the results and the keys under them. */
const partsOf = (panel: HTMLElement) => {
  const [bar, ...rest] = panel.children;
  return { bar: bar!, inBar: [...bar!.children], rest };
};

interface Motion {
  /** The shape that moves: the menu the search lives in, or the panel itself. */
  host: RefObject<HTMLElement | null>;
  /** The <SearchPanel>'s element. */
  panel: RefObject<HTMLElement | null>;
  /** Lays a snapshot of what the search grows out of over it, and answers it. */
  ghost?: (() => HTMLElement) | null;
}

export interface GrowOptions extends Motion {
  /** The control that opened it. */
  from?: Element | null;
  /** Sets the state that draws the search; it is drawn at once. */
  show: () => void;
  /** The host was not there before: the search grows out of `from`, not out of the host as it was. */
  fresh?: boolean;
}

/** Draws the search (`show`) and grows it into place. Call it from an event, not from an effect: it renders at once. */
export function grow({ from, host, panel, show, fresh = false, ghost }: GrowOptions): void {
  const start = fresh ? from : host.current;
  if (stillMotion() || !isShown(start)) return flushSync(show);

  const before = boxOf(start);
  const startCorner = cornerOf(start, before);
  const snapshot = ghost?.();
  const releaseOld = host.current && hold(host.current);
  flushSync(show);
  const shape = host.current;
  if (!shape || !panel.current) return releaseOld?.();
  const release = releaseOld ?? hold(shape);

  const after = boxOf(shape);
  const opening = shape.animate(
    [{ clipPath: cut(before, after, startCorner) }, { clipPath: wholeShape(cornerOf(shape, after)) }],
    { duration: 440, easing: SHEET },
  );
  ended(opening, 440).then(release);
  if (snapshot) {
    const fading = snapshot.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: 'ease-out', fill: 'forwards' });
    ended(fading, 200).then(() => snapshot.remove());
  }

  const { inBar, rest } = partsOf(panel.current);
  for (const el of inBar) {
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, delay: 90, easing: 'ease-out', fill: 'backwards' });
  }
  for (const el of rest) {
    el.animate(
      [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }],
      { duration: 300, delay: 120, easing: SHEET, fill: 'backwards' },
    );
  }
}

export interface ShrinkOptions extends Motion {
  /** The control it goes back into, when `gone`. */
  to?: Element | null;
  /** Sets the state that lays the search out, and the one that brings back what was there. The panel stays drawn in both. */
  show: () => void;
  hide: () => void;
  /** The host goes with the search: it closes into `to`, not into the host as it was. */
  gone?: boolean;
}

/** Closes the search back into what it grew out of, then hides it. When the promise is kept, the panel can be taken away. */
export async function shrink({ to, host, panel, show, hide, gone = false, ghost }: ShrinkOptions): Promise<void> {
  const shape = host.current;
  if (stillMotion() || !isShown(shape) || !panel.current) return flushSync(hide);

  const open = boxOf(shape);
  const openCorner = cornerOf(shape, open);
  // Held before it is measured, as grow() holds it: a host with a transition of its own (a rail's width) would otherwise be
  // measured at the start of that transition (as wide as the search), and the shape would shrink into itself, staying
  // whole until it vanished.
  const release = hold(shape);
  flushSync(hide);
  const end = gone ? to : shape;
  if (!isShown(end)) return release();

  const closed = boxOf(end);
  const closedCorner = cornerOf(end, closed);
  const snapshot = ghost?.();
  flushSync(show);

  const { bar, inBar, rest } = partsOf(panel.current);
  for (const el of rest) el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: 'ease-in', fill: 'forwards' });
  for (const el of inBar) el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110, easing: 'ease-in', fill: 'forwards' });
  snapshot?.animate(
    [{ opacity: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 1 }],
    { duration: 340, easing: 'ease-out', fill: 'both' },
  );
  const closing = shape.animate(
    [{ clipPath: wholeShape(openCorner) }, { clipPath: cut(closed, open, closedCorner) }],
    { duration: 340, easing: SHEET, fill: 'forwards' },
  );

  await ended(closing, 340);
  flushSync(hide);
  snapshot?.remove();
  for (const el of [shape, bar, ...inBar, ...rest]) el.getAnimations().forEach((animation) => animation.cancel());
  release();
}
