// FinUI: context-menu, the rules that are not drawing. Where the menu opens beside the point that was pressed (and so
// the point it grows out of), moving through it with the keys, finding an item by typing, and when a touch is a
// long-press. Pure, so a test reads them without a page.

/** How long a touch must be held still to ask for the menu, and how far a finger may drift and still be still. */
export const LONG_PRESS_MS = 500;
export const SLOP_PX = 10;

export interface Point {
  x: number;
  y: number;
}

interface Size {
  w: number;
  h: number;
}

/** Where a menu of `size` opens for a press at `at` in a window of `view`: below and to the right of the point, else
 *  on the side that has room, else held `gap` inside the window. `origin` is the point within the menu that it grows
 *  out of: the pressed point, or the nearest place to it the menu covers. */
export function place(at: Point, size: Size, view: Size, gap = 8): { left: number; top: number; origin: string } {
  const axis = (point: number, length: number, room: number) => {
    if (point + length <= room - gap) return point;
    if (point - length >= gap) return point - length;
    return Math.max(gap, Math.min(point, room - length - gap));
  };
  const left = axis(at.x, size.w, view.w), top = axis(at.y, size.h, view.h);
  const x = Math.max(0, Math.min(size.w, at.x - left)), y = Math.max(0, Math.min(size.h, at.y - top));
  return { left, top, origin: `${x}px ${y}px` };
}

/** As much of an item as the keys need to know. */
export interface Choice {
  label?: string;
  separator?: boolean;
  disabled?: boolean;
}

const choosable = (item: Choice | undefined) => !!item && !item.separator && !item.disabled;

/** The next item the arrows land on from `from` (−1: none yet) going `dir` (1 down, −1 up): separators and what
 *  cannot be chosen are stepped over, and it wraps. −1 when there is nothing to choose. */
export function step(items: Choice[], from: number, dir: 1 | -1): number {
  const count = items.length;
  if (!items.some(choosable)) return -1;
  const first = dir > 0 ? -1 : count;
  let i = from < 0 ? first : from;
  for (let k = 0; k < count; k++) {
    i = (i + dir + count) % count;
    if (choosable(items[i])) return i;
  }
  return -1;
}

/** Home and End: the first or the last item that can be chosen. */
export const edge = (items: Choice[], which: 'first' | 'last'): number => step(items, -1, which === 'last' ? -1 : 1);

const fold = (text: string | undefined) => (text ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** The next item after `from` whose label starts with what was typed (letters typed quickly are one word), wrapping
 *  round to `from` itself last; −1 when none can be chosen. Case and accents do not matter. */
export function typeahead(items: Choice[], from: number, text: string): number {
  const want = fold(text), count = items.length;
  if (!want) return -1;
  for (let k = 1; k <= count; k++) {
    const i = (Math.max(from, -1) + k + count) % count;
    if (choosable(items[i]) && fold(items[i]!.label).startsWith(want)) return i;
  }
  return -1;
}

/** Is a touch held this long, this far from where it began, a long-press? */
export const held = ({ ms, dx, dy }: { ms: number; dx: number; dy: number }): boolean =>
  ms >= LONG_PRESS_MS && Math.hypot(dx, dy) <= SLOP_PX;
