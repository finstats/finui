import { faces } from '@/create/preset';
import { located, PRESETS } from '../presets';

const { axes } = PRESETS;
/** Every option of every font axis, chosen alone. */
const FONTS = axes.flatMap((axis, at) => (axis.kind === 'font' ? axis.options.map((_, option) => axes.map((_, i) => (i === at ? option : 0))) : []));
const CSS = located(FONTS.map((choice) => faces(PRESETS, choice)).join(''));

/** Every font a preset can choose, declared on this page so a picker can show each in itself; a browser fetches a face
 *  only when something on the page uses it. */
export const FontFaces = () => <style>{CSS}</style>;
