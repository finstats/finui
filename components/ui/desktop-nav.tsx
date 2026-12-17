import { Fragment, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import type { IconName } from '../../lib/icons';
import { useControlled } from '../../lib/use-controlled';
import { focusQuietly, useHostedSearch } from '../../lib/use-hosted-search';
import { useOutside } from '../../lib/use-outside';
import { useLayer } from '../../lib/use-overlay';
import {
  dockShown, groups, infoOf, pinsOf, sideOf, toggled, tone,
  type DesktopNavSide, type DesktopNavStyle, type PageGroup,
} from './desktop-nav.plan';
import { Icon } from './icon';
import { grow, shrink } from './search';

export interface DesktopNavPage {
  key: string;
  href: string;
  label: string;
  icon: IconName;
  /** The group it lives in, for the styles that show them. */
  group?: string;
  /** Pinned until somebody pins for themselves. */
  primary?: boolean;
  /** Something new there. */
  dot?: boolean;
}

export interface DesktopNavProps {
  /** The style the person chose, one of STYLES (desktop-nav.plan.ts), which also says what of the window each keeps. */
  style?: DesktopNavStyle;
  /** Which side, for the styles that stand on one. */
  side?: DesktopNavSide;
  pages: DesktopNavPage[];
  /** The key of the page that is open. */
  current?: string | null;
  brand?: { name?: ReactNode; mark?: ReactNode; href?: string };
  /** Who is signed in. */
  me?: { href: string; name: string; avatar?: ReactNode; role?: ReactNode };
  /** The app's theme control. It stands at the foot beside `me`; where a style has no room, both are behind the avatar. */
  theme?: ReactNode;
  /** The menu's search was pressed: hand it a <SearchPanel> as `search`. Without this it has no search. */
  onSearch?: (from: HTMLElement) => void;
  /** The open search, in the place the style has for it. Taken away, it closes back into the menu. */
  search?: ReactNode;
  /** Whether closing the search gives the focus back to what had it: not when a page was chosen in it. */
  returnFocus?: boolean;
  /** Gets the menu's own search control, for an app whose search opens somewhere else and grows out of it there. */
  searchControl?: RefObject<HTMLButtonElement | null>;
  /** The shortcut to say beside the search: 'Ctrl Space'. The app listens for it. */
  keys?: string;
  /** The keys of the pages pinned, for the style that has pins: null until the person has pinned any. Without it the
   *  menu keeps them itself. */
  pins?: string[] | null;
  /** Told the addresses that are pinned, in order, each time they change. */
  onPins?: (pins: string[]) => void;
  /** What the app keeps of the window's top and bottom, in px: its status bar. */
  insets?: { top?: number; bottom?: number };
  /** The pages' name for a screen reader. */
  label?: string;
  /** Inside its positioned parent instead of the window (a gallery's frame). */
  contained?: boolean;
  className?: string;
}

/**
 * The menu of a wide screen, in eight styles the person chooses between: six sidebars on either side, a dock at the
 * bottom and a command bar at the top. Which style, which side, which page is open and what is pinned are the app's.
 */
export function DesktopNav({
  style,
  side = 'left',
  pages,
  current,
  brand,
  me,
  theme,
  onSearch,
  search,
  returnFocus = true,
  searchControl,
  keys = '',
  pins,
  onPins,
  insets,
  label = say('desktop_nav.pages', 'Pages'),
  contained,
  className,
}: DesktopNavProps) {
  const { key: kind, size, opens = size } = infoOf(style);
  const at = sideOf(kind, side);
  const [stored, setStored] = useControlled<string[], null>(pins, null, onPins);
  const [meOpen, setMeOpen] = useState(false);
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  const frame = useRef<HTMLElement>(null);
  const ownControl = useRef<HTMLButtonElement>(null);
  const control = searchControl ?? ownControl;

  const hosted = useSearchInMenu({ kind, root, frame, control, search, returnFocus });
  const tucked = useTuck(frame, kind === 'dock' && !contained, meOpen || !!search);

  useEffect(() => setMeOpen(false), [current, !!search]);

  const compact = kind === 'dock' || kind === 'command';
  const foot = (me || theme) && (compact
    ? <MeMenu me={me} theme={theme} open={meOpen} onOpenChange={setMeOpen} within={contained ? root : undefined} />
    : <Foot me={me} theme={theme} />);
  const found = <div ref={hosted.found} className="fui-desktop-nav__found">{hosted.shown}</div>;
  const searchButton = onSearch && kind !== 'command' && <SearchButton ref={control} kind={kind} keys={keys} onPress={onSearch} />;

  const sizes = {
    '--fui-desktop-nav-top': `${insets?.top ?? 0}px`,
    '--fui-desktop-nav-bottom': `${insets?.bottom ?? 0}px`,
    '--fui-desktop-nav-size': `${size}px`,
    '--fui-desktop-nav-open': `${opens}px`,
  } as CSSProperties;

  return (
    <div
      ref={setRoot}
      className={cn(
        'fui-desktop-nav',
        `fui-desktop-nav--${kind}`,
        at && `fui-desktop-nav--${at}`,
        contained && 'fui-desktop-nav--contained',
        hosted.searching && 'is-searching',
        className,
      )}
      style={sizes}
    >
      {kind === 'command' && (
        <header ref={frame} className="fui-desktop-nav__frame">
          <Brand brand={brand} />
          <div className="fui-desktop-nav__bar">
            <CommandTrigger
              ref={control}
              page={pages.find((page) => page.key === current)}
              brand={brand}
              label={label}
              keys={keys}
              onPress={onSearch}
            />
            {found}
          </div>
          {foot}
        </header>
      )}
      {kind === 'dock' && (
        <div
          ref={frame as RefObject<HTMLDivElement | null>}
          className={cn('fui-desktop-nav__frame', tucked && 'is-tucked')}
          style={{ width: hosted.width }}
        >
          <nav className="fui-desktop-nav__nav" aria-label={label}><DockPages pages={pages} current={current} /></nav>
          {onSearch && <Separator />}
          {searchButton}
          {foot}
          {found}
        </div>
      )}
      {at && (
        <aside ref={frame} className="fui-desktop-nav__frame">
          <Brand brand={brand} />
          {searchButton}
          <nav className={cn('fui-desktop-nav__nav', kind === 'search' && 'fui-desktop-nav__nav--well')} aria-label={label}>
            <SidePages kind={kind} pages={pages} current={current} pins={pinsOf(pages, stored)} onPins={setStored} />
          </nav>
          {foot}
          {found}
        </aside>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- the pieces

const Separator = () => <span className="fui-desktop-nav__sep" />;

/** A name shown beside the pointer, for what is drawn as its icon alone. */
const Tip = ({ children }: { children: ReactNode }) => <span className="fui-desktop-nav__tip" aria-hidden="true">{children}</span>;

function Brand({ brand }: Pick<DesktopNavProps, 'brand'>) {
  if (!brand) return null;
  return (
    <a className="fui-desktop-nav__brand" href={brand.href || '/'}>
      {brand.mark}
      <span className="fui-desktop-nav__name">{brand.name}</span>
    </a>
  );
}

/** "Ctrl Space" as aria-keyshortcuts spells it. */
const shortcut = (keys: string) => keys.replace(/\s+/g, '+').replace('Ctrl', 'Control') || undefined;

interface SearchButtonProps {
  ref: RefObject<HTMLButtonElement | null>;
  kind: DesktopNavStyle;
  keys: string;
  onPress: (from: HTMLElement) => void;
}

const SEARCH_ICON: Partial<Record<DesktopNavStyle, number>> = { search: 18, dock: 20, rail: 18 };

function SearchButton({ ref, kind, keys, onPress }: SearchButtonProps) {
  const big = kind === 'search', iconAlone = kind === 'dock';
  const name = say('desktop_nav.search', 'Search');
  return (
    <button
      ref={ref}
      type="button"
      className={cn('fui-desktop-nav__search-btn', big && 'fui-desktop-nav__search-btn--big')}
      aria-keyshortcuts={shortcut(keys)}
      aria-label={iconAlone ? name : undefined}
      onClick={(event) => onPress(event.currentTarget)}
    >
      <Icon name="search" size={SEARCH_ICON[kind] ?? 14} />
      <span className="fui-desktop-nav__label">{big ? name : say('desktop_nav.search_more', 'Search…')}</span>
      {keys && !iconAlone && <kbd className="fui-desktop-nav__keys">{keys}</kbd>}
      {iconAlone && <Tip>{keys ? say('desktop_nav.search_keys', 'Search · {keys}', { keys }) : name}</Tip>}
    </button>
  );
}

interface CommandTriggerProps extends Pick<DesktopNavProps, 'brand'> {
  ref: RefObject<HTMLButtonElement | null>;
  /** The page that is open. */
  page?: DesktopNavPage;
  label: string;
  keys: string;
  onPress?: (from: HTMLElement) => void;
}

/** The command bar's one control: the open page's name, which turns into the search where it stands. */
function CommandTrigger({ ref, page, brand, label, keys, onPress }: CommandTriggerProps) {
  return (
    <button
      ref={ref}
      type="button"
      className="fui-desktop-nav__trigger"
      aria-label={say('desktop_nav.search_from', 'Search, from {label}', { label })}
      aria-keyshortcuts={shortcut(keys)}
      onClick={(event) => onPress?.(event.currentTarget)}
    >
      <span className="fui-desktop-nav__where"><Icon name={page?.icon ?? 'menu'} size={15} /></span>
      {brand && <span className="fui-desktop-nav__crumb">{brand.name}<span className="fui-desktop-nav__crumb-sep">/</span></span>}
      <span className="fui-desktop-nav__label">{page?.label ?? label}</span>
      <Icon name="search" size={14} />
    </button>
  );
}

function Foot({ me, theme }: Pick<DesktopNavProps, 'me' | 'theme'>) {
  return (
    <div className="fui-desktop-nav__foot">
      {me && (
        <a className="fui-desktop-nav__me" href={me.href}>
          {me.avatar}
          <span className="fui-desktop-nav__who">
            <span className="fui-desktop-nav__me-name">{me.name}</span>
            {me.role && <span className="fui-desktop-nav__me-role">{me.role}</span>}
          </span>
        </a>
      )}
      {theme && <span className="fui-desktop-nav__theme">{theme}</span>}
    </div>
  );
}

interface MeMenuProps extends Pick<DesktopNavProps, 'me' | 'theme'> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  within?: HTMLElement | null;
}

/** The foot, behind the avatar, for a style that has no room for it. */
function MeMenu({ me, theme, open, onOpenChange, within }: MeMenuProps) {
  const name = me
    ? say('desktop_nav.me_theme', '{name}: you, and the theme', { name: me.name })
    : say('desktop_nav.theme', 'The theme');
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useOutside(wrap, open, () => onOpenChange(false));
  useLayer(open, {
    parts: [wrap],
    onEscape: () => {
      onOpenChange(false);
      button.current?.focus({ preventScroll: true });
    },
  }, within);

  return (
    <div ref={wrap} className="fui-desktop-nav__foot-wrap">
      <button
        ref={button}
        type="button"
        className="fui-desktop-nav__me-btn"
        aria-label={name}
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => onOpenChange(!open)}
      >
        {me?.avatar ?? <Icon name="user" size={18} />}
      </button>
      <div className="fui-desktop-nav__pop fui-desktop-nav__pop--me" hidden={!open}>
        <Foot me={me} theme={theme} />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- the pages, in each style's own way

interface PageLinkProps {
  page: DesktopNavPage;
  current?: string | null;
  className?: string;
  /** Its icon's, in px. */
  size?: number;
  /** Its icon stands in a tile of this colour (1 to 4). */
  tile?: number;
  /** Its icon is all there is to see of it: its name is said, and shown beside the pointer. */
  iconAlone?: boolean;
}

function PageLink({ page, current, className, size = 15, tile, iconAlone }: PageLinkProps) {
  const here = page.key === current;
  const icon = <Icon name={page.icon} size={size} />;
  return (
    <a
      className={cn('fui-desktop-nav__link', className, here && 'is-current')}
      href={page.href}
      aria-label={iconAlone ? page.label : undefined}
      aria-current={here ? 'page' : undefined}
    >
      {tile ? <span className={`fui-desktop-nav__tile fui-desktop-nav__tile--${tile}`}>{icon}</span> : icon}
      <span className="fui-desktop-nav__label">{page.label}</span>
      {page.dot && <span className="fui-desktop-nav__dot"><span className="sr-only">{say('desktop_nav.new', 'New')}</span></span>}
      {iconAlone && <Tip>{page.label}</Tip>}
    </a>
  );
}

interface PagesProps extends Pick<DesktopNavProps, 'pages' | 'current'> {}

function DockPages({ pages, current }: PagesProps) {
  return groups(pages).map((group, i) => (
    <Fragment key={group.name}>
      {i > 0 && <Separator />}
      {group.pages.map((page) => <PageLink key={page.key} page={page} current={current} size={20} iconAlone />)}
    </Fragment>
  ));
}

interface SidePagesProps extends PagesProps {
  kind: DesktopNavStyle;
  pins: string[];
  onPins: (pins: string[]) => void;
}

function SidePages({ kind, pages, current, pins, onPins }: SidePagesProps) {
  if (kind === 'sidebar') return pages.map((page) => <PageLink key={page.key} page={page} current={current} />);
  if (kind === 'search') {
    return pages.map((page) => <PageLink key={page.key} page={page} current={current} className="fui-desktop-nav__link--big" size={17} />);
  }

  const line = (page: DesktopNavPage, i: number) => {
    const link = { page, current };
    if (kind === 'tiles') return <PageLink key={page.key} {...link} className="fui-desktop-nav__link--tile" size={14} tile={tone(i)} />;
    if (kind !== 'pinned') return <PageLink key={page.key} {...link} size={kind === 'rail' ? 17 : 15} />;
    return (
      <div key={page.key} className="fui-desktop-nav__line">
        <PageLink {...link} />
        <Pin page={page} on={pins.includes(page.key)} onPress={() => onPins(toggled(pins, page.key))} />
      </div>
    );
  };
  return (
    <>
      {kind === 'pinned' && <Pinned pages={pages} current={current} pins={pins} />}
      {groups(pages).map((group, i) => (
        <Group key={group.name} group={group} tone={tone(i)} named={kind !== 'tiles'}>
          {group.pages.map((page) => line(page, i))}
        </Group>
      ))}
    </>
  );
}

interface GroupProps {
  group: PageGroup<DesktopNavPage>;
  tone: number;
  /** Its name is written above it. */
  named: boolean;
  children: ReactNode;
}

function Group({ group: { name }, tone, named, children }: GroupProps) {
  return (
    <div className="fui-desktop-nav__group" role={name ? 'group' : undefined} aria-label={name || undefined} data-tone={tone}>
      {named && name && <div className="fui-desktop-nav__group-name">{name}</div>}
      {children}
    </div>
  );
}

function Pinned({ pages, current, pins }: PagesProps & { pins: string[] }) {
  const name = say('desktop_nav.pinned', 'Pinned');
  const pinned = pins.flatMap((key) => pages.find((page) => page.key === key) ?? []);
  return (
    <div className="fui-desktop-nav__pins" role="group" aria-label={name}>
      <div className="fui-desktop-nav__group-name">{name}</div>
      {pinned.map((page) => <PageLink key={page.key} page={page} current={current} />)}
      {!pinned.length && (
        <p className="fui-desktop-nav__hint">{say('desktop_nav.pin_hint', 'Point at a page and press its pin to keep it here.')}</p>
      )}
    </div>
  );
}

function Pin({ page, on, onPress }: { page: DesktopNavPage; on: boolean; onPress: () => void }) {
  return (
    <button
      type="button"
      className={cn('fui-desktop-nav__pin', on && 'is-on')}
      data-key={page.key}
      aria-label={say('desktop_nav.pin', 'Pin {page}', { page: page.label })}
      aria-pressed={on}
      onClick={onPress}
    >
      <Icon name="bookmark" size={13} />
    </button>
  );
}

// ---------------------------------------------------------------- the dock hides

/** How near the bottom edge the pointer asks for the dock. */
const NEAR_PX = 90;

/** The dock tucks itself away while the page scrolls down (dockShown says when it is back). `busy`: something in it is open. */
function useTuck(dock: RefObject<HTMLElement | null>, active: boolean, busy: boolean): boolean {
  const [shown, setShown] = useState(true);
  const held = useRef(busy);
  useLayoutEffect(() => {
    held.current = busy;
  });

  useEffect(() => {
    const el = dock.current;
    if (!active || !el) return;
    const stop = new AbortController();
    let lastY = window.scrollY, near = false, queued = 0;

    const look = () => {
      queued = 0;
      const scrollY = window.scrollY, dy = scrollY - lastY;
      lastY = scrollY;
      // Focus counts only when it was reached from the keyboard: a link pressed in the dock keeps the focus after the click,
      // and that is nobody using the dock.
      const focused = held.current || !!el.querySelector(':focus-visible');
      setShown((was) => dockShown({ was, scrollY, dy, near, focused }));
    };
    const soon = () => {
      queued ||= requestAnimationFrame(look);
    };
    const onMove = (event: PointerEvent) => {
      const was = near;
      near = event.clientY >= window.innerHeight - NEAR_PX;
      if (near !== was) soon();
    };

    window.addEventListener('scroll', soon, { passive: true, signal: stop.signal });
    window.addEventListener('pointermove', onMove, { passive: true, signal: stop.signal });
    el.addEventListener('focusin', soon, { signal: stop.signal });
    el.addEventListener('focusout', soon, { signal: stop.signal });
    return () => {
      stop.abort();
      cancelAnimationFrame(queued);
      setShown(true);
    };
  }, [active]);

  return active && !shown;
}

// ---------------------------------------------------------------- the search, in the place the style has for it

interface SearchInMenuOptions extends Pick<DesktopNavProps, 'search' | 'returnFocus'> {
  kind: DesktopNavStyle;
  root: HTMLElement | null;
  frame: RefObject<HTMLElement | null>;
  /** The menu's own search control. */
  control: RefObject<HTMLButtonElement | null>;
}

/**
 * The search the menu holds. The menu itself becomes it (a sidebar widens, the dock rises into a card) and comes back as
 * it closes; the command bar's is a card of its own, which drops out of the name it stands in for.
 */
function useSearchInMenu({ kind, root, frame, control, search, returnFocus }: SearchInMenuOptions) {
  const found = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const dockWidth = useRef<number | undefined>(undefined);
  const [searching, setSearching] = useState(false);

  const searchPanel = { get current() { return (found.current?.firstElementChild ?? null) as HTMLElement | null; } };
  const apart = kind === 'command';
  const host = apart ? searchPanel : frame;

  /** The menu as it stands, laid over itself for the length of a morph: the root's own frame and classes, nothing live. */
  const ghost = () => {
    const wrap = root!.cloneNode(false) as HTMLElement;
    const copy = frame.current!.cloneNode(true) as HTMLElement;
    wrap.setAttribute('aria-hidden', 'true');
    wrap.inert = true;
    // A rail held open by the pointer or the keyboard's focus is drawn open: the copy has neither, and would show it closed.
    copy.classList.toggle('is-open', frame.current!.matches(':hover, :has(:focus-visible)'));
    copy.querySelector('.fui-desktop-nav__found')?.remove();
    for (const el of copy.querySelectorAll('[id]')) el.removeAttribute('id');
    wrap.append(copy);
    root!.after(wrap);
    return wrap;
  };

  const giveBack = () => {
    const to = returnFocus ? opener.current : null;
    if (to?.isConnected && !found.current?.contains(to)) {
      if (document.activeElement !== to) focusQuietly(to);
    } else if (found.current?.contains(document.activeElement)) (document.activeElement as HTMLElement).blur();
  };

  const shown = useHostedSearch(search, {
    open() {
      // What had the keyboard's focus (the menu's search, or a place in the page a shortcut was pressed in) is where Esc
      // gives it back. A click's focus is let go instead: handed back after a key, it is the keyboard's, and opens a rail.
      opener.current = document.querySelector<HTMLElement>(':focus-visible');
      // The dock rises into the card at its own width, so the shape only grows upwards out of it.
      dockWidth.current = kind === 'dock' ? frame.current?.getBoundingClientRect().width : undefined;
      grow({ from: control.current, host, panel: searchPanel, fresh: apart, ghost, show: () => setSearching(true) });
      found.current?.querySelector('input')?.focus({ preventScroll: true });
    },
    async close() {
      await shrink({
        to: control.current,
        host,
        panel: searchPanel,
        gone: apart,
        ghost,
        show: () => setSearching(true),
        hide: () => setSearching(false),
      });
      opener.current = null;
    },
  });

  // The focus leaves the search each time the menu is laid out again, before anything is measured: a rail holds itself
  // open while the focus is in it, and the shape closing into an open rail under a closed one fading in over it was both
  // at once, then a rail left open. Again at the end: the search laid back over the menu for the animation hid what had
  // the focus, and the browser let it go.
  useLayoutEffect(() => {
    if (!searching && !search) giveBack();
  }, [searching]);

  return { shown, searching, found, width: searching ? dockWidth.current : undefined };
}
