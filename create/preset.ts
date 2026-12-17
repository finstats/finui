// FinUI presets: a choice per axis of presets.json, spelled as a short code, made into tokens. One module for the page
// (FinUI create), the site's builder and the files of p/, so they can never make different stylesheets of one code.
// A code is one base-36 digit per axis in the file's order, so options are only ever appended there: a code once
// handed out keeps its meaning. Pure: it is given the presets and the files, and reads nothing itself.

/** One colour, or the one by day and the one by night. */
export type Colour = string | [light: string, dark: string];
/** The grounds and the text a base names itself, over what its ramp would give. */
export interface BaseColours { bg?: string; card?: string; sunken?: string; text?: string; muted?: string; faint?: string }

export interface Option {
  key: string;
  label: string;
  /** What the picker shows of an axis' first option, which sets nothing. */
  swatch?: string[];
  /** A base: eleven neutrals, lightest first. */
  ramp?: string[];
  day?: BaseColours;
  night?: BaseColours;
  /** An accent, by day and by night. */
  light?: string;
  dark?: string;
  /** A chart palette. */
  series?: Colour[];
  single?: Colour;
  peak?: Colour;
  /** A font. */
  stack?: string;
  family?: string;
  weight?: string;
  files?: { file: string; range: string }[];
  licence?: string;
  /** Any other axis: tokens as they are. */
  tokens?: Record<string, string>;
}

export interface Axis {
  key: string;
  label: string;
  group: string;
  kind: 'base' | 'accent' | 'charts' | 'tokens' | 'font';
  /** The token a font axis sets. */
  token?: string;
  options: Option[];
}

/** A whole look: the options it picks by key, every other axis at its default. */
export interface Style { key: string; label: string; blurb: string; picks?: Record<string, string> }
export interface Presets { axes: Axis[]; styles: Style[] }
export interface Registry {
  foundation: string[];
  components: { name: string; category: string; files: string[]; tokens: string[]; requires: string[] }[];
}

/** One option index per axis. */
export type Choice = number[];
type Token = [name: string, value: string];

export const encode = (choice: Choice): string => choice.map((option) => option.toString(36)).join('');

/** The option of every axis a code names, or null when it names one that does not exist. A code shorter than the axes
 *  leaves the rest at their defaults: it was made before they were added. */
export function decode(presets: Presets, code: string | null | undefined): Choice | null {
  const { axes } = presets;
  if (typeof code !== 'string' || !/^[0-9a-z]+$/.test(code) || code.length > axes.length) return null;
  const choice = axes.map((_, i) => (i < code.length ? parseInt(code[i]!, 36) : 0));
  return choice.every((option, i) => option < axes[i]!.options.length) ? choice : null;
}

const mix = (a: string, share: number, b: string) => `color-mix(in srgb, ${a} ${share}%, ${b})`;
const lightDark = (light: string, dark: string) => `light-dark(${light}, ${dark})`;
/** A colour's two sides: one colour is the same by day and by night. */
const sides = (colour: Colour): [string, string] => (Array.isArray(colour) ? colour : [colour, colour]);
/** The first of a palette's colours, or the one it is by day. */
export const first = (colour: string | string[]): string => (Array.isArray(colour) ? colour[0]! : colour);

/** Which tokens a base's own colours replace. A paper of its own is what makes one base look unlike another by day,
 *  where every grey ramp is nearly white. */
const OWN: Record<keyof BaseColours, string[]> = {
  bg: ['--bg'],
  card: ['--bg-2', '--page-glow'],
  sunken: ['--bg-sunken'],
  text: ['--text', '--text-strong'],
  muted: ['--text-muted'],
  faint: ['--text-faint'],
};

/** The neutrals from a ramp of eleven (50 … 950): paper by day from its light end, the night from its dark end, at the
 *  steps tokens.css' own Obsidian sits at; then what the base names itself. */
function base(ramp: string[], day: BaseColours = {}, night: BaseColours = {}): Token[] {
  const neutrals = new Map(neutralsOf(ramp));
  for (const [key, names] of Object.entries(OWN) as [keyof BaseColours, string[]][]) {
    for (const token of names) {
      const [light, dark] = neutrals.get(token)!;
      // The page's glow is paper's alone: a card's colour by night never reaches it.
      neutrals.set(token, [day[key] ?? light, token === '--page-glow' ? dark : night[key] ?? dark]);
    }
  }
  return [...neutrals].map(([token, [light, dark]]) => [token, lightDark(light, dark)]);
}

