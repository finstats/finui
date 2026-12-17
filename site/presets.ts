import presets from '@/create/presets.json';
import type { Presets } from '@/create/preset';
import { at } from './addresses';

export const PRESETS = presets as unknown as Presets;

/** A preset's faces name their files as `fonts/` beside the stylesheet; on these pages and in their frames that is FinUI's
 *  own folder. */
export const located = (css: string): string => css.replaceAll('url("fonts/', `url("${at('fonts/')}`);
