// FinUI: chart, the arithmetic every chart shares: round steps on an axis, a value's place along it, stacks, the path
// of a line and of a ring's slice, how busy a heat cell is, where something happened, and numbers said compactly. Pure;
// tested in FinUI's repository.

import { locale, say } from '../../lib/i18n';

export type Point = readonly [x: number, y: number];
type Span = readonly [from: number, to: number];

/** Two decimals: as fine as a drawing needs. */
export const round2 = (n: number): number => Math.round(n * 100) / 100;

const withoutDust = (n: number) => Number(n.toPrecision(12));

/** Round ticks from 0 (or below) covering `min`…`max`, about `count` of them: steps of 1, 2, 2.5 or 5 times a power of ten,
 *  and only whole ones with `whole`. */
export function niceTicks(min: number, max: number, count = 4, { whole = false } = {}): number[] {
  if (!(max > min)) return [min, min + 1];
  const raw = (max - min) / Math.max(1, count);
  const power = 10 ** Math.floor(Math.log10(raw));
  // Whole things are counted in whole steps: 2.5 or 0.5 of a play would be printed rounded, and the axis would lie.
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw && (!whole || Number.isInteger(s))) ?? Math.ceil(raw);

  const ticks: number[] = [];
  for (let v = Math.floor(min / step) * step; v < max + step * 0.999; v += step) ticks.push(withoutDust(v));
  return ticks;
}

/** A scale from `domain` to `range`. */
export const linear = ([d0, d1]: Span, [r0, r1]: Span) => (v: number): number =>
  (d1 === d0 ? r0 : r0 + ((v - d0) / (d1 - d0)) * (r1 - r0));

/** How far apart the labels along an axis stand so that each has `room` px: 1 names every one, 3 every third. */
export const labelStep = (count: number, width: number, room: number): number =>
  Math.max(1, Math.ceil(count / Math.max(1, Math.floor(width / room))));

/** For series of values (series × index), where each part of each stack starts and ends. */
export function stack(series: readonly (readonly number[])[]): { from: number; to: number }[][] {
  const tops: number[] = Array(Math.max(0, ...series.map((values) => values.length))).fill(0);
  return series.map((values) => values.map((value, i) => {
    const from = tops[i]!;
    tops[i] = from + Math.max(0, value || 0);
    return { from, to: tops[i]! };
  }));
}

/** The path through `points`. */
export const linePath = (points: readonly Point[]): string =>
  points.map(([x, y], i) => `${i ? 'L' : 'M'}${round2(x)} ${round2(y)}`).join('');

/** A slice of a ring centred at cx, cy between radii `inner` and `outer`, from angle a0 to a1 (radians, 0 at the top). */
export function slice(cx: number, cy: number, outer: number, inner: number, a0: number, a1: number): string {
  const at = (r: number, a: number) => `${round2(cx + r * Math.sin(a))} ${round2(cy - r * Math.cos(a))}`;
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M${at(outer, a0)}A${outer} ${outer} 0 ${large} 1 ${at(outer, a1)}`
    + `L${at(inner, a1)}A${inner} ${inner} 0 ${large} 0 ${at(inner, a0)}Z`;
}

/** How busy a cell is, 0 (nothing) to `steps`: anything at all is at least the first step. */
export function level(v: number, max: number, steps = 6): number {
  if (!(v > 0) || !(max > 0)) return 0;
  return Math.max(1, Math.min(steps, Math.round((v / max) * steps)));
}

/** Where something happened (a value above 0), as runs of neighbouring indexes: [[first, last], …]. */
export function runs(values: readonly number[]): [first: number, last: number][] {
  const out: [number, number][] = [];
  values.forEach((v, i) => {
    if (!(v > 0)) return;
    const last = out[out.length - 1];
    if (last && last[1] === i - 1) last[1] = i;
    else out.push([i, i]);
  });
  return out;
}

const SCALES = [
  { size: 1e9, unit: 'B', key: 'chart.billions' },
  { size: 1e6, unit: 'M', key: 'chart.millions' },
  { size: 1e3, unit: 'K', key: 'chart.thousands' },
];

let whole = new Intl.NumberFormat(locale());
let tenth = whole;
let numbersFor = '';

/** 1,284 · 12.9K · 4.2M */
export function compact(n: number): string {
  if (numbersFor !== locale()) {
    numbersFor = locale();
    whole = new Intl.NumberFormat(numbersFor);
    tenth = new Intl.NumberFormat(numbersFor, { maximumFractionDigits: 1, useGrouping: false });
  }
  if (Math.abs(n) < 10000) return whole.format(Math.round(n));

  const { size, unit, key } = SCALES.find((scale) => Math.abs(n) >= scale.size)!;
  const v = n / size;
  const said = tenth.format(Math.abs(v) >= 100 ? Math.round(v) : Number(v.toFixed(1)));
  return say(key, `${said}${unit}`, { n: said });
}
