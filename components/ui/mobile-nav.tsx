import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type Ref, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import type { IconName } from '../../lib/icons';
import { useControlled } from '../../lib/use-controlled';
import { useHostedSearch } from '../../lib/use-hosted-search';
import { stillMotion, useLayer, useScrollLock } from '../../lib/use-overlay';
import { Icon } from './icon';
import { arc, split, styleOf, type MobileNavStyle } from './mobile-nav.plan';
import { grow, shrink } from './search';
import { SheetHandle, useSheetDrag } from './sheet';

export interface MobileNavPage {
  key: string;
  href: string;
  label: string;
  icon: IconName;
  /** It asks for a place in the bar, where the style has one. */
  primary?: boolean;
  /** Something new there. */
  dot?: boolean;
}

export interface MobileNavProps {
  /** The style the person chose: 'tabs' (Tab bar), 'peek', 'full' (Full screen), 'arc' (Thumb arc) or 'address'. */
  style?: MobileNavStyle;
  pages: MobileNavPage[];
  /** The key of the page that is open. */
  current?: string | null;
  /** Without it the menu opens and closes by itself; with it, close it as the page changes under it. */
  open?: boolean;
  /** Starts open, for a menu that holds its own state. */
  defaultOpen?: boolean;
  /** It was opened, or asks to be closed. */
  onOpenChange?: (open: boolean) => void;
  /** Where the button that opens it goes for the styles without one of their own (Peek, Full screen): a place in the
   *  app's bar, null while there is none yet. */
  triggerIn?: HTMLElement | null;
  /** The app's own, at the foot of the menu: who is signed in, a theme switch. */
  foot?: ReactNode;
  /** The menu's search was pressed: hand it a <SearchPanel> as `search`. Without this it has no search. */
  onSearch?: (from: HTMLElement) => void;
  /** The open search, in the place the style has for it. Taken away, it closes back into what opened it. */
  search?: ReactNode;
  /** The app's own search button, which a search opened from outside the menu grows out of and goes back into. */
  searchFrom?: RefObject<HTMLElement | null>;
  /** Whether closing the search gives the focus back to what opened it: not when a page was chosen in it. */
  returnFocus?: boolean;
  /** The menu let its search go by itself (a press beside it, its handle): take `search` away. */
  onSearchEnd?: () => void;
  /** The menu's name for a screen reader. */
  label?: string;
  /** Inside its positioned parent instead of the window (a gallery's frame), hearing only the keys pressed in it. */
  contained?: boolean;
  className?: string;
}

/**
 * The menu of a phone, in five styles the person chooses between. Every style closes on Esc, on a press beside it and on a
 * page chosen, and gives the focus back to what opened it. Which style, which page is open and what sits at its foot are
 * the app's.
 */
