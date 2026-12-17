// FinUI: the bottom sheet's rules, apart from any page: when one let go goes away, and where its body starts. Pure, so a
// test reads them without a page.

/** Where a finger was, and when. */
export interface Move {
  y: number;
  t: number;
}

/** How fast a finger was going when it let go at `now`, in px/ms, down positive: over its last tenth of a second, so one
 *  held still first lets go at no speed. */
export function speed(moves: Move[], now: number): number {
  const late = moves.filter((move) => now - move.t <= 100);
  const first = late[0], last = late[late.length - 1];
  return first && last && last.t > first.t ? (last.y - first.y) / (last.t - first.t) : 0;
}

/** A sheet `height` px high, let go `dy` px below its place at `v` px/ms: 'away' when it was flicked down or less than half
 *  of it is left, 'stay' otherwise. Thrown back up, it stays. */
export function letGo(dy: number, height: number, v: number): 'away' | 'stay' {
  if (v < -0.3) return 'stay';
  return dy > height / 2 || (dy > 24 && v > 0.5) ? 'away' : 'stay';
}

/** How far a body `view` px high is scrolled to have a row in its middle: `top` px from the start of what it holds,
 *  `height` px high. One taller than the body is shown from its top. */
export const startAt = ({ top, height }: { top: number; height: number }, view: number): number =>
  Math.max(0, top - Math.max(0, (view - height) / 2));
