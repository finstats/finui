// FinUI: the mobile menu's rules, apart from any page. Which styles there are, which pages sit in a bar and which wait
// behind More, and where the thumb arc puts each page. Pure, so a test reads it without a page.

import { say } from '../../lib/i18n';

export type MobileNavStyle = 'tabs' | 'peek' | 'full' | 'arc' | 'address';

export interface MobileNavStyleInfo {
  key: MobileNavStyle;
  /** Its name, and a line saying what it is, in the app's language. */
  readonly label: string;
  readonly line: string;
  /** How much of the bottom of the screen it keeps for itself while closed, in px, so an app leaves the end of its page
   *  clear of it. */
  space: number;
  /** How far up from the bottom it reaches in the right-hand corner (the safe area aside), in px, so what rests there
   *  (to-top) stays clear: the tab bar's top, the arc's button's, the address pill's. */
  corner: number;
}

/** The styles, the tab bar first: it is what a menu is before anybody chooses. */
export const STYLES: MobileNavStyleInfo[] = [
  {
    key: 'tabs',
    get label() { return say('mobile_nav.styles.tabs.label', 'Tab bar'); },
    get line() { return say('mobile_nav.styles.tabs.line', 'Four pages always at the bottom; More raises the rest.'); },
    space: 64,
    corner: 64,
  },
  {
    key: 'peek',
    get label() { return say('mobile_nav.styles.peek.label', 'Peek'); },
    get line() { return say('mobile_nav.styles.peek.line', 'A sheet that opens half way on the pages used most; drag it up for all of them.'); },
    space: 0,
    corner: 0,
  },
  {
    key: 'full',
    get label() { return say('mobile_nav.styles.full.label', 'Full screen'); },
    get line() { return say('mobile_nav.styles.full.line', 'The whole screen becomes the menu, in large type.'); },
    space: 0,
    corner: 0,
  },
  {
    key: 'arc',
    get label() { return say('mobile_nav.styles.arc.label', 'Thumb arc'); },
    get line() { return say('mobile_nav.styles.arc.line', 'A corner button fans every page out around the thumb.'); },
    space: 72,
    corner: 72,
  },
  {
    key: 'address',
    get label() { return say('mobile_nav.styles.address.label', 'Address bar'); },
    get line() { return say('mobile_nav.styles.address.line', 'A pill at the bottom names the page you are on and grows into the menu.'); },
    space: 74,
    corner: 62,
  },
];

const infoOf = (value: unknown) => STYLES.find((style) => style.key === value) ?? STYLES[0]!;

/** A stored choice as a style: one nobody knows (from an older or newer version) is the tab bar. */
export const styleOf = (value: unknown): MobileNavStyle => infoOf(value).key;

/** How much of the screen's bottom-right corner a style keeps while closed, as desktop-nav's cornerOf says it. */
export const cornerOf = (style: unknown): { bottom: number; right: number } => ({ bottom: infoOf(style).corner, right: 0 });

/** The pages a bar shows (`n` at most: the ones marked `primary`, then the first of the others) and the rest, both in
 *  page order. */
export function split<Page extends { primary?: boolean }>(pages: Page[], n = 4): { bar: Page[]; rest: Page[] } {
  const marked = pages.filter((page) => page.primary).slice(0, n);
  const fill = pages.filter((page) => !marked.includes(page)).slice(0, n - marked.length);
  const inBar = (page: Page) => marked.includes(page) || fill.includes(page);
  return { bar: pages.filter(inBar), rest: pages.filter((page) => !inBar(page)) };
}

export interface ArcOptions {
  /** How far out the first ring is, and how much further each next one, in px. */
  first?: number;
  step?: number;
  /** Where a ring starts above the floor, and how far it sweeps, in degrees. */
  from?: number;
  span?: number;
  /** Between two neighbours, in px. */
  gap?: number;
}

/**
 * Where the thumb arc puts `count` pages: rings round the corner, the nearest filled first. A ring holds as many as keep
 * `gap` between neighbours; a ring of one sits on the diagonal. x is leftwards and y upwards from the corner, in px.
 */
export function arc(count: number, { first = 96, step = 72, from = 8, span = 74, gap = 56 }: ArcOptions = {}) {
  const rad = (degrees: number) => (degrees * Math.PI) / 180;
  const holds = (radius: number) => {
    let n = 1;
    while (2 * radius * Math.sin(rad(span / n / 2)) >= gap) n += 1;
    return n;
  };

  const spots: { x: number; y: number; ring: number }[] = [];
  for (let ring = 0; spots.length < count; ring += 1) {
    const radius = first + step * ring;
    const n = Math.min(count - spots.length, holds(radius));
    for (let k = 0; k < n; k++) {
      const angle = rad(n === 1 ? from + span / 2 : from + (span * k) / (n - 1));
      spots.push({ x: +(radius * Math.cos(angle)).toFixed(1), y: +(radius * Math.sin(angle)).toFixed(1), ring });
    }
  }
  return spots;
}