export function MobileNav({
  style,
  pages,
  current,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  triggerIn = null,
  foot,
  onSearch,
  search,
  searchFrom,
  returnFocus = true,
  onSearchEnd,
  label = say('mobile_nav.menu', 'Menu'),
  contained,
  className,
}: MobileNavProps) {
  const kind = styleOf(style);
  const [open, setOpen] = useControlled(openProp, defaultOpen, onOpenChange);
  const [full, setFull] = useState(false);   // Peek, drawn up to every page

  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const opener = useRef<Element | null>(null);
  const { Body, Dock, panelClass } = LOOKS[kind];

  const restore = () => {
    const back = trigger.current?.getClientRects().length ? trigger.current : opener.current;
    if (back instanceof HTMLElement && back.isConnected) back.focus({ preventScroll: true });
  };
  /** Closed with Esc, the scrim or a handle, it gives the focus back to what opened it. */
  const dismiss = () => {
    leave();
    restore();
  };
  /** Closed by a page chosen in it. */
  const leave = () => {
    if (!open) return;
    setOpen(false);
    if (search) onSearchEnd?.();
  };

  const hosted = useSearchInMenu({ kind, root, panel, open, setOpen, search, searchFrom, returnFocus, restore });

  useScrollLock(open && !contained, 'fui-mobile-nav--locked');
  // A search gives up by itself: its Esc is not the menu's.
  useLayer(
    open,
    { parts: Dock ? [panel, bar, trigger] : [panel], onEscape: search ? null : dismiss, trap: true },
    contained ? root : undefined,
  );

  useLayoutEffect(() => {
    if (!open) {
      setFull(false);
      return;
    }
    opener.current = document.activeElement;
    // The panel, not the search: focusing a field raises a phone's keyboard over the menu nobody asked to type in.
    if (!search) panel.current?.focus({ preventScroll: true });
  }, [open]);

  const drag = useSheetDrag(panel, {
    onUp: kind === 'peek' ? () => setFull(true) : undefined,
    onDown: () => (full ? setFull(false) : dismiss()),
    onTap: () => (kind === 'peek' ? setFull(!full) : dismiss()),
  });

  const menu: MenuParts = {
    pages,
    current,
    open,
    label,
    onFollow: leave,
    toggle: () => (open ? dismiss() : setOpen(true)),
    trigger,
    bar,
    grab: <SheetHandle {...drag.handle} aria-label={say('mobile_nav.close_menu', 'Close menu')} />,
    search: (placeholder) => onSearch && <SearchButton placeholder={placeholder} onPress={hosted.press(onSearch)} />,
    foot: (className) => foot && <div className={cn('fui-mobile-nav__foot', className)}>{foot}</div>,
    found: <div ref={hosted.found} className="fui-mobile-nav__found">{hosted.shown}</div>,
  };

  return (
    <div
      ref={setRoot}
      className={cn(
        'fui-mobile-nav',
        `fui-mobile-nav--${kind}`,
        contained && 'fui-mobile-nav--contained',
        open && 'is-open',
        full && 'is-full',
        hosted.className,
        className,
      )}
    >
      <div ref={hosted.scrim} className="fui-mobile-nav__scrim" onClick={dismiss} />
      <div
        ref={panel}
        className={cn('fui-mobile-nav__panel', panelClass, drag.className)}
        style={drag.style}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
      >
        <Body {...menu} card={hosted.card} full={full} onFull={setFull} onClose={dismiss} />
      </div>
      {Dock
        ? <Dock {...menu} />
        : triggerIn && createPortal(<BarButton {...menu} />, triggerIn)}
    </div>
  );
}

// ---------------------------------------------------------------- the pieces every style is made of

interface MenuParts {
  pages: MobileNavPage[];
  current?: string | null;
  open: boolean;
  label: string;
  /** A page was chosen. */
  onFollow: () => void;
  toggle: () => void;
  trigger: Ref<HTMLButtonElement>;
  /** The bar, where it stays in sight: Tab goes round it too. */
  bar: Ref<HTMLElement>;
  /** The handle of a sheet. */
  grab: ReactNode;
  /** The menu's search, drawn as a field; nothing in an app without one. */
  search: (placeholder?: string) => ReactNode;
  foot: (className?: string) => ReactNode;
  /** Where the open search lives. */
  found: ReactNode;
}

interface PageLinkProps extends Pick<MenuParts, 'current' | 'onFollow'> {
  page: MobileNavPage;
  className?: string;
  /** Its icon's, in px. */
  size?: number;
  style?: CSSProperties;
}

function PageLink({ page, current, className, size = 18, style, onFollow }: PageLinkProps) {
  const here = page.key === current;
  return (
    <a
      className={cn('fui-mobile-nav__link', className, here && 'is-current')}
      href={page.href}
      style={style}
      aria-current={here ? 'page' : undefined}
      onClick={onFollow}
    >
      <Icon name={page.icon} size={size} />
      <span className="fui-mobile-nav__label">{page.label}</span>
      {page.dot && <span className="fui-mobile-nav__dot"><span className="sr-only">{say('mobile_nav.new', 'New')}</span></span>}
    </a>
  );
}

interface PageListProps extends Pick<MenuParts, 'pages' | 'current' | 'onFollow'> {
  className?: string;
  size?: number;
}

