// FinUI: an animated icon as a file of its own. The same icon <AnimatedIcon> draws in a page, written out as markup with
// its motion inside it: the rules of animated-icon.css that it needs, and nothing more, in a <style> of its own. Saved as
// a .svg it moves wherever an image does (an <img>, a CSS background, a README), with no FinUI beside it. Pure: it is
// given the stylesheet's text, so a build reads it from disk and a page fetches it.

import { iconShapes, iconSvg } from '../../lib/icons';
import { cssName, isAnimated, plan, styleOf, type Act } from './animated-icon.motions';

interface Block { prelude: string; body: string }

/** The top-level blocks of a stylesheet, comments gone; a body is without its outer braces. */
function blocks(css: string): Block[] {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const found: Block[] = [];
  let depth = 0, start = 0, open = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '{' && depth++ === 0) open = i;
    if (text[i] === '}' && --depth === 0) {
      found.push({ prelude: text.slice(start, open).trim(), body: text.slice(open + 1, i).trim() });
      start = i + 1;
    }
  }
  return found;
}

const SHARED = ['.fui-animated-icon', '.fui-animated-icon > *', '.fui-animated-icon > [data-act]', '@keyframes fui-animated-icon-draw'];

/** The rules an icon whose shapes do `acts` needs from animated-icon.css: the drawing, and each of its acts. */
function rulesFor(css: string, acts: Act[]): string[] {
  const own = acts.flatMap((act) => [`.fui-animated-icon > [data-act="${act}"]`, `@keyframes fui-animated-icon-${act}`]);
  const wanted = new Set([...SHARED, ...own]);
  return blocks(css).filter(({ prelude }) => wanted.has(prelude)).map(({ prelude, body }) => {
    if (!prelude.startsWith('@')) return `${prelude} { ${body.replace(/\s+/g, ' ')} }`;
    return `${prelude} {\n  ${body.split('\n').map((line) => line.trim()).join('\n  ')}\n}`;
  });
}

const REDUCED = '@media (prefers-reduced-motion: reduce) { .fui-animated-icon > * { animation: none; } }';

export interface AnimatedSvgOptions {
  size?: number;
  /** How long one cycle takes, a CSS time. */
  cycle?: string;
}

/**
 * Icon `name`, moving, as markup to save as name.svg; null for an icon there is not. `css` is the text of
 * animated-icon.css. It loops, is still with reduced motion, and draws in currentColor, as iconSvg does.
 */
export function animatedSvg(name: string, css: string, { size = 24, cycle = '3s' }: AnimatedSvgOptions = {}): string | null {
  const still = iconSvg(name, size);
  if (!still || !isAnimated(name)) return null;

  const shapes = iconShapes(name);
  const parts = plan(name, shapes.length);
  const moving = shapes.map(({ tag, attributes }, i) => {
    const part = parts[i]!;
    const drawn = Object.entries(attributes).map(([key, value]) => `${key}="${value}"`).join(' ');
    const act = part.act ? ` data-act="${part.act}"` : '';
    const style = Object.entries(styleOf(part, i)).map(([key, value]) => `${cssName(key)}: ${value}`).join('; ');
    return `<${tag} ${drawn} pathLength="1"${act} style="${style}"/>`;
  });

  const acts = [...new Set(parts.flatMap(({ act }) => act ?? []))];
  const rules = [...rulesFor(css, acts), REDUCED].join('\n');
  const opening = `${still.slice(0, still.indexOf('>'))} class="fui-animated-icon" style="--icon-cycle: ${cycle}">`;
  return `${opening}<style>\n${rules}\n</style>${moving.join('')}</svg>\n`;
}
