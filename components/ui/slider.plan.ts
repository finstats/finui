// FinUI: slider, the rules that are not drawing: where a value lands, where a pointer puts it, what the keys do, and
// which of two thumbs a press moves. Pure; tested in FinUI's repository.

export interface Range { min: number; max: number }
export interface Scale extends Range { step: number }

const clamp = (value: number, { min, max }: Range) => Math.min(max, Math.max(min, value));

/** The value nearest `value` on the steps from `min`, inside `min`…`max`. */
export function snap(value: number, { min, max, step }: Scale): number {
  const size = step > 0 ? step : 1;
  // A hair over the half rounds up: 0.35 / 0.1 is 3.4999999999999996 in floating point.
  const steps = Math.round((clamp(value, { min, max }) - min) / size + 1e-9);
  // Without the float dust of adding tenths: 0.30000000000000004 is 0.3.
  const decimals = String(size).split('.')[1]?.length ?? 0;
  return Number(clamp(min + steps * size, { min, max }).toFixed(Math.min(10, decimals)));
}

/** Where a value is along the track, 0 to 1. */
export const fraction = (value: number, { min, max }: Range): number =>
  (max > min ? (clamp(value, { min, max }) - min) / (max - min) : 0);

/** The value under a pointer at `x` on a track at `rect`. */
export const fromPointer = (x: number, rect: { left: number; width: number }, scale: Scale): number =>
  snap(scale.min + ((x - rect.left) / Math.max(1, rect.width)) * (scale.max - scale.min), scale);

/** What a key makes of `value`: a step, a page (a tenth of the track, at least a step) or an end; null for a key that is
 *  not the slider's. */
export function keyed(value: number, key: string, scale: Scale): number | null {
  const page = Math.max(scale.step, (scale.max - scale.min) / 10);
  switch (key) {
    case 'ArrowRight': case 'ArrowUp': return snap(value + scale.step, scale);
    case 'ArrowLeft': case 'ArrowDown': return snap(value - scale.step, scale);
    case 'PageUp': return snap(value + page, scale);
    case 'PageDown': return snap(value - page, scale);
    case 'Home': return snap(scale.min, scale);
    case 'End': return snap(scale.max, scale);
    default: return null;
  }
}

/** Of two thumbs, the one a press at `value` moves: the nearer, and when they meet, the one that can go that way. */
export function nearest([low, high]: [number, number], value: number): 0 | 1 {
  if (low === high) return value > high ? 1 : 0;
  return Math.abs(value - low) <= Math.abs(value - high) ? 0 : 1;
}