function PageList({ pages, className, ...link }: PageListProps) {
  return (
    <nav className={cn('fui-mobile-nav__list', className)} aria-label={say('mobile_nav.pages', 'Pages')}>
      {pages.map((page) => <PageLink key={page.key} page={page} {...link} />)}
    </nav>
  );
}

interface SearchButtonProps {
  placeholder?: string;
  onPress: (from: HTMLElement) => void;
}

/** Looks like a field and is a button: the search itself is the app's, and opens where this was. */
function SearchButton({ placeholder = say('mobile_nav.search', 'Search'), onPress }: SearchButtonProps) {
  return (
    <button type="button" className="fui-mobile-nav__search" onClick={(event) => onPress(event.currentTarget)}>
      <Icon name="search" size={18} />
      <span>{placeholder}</span>
    </button>
  );
}

interface TriggerProps extends Pick<MenuParts, 'open' | 'toggle' | 'trigger'> {
  className: string;
  name?: string;
  children: ReactNode;
}

/** A button that opens the menu and closes it again. */
function Trigger({ open, toggle, trigger, className, name = say('mobile_nav.open_menu', 'Open menu'), children }: TriggerProps) {
  return (
    <button
      ref={trigger}
      type="button"
      className={cn('fui-mobile-nav__trigger', className)}
      aria-label={name}
      aria-expanded={open}
      aria-haspopup="dialog"
      onClick={toggle}
    >
      {children}
    </button>
  );
}

/** The one an app's bar carries. */
function BarButton(menu: MenuParts) {
  return <Trigger {...menu} className="fui-mobile-nav__menu"><Icon name="menu" size={20} /></Trigger>;
}

// ---------------------------------------------------------------- the five

interface BodyProps extends MenuParts {
  /** The arc's card, which its search lives in. */
  card: Ref<HTMLDivElement>;
  full: boolean;
  onFull: (full: boolean) => void;
  onClose: () => void;
}

interface Look {
  /** What is in the panel while the menu is open. */
  Body: (props: BodyProps) => ReactNode;
  /** What is always there. Without one, the app's bar carries the button that opens the menu. */
  Dock?: (props: MenuParts) => ReactNode;
  panelClass: string;
}

const LOOKS: Record<MobileNavStyle, Look> = {
  tabs: { Body: RestSheet, Dock: TabBar, panelClass: 'fui-mobile-nav__sheet' },
  peek: { Body: PeekSheet, panelClass: 'fui-mobile-nav__sheet' },
  full: { Body: FullScreen, panelClass: 'fui-mobile-nav__screen' },
  arc: { Body: ThumbArc, Dock: ArcButton, panelClass: 'fui-mobile-nav__fan' },
  address: { Body: AddressSheet, Dock: AddressPill, panelClass: 'fui-mobile-nav__sheet' },
};

/** Tab bar: four pages at the bottom, and More. */
function TabBar({ pages, current, onFollow, bar, ...menu }: MenuParts) {
  const { bar: first, rest } = split(pages);
  const inRest = rest.some((page) => page.key === current);
  return (
    <nav ref={bar} className="fui-mobile-nav__dock fui-mobile-nav__bar" aria-label={say('mobile_nav.main', 'Main')}>
      {first.map((page) => (
        <PageLink key={page.key} page={page} current={current} className="fui-mobile-nav__tab" size={20} onFollow={onFollow} />
      ))}
      <Trigger
        {...menu}
        className={cn('fui-mobile-nav__tab fui-mobile-nav__more', inRest && 'is-current')}
        name={say('mobile_nav.more_pages', 'More pages')}
      >
        <Icon name="menu" size={20} />
        <span className="fui-mobile-nav__label">{say('mobile_nav.more', 'More')}</span>
      </Trigger>
    </nav>
  );
}

/** What More raises: the pages that are not in the bar. */
function RestSheet({ pages, current, onFollow, grab, search, foot, found }: BodyProps) {
  return (
    <>
      {grab}
      {search()}
      <PageList pages={split(pages).rest} current={current} onFollow={onFollow} />
      {foot()}
      {found}
    </>
  );
}