function neutralsOf(ramp: string[]): [token: string, sides: [light: string, dark: string]][] {
  const r = (step: number) => ramp[step]!;
  return [
    ['--bg', [r(1), mix(r(9), 75, r(8))]],
    ['--page-glow', [r(0), 'transparent']],
    ['--bg-2', ['#ffffff', r(8)]],
    ['--bg-lift', ['#ffffff', r(10)]],
    ['--bg-sunken', [r(2), r(9)]],
    ['--hover', [mix(r(10), 7, 'transparent'), mix(r(8), 60, r(7))]],
    ['--btn-hover', [mix(r(10), 11, 'transparent'), mix(r(8), 35, r(7))]],
    ['--border', [r(3), mix(r(8), 40, r(7))]],
    ['--border-soft', [r(2), mix(r(8), 80, r(7))]],
    ['--border-strong', [r(4), mix(r(7), 60, r(6))]],
    ['--text', [r(9), mix(r(2), 50, r(3))]],
    ['--text-muted', [r(6), r(4)]],
    ['--text-faint', [mix(r(5), 60, r(6)), mix(r(5), 50, r(4))]],
    ['--text-strong', [r(9), r(1)]],
    ['--text-hero', [r(10), r(0)]],
    ['--grid', [r(2), mix(r(8), 60, r(7))]],
    ['--axis', [r(3), mix(r(7), 80, r(8))]],
    ['--scrollbar', [r(4), mix(r(7), 70, r(6))]],
    ['--separator', [r(4), r(6)]],
    ['--knob', ['#ffffff', r(3)]],
    ['--placeholder', [r(2), mix(r(8), 60, r(7))]],
    ['--skeleton', [r(2), mix(r(8), 50, r(7))]],
    ['--track', [r(2), mix(r(8), 30, r(7))]],
    ['--land', [r(2), mix(r(8), 85, r(9))]],
    ['--land-edge', [r(3), mix(r(8), 30, r(7))]],
    ['--heat-0', [r(2), mix(r(8), 60, r(7))]],
    ['--rc-heat-0', [r(2), mix('#ffffff', 6, 'transparent')]],
    ['--wash-2', [r(2), mix(r(8), 50, r(7))]],
    ['--wash-2-text', [r(8), r(2)]],
    ['--warn-wash', [mix('var(--warning)', 18, 'var(--bg-2)'), mix('var(--warning)', 25, 'var(--bg-2)')]],
    ['--crit-wash', [mix('var(--critical)', 16, 'var(--bg-2)'), mix('var(--critical)', 25, 'var(--bg-2)')]],
  ];
}

/** An accent and what follows from it: a deeper one for links by day and a lighter one by night (both read as text on
 *  the ground), the pressed fill, the washes, and the text that reads on it. */
function accent(light: string, dark: string): Token[] {
  return [
    ['--accent', lightDark(light, dark)],
    // Read as text on every base's ground and card: deep enough by day, light enough by night (a test holds 4.5:1).
    ['--accent-hi', lightDark(mix(light, 78, '#000000'), mix(dark, 60, '#ffffff'))],
    ['--accent-hover', lightDark(mix(light, 85, '#000000'), mix(dark, 85, '#000000'))],
    ['--accent-wash', lightDark(mix(light, 10, 'transparent'), mix(dark, 14, 'transparent'))],
    ['--selection', lightDark(mix(light, 22, 'transparent'), mix(dark, 40, 'transparent'))],
    ['--on-accent', lightDark(on(light), on(dark))],
  ];
}

/** The four series, and the ramp of one quantity drawn from `single` towards `peak` on the card's ground. */
function charts(series: Colour[], single: Colour, peak: Colour): Token[] {
  const [light, dark] = sides(single);
  const shade = (share: number) => lightDark(mix(light, share, 'var(--bg-2)'), mix(dark, share, 'var(--bg-2)'));
  const one = lightDark(light, dark);
  const most = lightDark(...sides(peak));
  return [
    ...series.map((colour, i): Token => [`--series-${i + 1}`, lightDark(...sides(colour))]),
    ['--single', one],
    ['--peak', most],
    ['--spark', one],
    ...[14, 30, 48, 66, 84].map((share, i): Token => [`--heat-${i + 1}`, shade(share)]),
    ['--heat-6', most],
    ['--rc-heat-1', shade(22)],
    ['--rc-heat-2', shade(50)],
    ['--rc-heat-3', one],
    ['--rc-heat-4', most],
  ];
}

function optionTokens(axis: Axis, option: Option): Token[] {
  switch (axis.kind) {
    case 'base': return option.ramp?.length === 11 ? base(option.ramp, option.day, option.night) : [];
    case 'font': return option.stack && axis.token ? [[axis.token, option.stack]] : [];
    case 'accent': return option.light && option.dark ? accent(option.light, option.dark) : [];
    case 'charts': return option.series?.length === 4 && option.single && option.peak ? charts(option.series, option.single, option.peak) : [];
    default: return Object.entries(option.tokens ?? {});
  }
}

