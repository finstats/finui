// FinUI: the search's rules, apart from any page: the shape it grows out of (the control or the menu that opened it)
// and moving through the results. Pure, so a test reads it.

export interface Box { x: number; y: number; w: number; h: number }

const px = (n: number) => `${+n.toFixed(2)}px`;
const within = (n: number, max: number) => Math.max(0, Math.min(max, n));

/** The place `whole` clipped down to `part` (the control or the menu it grows out of) as far as `part` lies inside it, with
 *  the corners `radius` that shape has: the first frame of a search opening, the last of one closing. */
export function cut(part: Box, whole: Box, radius = 24): string {
  const top = within(part.y - whole.y, whole.h);
  const right = within(whole.x + whole.w - part.x - part.w, whole.w);
  const bottom = within(whole.y + whole.h - part.y - part.h, whole.h);
  const left = within(part.x - whole.x, whole.w);
  return `inset(${[top, right, bottom, left].map(px).join(' ')} round ${px(radius)})`;
}

/** The result after `at` by `delta`, wrapping at both ends; -1 when there is nothing. */
export function step(at: number, delta: number, count: number): number {
  if (!count) return -1;
  const from = Math.min(Math.max(at, 0), count - 1);
  return (((from + delta) % count) + count) % count;
}

/** Every row of every group, in order. */
export const flat = <Row>(groups: { rows?: Row[] }[]): Row[] => groups.flatMap((group) => group.rows ?? []);