/** Peek: half way on the pages used most; drawn up, every page. */
function PeekSheet({ pages, current, onFollow, grab, search, foot, found, full, onFull }: BodyProps) {
  const { bar, rest } = split(pages);
  return (
    <>
      {grab}
      {search()}
      <nav className="fui-mobile-nav__bar fui-mobile-nav__quick" aria-label={say('mobile_nav.most_used', 'Most used')}>
        {bar.map((page) => (
          <PageLink key={page.key} page={page} current={current} className="fui-mobile-nav__q" size={22} onFollow={onFollow} />
        ))}
      </nav>
      <button type="button" className="fui-mobile-nav__all" aria-expanded={full} onClick={() => onFull(!full)}>
        <span>{say('mobile_nav.all_pages', 'All pages')}</span>
        <Icon name="chevronDown" />
      </button>
      <div className="fui-mobile-nav__rest">
        <PageList pages={rest} current={current} onFollow={onFollow} />
        {foot()}
      </div>
      {found}
    </>
  );
}

/** Full screen: every page, in large type. */
function FullScreen({ pages, current, label, onFollow, search, foot, found, onClose }: BodyProps) {
  return (
    <>
      <div className="fui-mobile-nav__head">
        <button type="button" className="fui-mobile-nav__close" aria-label={say('mobile_nav.close_menu', 'Close menu')} onClick={onClose}>
          <Icon name="x" size={20} />
        </button>
        <span className="fui-mobile-nav__title">{label}</span>
      </div>
      {search()}
      <PageList pages={pages} current={current} className="fui-mobile-nav__list--large" size={20} onFollow={onFollow} />
      {foot()}
      {found}
    </>
  );
}

function ArcButton(menu: MenuParts) {
  return (
    <Trigger {...menu} className="fui-mobile-nav__dock fui-mobile-nav__fab">
      <span className="fui-mobile-nav__fab-open"><Icon name="menu" size={22} /></span>
      <span className="fui-mobile-nav__fab-close"><Icon name="x" size={22} /></span>
    </Trigger>
  );
}

/** Thumb arc: every page fanned out round the corner button, the nearest first. */
function ThumbArc({ pages, current, onFollow, search, foot, found, card }: BodyProps) {
  const spots = arc(pages.length);
  return (
    <>
      <div ref={card} className="fui-mobile-nav__card">{search()}{foot()}{found}</div>
      <nav className="fui-mobile-nav__arc" aria-label={say('mobile_nav.pages', 'Pages')}>
        {pages.map((page, i) => (
          <PageLink
            key={page.key}
            page={page}
            current={current}
            className="fui-mobile-nav__spot"
            size={19}
            style={{ '--x': `${spots[i]!.x}px`, '--y': `${spots[i]!.y}px`, '--i': String(i) } as CSSProperties}
            onFollow={onFollow}
          />
        ))}
      </nav>
    </>
  );
}

/** Address bar: a pill naming the page that is open, which grows into the menu. */
function AddressPill({ pages, current, label, ...menu }: MenuParts) {
  const here = pages.find((page) => page.key === current);
  return (
    <Trigger {...menu} className="fui-mobile-nav__dock fui-mobile-nav__pill">
      <span className="fui-mobile-nav__where"><Icon name={here?.icon ?? 'menu'} size={18} /></span>
      <span className="fui-mobile-nav__label">{here?.label ?? label}</span>
      <Icon name="search" size={18} />
    </Trigger>
  );
}

/** What the pill grows into, its search where the pill was. */
function AddressSheet({ pages, current, onFollow, grab, search, foot, found }: BodyProps) {
  return (
    <>
      {grab}
      {foot('fui-mobile-nav__foot--top')}
      <PageList pages={pages} current={current} className="fui-mobile-nav__list--pairs" size={16} onFollow={onFollow} />
      {search(say('mobile_nav.search_or_go', 'Search or go to…'))}
      {found}
    </>
  );
}

// ---------------------------------------------------------------- the search, in the place the style has for it