/** The option a choice names on each axis. */
export const chosen = (presets: Presets, choice: Choice): [Axis, Option][] => presets.axes.map((axis, i) => [axis, axis.options[choice[i]!]!]);

/** The tokens a choice sets, in the order they are written; a token set twice keeps the later axis' value. */
export function tokens(presets: Presets, choice: Choice): Token[] {
  return [...new Map(chosen(presets, choice).flatMap(([axis, option]) => optionTokens(axis, option)))];
}

/** The @font-face rules the fonts a choice names need, each family once, its licence named beside it; '' for none. The
 *  files are `fonts/` beside the stylesheet, as base.css' own are. Only a face that is used is ever downloaded. */
export function faces(presets: Presets, choice: Choice): string {
  const seen = new Set<string | undefined>();
  let css = '';
  for (const [axis, option] of chosen(presets, choice)) {
    if (axis.kind !== 'font' || !option.files || seen.has(option.family)) continue;
    seen.add(option.family);
    css += `/* ${option.label}: SIL Open Font License 1.1, fonts/${option.licence} */\n`;
    for (const { file, range } of option.files) {
      css += `@font-face { font-family: "${option.family}"; font-style: normal; font-weight: ${option.weight}; font-display: swap; ` +
        `src: url("fonts/${file}") format("woff2-variations"); unicode-range: ${range}; }\n`;
    }
  }
  return css;
}

/** Tokens as a stylesheet says them: `:root { … }`. */
export const rootRule = (set: Token[]): string => `:root {\n${set.map(([token, value]) => `  ${token}: ${value};\n`).join('')}}\n`;

/** The faces and the `:root { … }` a choice needs, after a comment naming it, or '' when it changes nothing. */
export function overlay(presets: Presets, choice: Choice): string {
  const set = tokens(presets, choice);
  if (!set.length) return '';
  const named = chosen(presets, choice)
    .filter((_, i) => choice[i])
    .map(([axis, option]) => `${axis.label.toLowerCase()} ${option.label}`);
  return `/* FinUI preset ${encode(choice)}, made at FinUI create: ${named.join(', ')}. */\n${faces(presets, choice)}${rootRule(set)}`;
}

/** How light a colour is, as WCAG counts it. */
function luminance(hex: string): number {
  const channel = (at: number) => {
    const c = parseInt(hex.slice(at, at + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

/** The text that reads better on a fill of `hex`: white or ink, by WCAG's contrast ratio. */
export function on(hex: string): string {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return '#ffffff';
  const fill = luminance(hex);
  const ink = luminance('#0a0a0a');
  return 1.05 / (fill + 0.05) >= (fill + 0.05) / (ink + 0.05) ? '#ffffff' : '#0a0a0a';
}

/** Every CSS file the registry lists, foundation first, in order: the order the cascade was written for. */
export const styles = (registry: Registry): string[] =>
  [...registry.foundation, ...registry.components.flatMap((c) => c.files)].filter((f) => f.endsWith('.css'));

/** Every stylesheet joined into one, with a preset's block right after tokens.css, whose values it replaces.
 *  `read(path)` gives a file's text, from disk or over the network. */
export async function stylesheet(registry: Registry, read: (path: string) => string | Promise<string>, preset = ''): Promise<string> {
  const paths = styles(registry);
  const texts = await Promise.all(paths.map((path) => read(path)));
  let css = "/* FinUI: https://github.com/finstats/finui, every stylesheet in registry.json's order. GPL-3.0-only. */\n";
  paths.forEach((path, i) => {
    css += `\n${texts[i]!.trim()}\n`;
    if (path === 'tokens.css' && preset) css += `\n${preset}`;
  });
  return css;
}

/** A style's choice: its picks (axis key to option key) on top of every default. */
export const styleChoice = (presets: Presets, style: Style): Choice =>
  presets.axes.map((axis) => Math.max(0, axis.options.findIndex((option) => option.key === style.picks?.[axis.key])));

/** The style a choice is exactly, or null once anything in it was changed. */
export function styleOf(presets: Presets, choice: Choice): Style | null {
  const code = encode(choice);
  return presets.styles.find((style) => encode(styleChoice(presets, style)) === code) ?? null;
}

/** A look's three colours, as the site shows them: its ground, its accent, its first chart colour. */
export function coloursOf(presets: Presets, choice: Choice): string[] {
  const [ground, accented, charted] = chosen(presets, choice).map(([, option]) => option) as [Option, Option, Option];
  return [
    ground.day?.bg ?? ground.ramp?.[1] ?? first(ground.swatch!),
    accented.light ?? first(accented.swatch!),
    first(charted.series?.[0] ?? charted.swatch!),
  ];
}
