// FinUI: the desktop menu's rules, apart from any page. Which styles there are and the edge of the window each keeps, which
// may sit on the right, how pages fall into groups, what is pinned, and a group's colour. Pure, so a test reads it.

import { say } from '../../lib/i18n';

export type DesktopNavStyle = 'sidebar' | 'grouped' | 'rail' | 'search' | 'dock' | 'command' | 'pinned' | 'tiles';
export type DesktopNavSide = 'left' | 'right';

export interface DesktopNavStyleInfo {
  key: DesktopNavStyle;
  /** Its name, and a line saying what it is, in the app's language. */
  readonly label: string;
  readonly line: string;
  /** What it keeps of the window, so an app lays its page beside it: a side (`size` px wide), the bottom or the top
   *  (`size` px tall). */
  edge: 'side' | 'bottom' | 'top';
  size: number;
  /** How wide a rail opens under the pointer, over the page rather than pushing it. */
  opens?: number;
}

/** The styles, today's sidebar first: it is what a menu is before anybody chooses. */
export const STYLES: DesktopNavStyleInfo[] = [
  {
    key: 'sidebar',
    get label() { return say('desktop_nav.styles.sidebar.label', 'Sidebar'); },
    get line() { return say('desktop_nav.styles.sidebar.line', 'Every page in one quiet list down the side.'); },
    edge: 'side',
    size: 220,
  },
  {
    key: 'grouped',
    get label() { return say('desktop_nav.styles.grouped.label', 'Grouped'); },
    get line() { return say('desktop_nav.styles.grouped.line', 'The same list in named groups, so a page is found by where it lives.'); },
    edge: 'side',
    size: 220,
  },
  {
    key: 'rail',
    get label() { return say('desktop_nav.styles.rail.label', 'Rail that opens'); },
    get line() { return say('desktop_nav.styles.rail.line', 'Icons until the pointer comes, then the whole sidebar over the page.'); },
    edge: 'side',
    size: 60,
    opens: 232,
  },
  {
    key: 'search',
    get label() { return say('desktop_nav.styles.search.label', 'Search first'); },
    get line() { return say('desktop_nav.styles.search.line', 'A large search above the pages, and rows a little larger.'); },
    edge: 'side',
    size: 240,
  },
  {
    key: 'dock',
    get label() { return say('desktop_nav.styles.dock.label', 'Dock'); },
    get line() { return say('desktop_nav.styles.dock.line', 'The pages in a dock at the bottom; the status bar moves to the top.'); },
    edge: 'bottom',
    size: 78,
  },
  {
    key: 'command',
    get label() { return say('desktop_nav.styles.command.label', 'Command bar'); },
    get line() { return say('desktop_nav.styles.command.line', 'No list on screen: the page’s name at the top opens every page.'); },
    edge: 'top',
    size: 52,
  },
  {
    key: 'pinned',
    get label() { return say('desktop_nav.styles.pinned.label', 'Pinned'); },
    get line() { return say('desktop_nav.styles.pinned.line', 'The pages you pin on top, every page below in its group.'); },
    edge: 'side',
    size: 220,
  },
  {
    key: 'tiles',
    get label() { return say('desktop_nav.styles.tiles.label', 'Coloured tiles'); },
    get line() { return say('desktop_nav.styles.tiles.line', 'Each icon in a tile coloured by its group.'); },
    edge: 'side',
    size: 232,
  },
];

/** A stored choice as a style, with what it keeps of the window: one nobody knows is today's sidebar. */
export const infoOf = (value: unknown): DesktopNavStyleInfo => STYLES.find((style) => style.key === value) ?? STYLES[0]!;
export const styleOf = (value: unknown): DesktopNavStyle => infoOf(value).key;

/** Which side a style sits on: the right only when asked for and it is a side at all; a dock or a command bar has none. */
export function sideOf(style: unknown, wanted?: unknown): DesktopNavSide | null {
  if (infoOf(style).edge !== 'side') return null;
  return wanted === 'right' ? 'right' : 'left';
}

/** How much of the window's bottom-right corner a style keeps, in px up from the bottom and in from the right, so what
 *  rests in that corner (to-top) stays clear of it: a side on the right keeps its width; the dock floats in the middle of
 *  the bottom and leaves the corner free, as every other style does. */
export const cornerOf = (style: unknown, side?: unknown): { bottom: number; right: number } =>
  ({ bottom: 0, right: sideOf(style, side) === 'right' ? infoOf(style).size : 0 });

export interface PageGroup<Page> {
  name: string;
  pages: Page[];
}

/** Pages in their groups, the groups in the order they first appear; pages without one are a group with no name. */
export function groups<Page extends { group?: string }>(pages: Page[]): PageGroup<Page>[] {
  const found: PageGroup<Page>[] = [];
  for (const page of pages) {
    const name = page.group ?? '';
    const group = found.find((other) => other.name === name);
    if (group) group.pages.push(page);
    else found.push({ name, pages: [page] });
  }
  return found;
}

/** What is pinned: the primary pages until somebody pins, then their pins in the order pinned, of pages that exist. */
export function pinsOf(pages: { key: string; primary?: boolean }[], stored: unknown): string[] {
  if (!Array.isArray(stored)) return pages.filter((page) => page.primary).map((page) => page.key);
  const keys = new Set(pages.map((page) => page.key));
  return [...new Set(stored as string[])].filter((key) => keys.has(key));
}

/** A pin pressed: off when on, on at the end when off. */
export const toggled = (pins: string[], key: string): string[] =>
  pins.includes(key) ? pins.filter((other) => other !== key) : [...pins, key];

/** A group's colour, by its place: the four chart colours in turn (1 to 4). */
export const tone = (i: number): number => 1 + (i % 4);

/** How far the page must move before the dock answers it, so a trackpad's tremor does not flicker it. */
const SCROLL_PX = 4;

export interface DockMoment {
  /** Was it out? */
  was: boolean;
  /** Where the page is scrolled to, and how far it has just moved. */
  scrollY: number;
  dy: number;
  /** The pointer is near the bottom edge. */
  near: boolean;
  /** The keyboard's focus is in it. */
  focused: boolean;
}

/** Whether the dock is out: tucked away while the page scrolls down, back on scrolling up, at the top of the page, or when
 *  it is wanted, like a dock that hides itself. */
export function dockShown({ was, scrollY, dy, near, focused }: DockMoment): boolean {
  if (near || focused || scrollY <= 40) return true;
  if (Math.abs(dy) <= SCROLL_PX) return was;
  return dy < 0;
}