interface SearchInMenuOptions extends Pick<MobileNavProps, 'search' | 'searchFrom' | 'returnFocus'> {
  kind: MobileNavStyle;
  root: HTMLElement | null;
  panel: RefObject<HTMLElement | null>;
  open: boolean;
  setOpen: (open: boolean) => void;
  /** Gives the focus back to what opened the menu. */
  restore: () => void;
}

/**
 * The search the menu holds. Pressed in the open menu, the menu becomes it and comes back as it closes. Opened from
 * outside (`fresh`), it grows straight out of the app's button, and closing it takes the menu with it, without a glimpse
 * of the pages.
 */
function useSearchInMenu({ kind, root, panel, open, setOpen, search, searchFrom, returnFocus, restore }: SearchInMenuOptions) {
  const found = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const pressed = useRef<HTMLElement | null>(null);
  const fresh = useRef(false);

  const [searching, setSearching] = useState(false);
  const [gone, setGone] = useState(false);
  const [instant, setInstant] = useState(false);   // no slide of the menu's own: it appears, or goes, where the search is

  useEffect(() => {
    if (!instant) return;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setInstant(false));
    });
    return () => cancelAnimationFrame(frame);
  }, [instant]);

  const host = kind === 'arc' ? card : panel;
  const searchPanel = { get current() { return (found.current?.firstElementChild ?? null) as HTMLElement | null; } };
  const from = () => pressed.current ?? searchFrom?.current;

  /** The open menu as it stands, laid over itself while the search morphs out of it or back into it. */
  const ghost = () => {
    const wrap = root!.cloneNode(false) as HTMLElement;
    const copy = host.current!.cloneNode(true) as HTMLElement;
    wrap.setAttribute('aria-hidden', 'true');
    wrap.inert = true;
    copy.querySelector('.fui-mobile-nav__found')?.remove();
    for (const el of copy.querySelectorAll('[id]')) el.removeAttribute('id');
    if (kind === 'arc') {
      const fan = panel.current!.cloneNode(false) as HTMLElement;
      fan.append(copy);
      wrap.append(fan);
    } else wrap.append(copy);
    root!.after(wrap);
    return wrap;
  };

  const shown = useHostedSearch(search, {
    open() {
      fresh.current = !open;
      grow({
        from: from(),
        host,
        panel: searchPanel,
        fresh: fresh.current,
        ghost: fresh.current ? null : ghost,
        show: () => {
          setSearching(true);
          setInstant(fresh.current);
          setOpen(true);
        },
      });
      found.current?.querySelector('input')?.focus({ preventScroll: true });
    },
    async close() {
      // The menu went first (a page chosen, a press beside it), and the search with it.
      if (!open) {
        pressed.current = null;
        setSearching(false);
        return;
      }
      // The dimming fades with the shrink, rather than holding at full strength until it ends and dropping in one frame.
      const dimming = fresh.current && !stillMotion() && scrim.current?.animate(
        [{ opacity: getComputedStyle(scrim.current).opacity }, { opacity: 0 }],
        { duration: 300, easing: 'ease-out', fill: 'forwards' },
      );
      await shrink({
        to: from(),
        host,
        panel: searchPanel,
        gone: fresh.current,
        ghost: fresh.current ? null : ghost,
        show: () => {
          setSearching(true);
          setGone(false);
        },
        hide: () => {
          setSearching(false);
          setInstant(fresh.current);
          setGone(fresh.current);
        },
      });
      setGone(false);
      setOpen(false);
      if (dimming) dimming.cancel();
      if (returnFocus && fresh.current) from()?.focus({ preventScroll: true });
      else if (returnFocus) restore();
      pressed.current = null;
    },
  });

  return {
    shown,
    found,
    card,
    scrim,
    className: cn(searching && 'is-searching', instant && 'is-instant', gone && 'is-gone'),
    /** The menu's own search was pressed: it is what the search grows out of. */
    press: (onSearch: (from: HTMLElement) => void) => (button: HTMLElement) => {
      pressed.current = button;
      onSearch(button);
    },
  };
}
