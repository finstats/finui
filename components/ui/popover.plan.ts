// FinUI: popover, the rules that are not drawing: where a box opens beside what it belongs to: on the side asked for,
// lined up with its start, its end or its middle, on the other side when there is no room, and held inside the window.
// Pure, so a test reads it without a page.

export type Side = 'bottom' | 'top' | 'right' | 'left';
export type Align = 'start' | 'center' | 'end';

export interface Size {
  w: number;
  h: number;
}

export interface Placement {
  side?: Side;
  align?: Align;
  /** Between the box and what it belongs to, in px. */
  gap?: number;
  /** Between the box and the window's edges, in px. */
  margin?: number;
}

const OPPOSITE = { bottom: 'top', top: 'bottom', right: 'left', left: 'right' } as const;

/** Where a box of `size` opens beside `anchor` in a window of `view`. */
export function beside(
  anchor: Pick<DOMRect, 'left' | 'top' | 'right' | 'bottom'>,
  size: Size,
  view: Size,
  { side = 'bottom', align = 'start', gap = 6, margin = 8 }: Placement = {},
): { left: number; top: number; side: Side } {
  const start = {
    bottom: anchor.bottom + gap,
    top: anchor.top - gap - size.h,
    right: anchor.right + gap,
    left: anchor.left - gap - size.w,
  };
  const fits = {
    bottom: start.bottom + size.h <= view.h - margin,
    top: start.top >= margin,
    right: start.right + size.w <= view.w - margin,
    left: start.left >= margin,
  };
  const at = fits[side] || !fits[OPPOSITE[side]] ? side : OPPOSITE[side];

  const across = (from: number, to: number, length: number, room: number) => {
    const lined = { start: from, center: from + (to - from - length) / 2, end: to - length }[align];
    return Math.round(Math.max(margin, Math.min(room - length - margin, lined)));
  };
  return at === 'bottom' || at === 'top'
    ? { left: across(anchor.left, anchor.right, size.w, view.w), top: start[at], side: at }
    : { left: start[at], top: across(anchor.top, anchor.bottom, size.h, view.h), side: at };
}
