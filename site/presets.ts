import presets from '@/create/presets.json';
import type { Axis, Presets } from '@/create/preset';
import { at } from './addresses';

export const PRESETS = presets as unknown as Presets;

/** A preset's faces name their files as `fonts/` beside the stylesheet; on these pages and in their frames that is FinUI's
 *  own folder. */
export const located = (css: string): string => css.replaceAll('url("fonts/', `url("${at('fonts/')}`);

export interface AxisGroup { name: string; members: { axis: Axis; at: number }[] }

/** The axes under the headings they are grouped by, each heading once, in the order they first come in. `at` is an axis'
 *  own place, the one its digit has in a code: that order only ever grows at its end, so it is never the order on screen. */
export function underHeadings(axes: readonly Axis[]): AxisGroup[] {
  const groups = new Map<string, AxisGroup>();
  axes.forEach((axis, at) => {
    const group = groups.get(axis.group) ?? { name: axis.group, members: [] };
    group.members.push({ axis, at });
    groups.set(axis.group, group);
  });
  return [...groups.values()];
}
