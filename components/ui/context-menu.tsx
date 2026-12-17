import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import type { IconName } from '../../lib/icons';
import { stillMotion, useLayer, usePresence } from '../../lib/use-overlay';
import { edge, held, LONG_PRESS_MS, place, step, typeahead, type Point } from './context-menu.plan';
import { Icon } from './icon';

export interface MenuAction {
  label: string;
  icon?: IconName | null;
  /** Said quietly at the end of the row: a shortcut. */
  hint?: string;
  danger?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
  /** A real link, so a middle-click and the status bar's address work on it as on any other. */
  href?: string;
  newTab?: boolean;
  /** What it turns out to be: it is drawn waiting until that is known, and goes when there is nothing (null). */
  later?: Promise<MenuAction | null>;
  separator?: undefined;
}

/** A line between two groups of items. */
export interface MenuSeparator {
  separator: true;
  hidden?: boolean;
}

export type MenuItem = MenuAction | MenuSeparator;

/** A menu to open. */
export interface MenuRequest {
  /** What is not there (null, false) is left out, so an item can be written behind a condition. */
  items: (MenuItem | null | undefined | false)[];
  /** The point it opens at, in the window's coordinates. */
  at: Point;
  /** What it was opened from: it gets the focus back, and the menu follows it when the page scrolls. */
  from?: HTMLElement | null;
  /** Its name for a screen reader. */
  label?: string;
}

interface Closing {
  /** The focus goes back to what it was opened from: Esc, Tab, a choice. */
  restore?: boolean;
  /** Gone at once, without folding. */
  instant?: boolean;
}

// Out of the point it is quick and lands softly (the search's sheet curve); back into it quicker still.
const GROW = { duration: 190, easing: 'cubic-bezier(.32,.72,0,1)' };
const FOLD = { duration: 120, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' } as const;
const ROW_IN = [{ opacity: 0, transform: 'translateY(-3px)' }, { opacity: 1, transform: 'none' }];
const ROW_MS = 160;
/** Each row comes in a little after the one above it. */
const rowDelay = (index: number) => 25 + index * 18;
/** Letters typed closer together than this are one word. */
const TYPING_MS = 600;

// One menu at a time, wherever it was opened from: how to close the one on screen.
let closeCurrent: ((how: Closing) => void) | null = null;

/** Is a menu on screen? */
export const menuOpen = () => !!closeCurrent;

/** Close the menu on screen, whoever opened it (the page under it is going, say). */
export function closeMenu(how: Closing = {}) {
  closeCurrent?.(how);
}

/** A line divides two things or none: an item left out may have put two together, or one at an end. */
function tidy(items: MenuRequest['items']): MenuItem[] {
  const there = items.filter((item) => !!item);
  return there.filter((item, i) => !(item.separator && (i === 0 || i === there.length - 1 || there[i - 1]!.separator)));
}

// Each time a menu opens it is a new one, even when the last is still folding away.
const serials = new WeakMap<MenuRequest, number>();
let opened = 0;
function serial(menu: MenuRequest) {
  if (!serials.has(menu)) serials.set(menu, ++opened);
  return serials.get(menu);
}

export interface MenuProps {
  /** The menu to show, or null for none. Keep one request for as long as that menu is open. */
  menu: MenuRequest | null;
  /** It is closing, however it went. */
  onClose: () => void;
}

/** A menu that grows out of a point and folds back into it: what a context menu and a dropdown menu open. */
export function Menu({ menu, onClose }: MenuProps) {
  const { shown, leaving, gone } = usePresence(menu, FOLD.duration);
  return shown && createPortal(
    <MenuPanel key={serial(shown)} {...shown} leaving={leaving} onClose={onClose} onGone={gone} />,
    document.body,
  );
}

/** The items, each that has yet to learn what it is (`later`) taking its place when it knows, or leaving it. */
function useItems(given: MenuRequest['items']) {
  const [items, setItems] = useState(() => tidy(given));
  /** The places of those that have learnt it since this was last drawn. */
  const arrived = useRef<number[]>([]);

  useEffect(() => {
    let there = true;
    const settle = (i: number, item: MenuItem) => {
      if (!there) return;
      arrived.current.push(i);
      setItems((now) => now.with(i, item));
    };
    items.forEach((item, i) => {
      if (item.separator || !item.later) return;
      const unknown = { ...item, later: undefined, disabled: true };
      item.later.then((ready) => settle(i, ready ?? { separator: true, hidden: true }), () => settle(i, unknown));
    });
    return () => {
      there = false;
    };
  }, []);

  return { items, arrived };
}

/** What closes a menu from outside it: another menu, a press elsewhere, the window changing under it. */
function useDismissal(open: boolean, panel: RefObject<HTMLElement | null>, close: (how: Closing) => void) {
  const latest = useRef(close);
  useLayoutEffect(() => {
    latest.current = close;
  });

  useLayoutEffect(() => {
    if (!open) return;
    closeCurrent?.({ instant: true });
    const mine = (how: Closing) => latest.current(how);
    closeCurrent = mine;

    const outside = (event: PointerEvent) => {
      if (!panel.current?.contains(event.target as Node)) mine({});
    };
    const gone = () => mine({ instant: true });
    document.addEventListener('pointerdown', outside, true);
    window.addEventListener('blur', gone);
    window.addEventListener('resize', gone);
    return () => {
      if (closeCurrent === mine) closeCurrent = null;
      document.removeEventListener('pointerdown', outside, true);
      window.removeEventListener('blur', gone);
      window.removeEventListener('resize', gone);
    };
  }, [open]);
}

/**
 * A scroll carries the menu with the thing it belongs to (a smooth scroll still under way when it opened, a row scrolled
 * by its arrows, the page by a wheel), and only once that thing has left the screen does the menu go. Closing at any
 * scroll shut a menu opened from the keyboard in the same frame, as the focus scrolled it into view.
 */
function useFollow(open: boolean, panel: RefObject<HTMLElement | null>, from?: HTMLElement | null) {
  useLayoutEffect(() => {
    if (!open) return;
    const start = from?.isConnected ? from.getBoundingClientRect() : null;
    let frame = 0;

    const follow = () => {
      frame = 0;
      if (!start || !from || !panel.current) return;
      const now = from.getBoundingClientRect();
      const offScreen = now.bottom < 0 || now.top > innerHeight || now.right < 0 || now.left > innerWidth;
      if (offScreen || !from.isConnected) closeMenu({ instant: true });
      else panel.current.style.translate = `${Math.round(now.left - start.left)}px ${Math.round(now.top - start.top)}px`;
    };
    const scrolled = (event: Event) => {
      if (panel.current?.contains(event.target as Node)) return;
      if (start) frame ||= requestAnimationFrame(follow);
      else closeMenu({ instant: true });
    };

    window.addEventListener('scroll', scrolled, true);
    return () => {
      window.removeEventListener('scroll', scrolled, true);
      cancelAnimationFrame(frame);
    };
  }, [open]);
}

type MenuPanelProps = MenuRequest & { leaving: boolean; onClose: () => void; onGone: () => void };

function MenuPanel({ items: given, at, from, label, leaving, onClose, onGone }: MenuPanelProps) {
  const { items, arrived } = useItems(given);
  const panel = useRef<HTMLDivElement>(null);
  const index = useRef(-1);
  const typed = useRef({ text: '', at: 0 });
  const openedAt = useRef(performance.now());
  const instant = useRef(false);
  const open = !leaving;

  const rowAt = (i: number) => panel.current?.children[i] as HTMLElement | undefined;
  const focus = (i: number) => {
    if (i < 0) return;
    index.current = i;
    rowAt(i)?.focus({ preventScroll: true });
  };

  const close = ({ restore = false, instant: now = false }: Closing = {}) => {
    if (leaving) return;
    instant.current = now;
    closeCurrent = null;
    onClose();
    if (restore && from?.isConnected) from.focus({ preventScroll: true });
  };

  useLayer(open, { parts: [panel], onEscape: () => close({ restore: true }) });

  // Beside its point, the first item focused, and growing out of it.
  useLayoutEffect(() => {
    const el = panel.current!;
    const view = { w: document.documentElement.clientWidth, h: document.documentElement.clientHeight };
    const spot = place(at, { w: el.offsetWidth, h: el.offsetHeight }, view);
    Object.assign(el.style, { left: `${spot.left}px`, top: `${spot.top}px`, transformOrigin: spot.origin });
    focus(edge(items, 'first'));
    if (stillMotion()) return;
    el.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], GROW);
    [...el.children].forEach((row, i) => {
      row.animate(ROW_IN, { duration: ROW_MS, delay: rowDelay(i), easing: 'ease-out', fill: 'backwards' });
    });
  }, []);

  useLayoutEffect(() => {
    if (!leaving) return;
    if (instant.current || stillMotion()) onGone();
    else panel.current!.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(.6)', opacity: 0 }], FOLD);
  }, [leaving]);

  useDismissal(open, panel, close);
  useFollow(open, panel, from);

  // Known while the rows are still coming in: it comes in with them, not ahead of them.
  useLayoutEffect(() => {
    for (const i of arrived.current.splice(0)) {
      if (index.current === i) focus(i);
      const left = rowDelay(i) + ROW_MS - (performance.now() - openedAt.current);
      if (left <= 0 || stillMotion()) continue;
      rowAt(i)?.animate(ROW_IN, {
        duration: Math.min(ROW_MS, left),
        delay: Math.max(0, left - ROW_MS),
        easing: 'ease-out',
        fill: 'backwards',
      });
    }
  }, [items]);

  const choose = (item: MenuAction, event: MouseEvent) => {
    // A link follows itself; the menu goes once the click has been seen by whoever routes it.
    if (!item.href || item.disabled || item.later) event.preventDefault();
    if (item.disabled || item.later) return;
    close({ restore: !item.href || item.newTab });
    item.onSelect?.();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const { key } = event;
    if (key === 'Tab') {
      event.preventDefault();
      close({ restore: true });
    } else if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault();
      focus(step(items, index.current, key === 'ArrowDown' ? 1 : -1));
    } else if (key === 'Home' || key === 'End') {
      event.preventDefault();
      focus(edge(items, key === 'End' ? 'last' : 'first'));
    } else if (key === ' ') {
      // A button answers Enter and Space with a click of its own; a link does not answer the space bar.
      event.preventDefault();
      rowAt(index.current)?.click();
    } else if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      const now = Date.now();
      const text = now - typed.current.at < TYPING_MS ? typed.current.text + key : key;
      typed.current = { text, at: now };
      focus(typeahead(items, text.length > 1 ? index.current - 1 : index.current, text));
    }
  };

  return (
    <div
      ref={panel}
      className="fui-context-menu"
      role="menu"
      aria-label={label ?? say('context_menu.label', 'Actions')}
      style={leaving ? { pointerEvents: 'none' } : undefined}
      onKeyDown={onKeyDown}
      onContextMenu={(event) => event.preventDefault()}
    >
      {items.map((item, i) => (
        // Under the pointer is where the keys go on from, as in any menu.
        <Row key={i} item={item} index={i} onChoose={choose} onPoint={() => i !== index.current && focus(i)} />
      ))}
    </div>
  );
}

interface RowProps {
  item: MenuItem;
  index: number;
  onChoose?: (item: MenuAction, event: MouseEvent) => void;
  onPoint?: () => void;
}

function Row({ item, index, onChoose, onPoint }: RowProps) {
  if (item.separator) return <div className="fui-context-menu__separator" role="separator" hidden={item.hidden} />;

  const row = {
    className: cn('fui-context-menu__item', item.danger && 'fui-context-menu__item--danger', item.later && 'is-waiting'),
    role: 'menuitem',
    tabIndex: -1,
    'data-i': index,
    'aria-disabled': item.disabled || undefined,
    onClick: (event: MouseEvent) => onChoose?.(item, event),
    onPointerMove: item.disabled ? undefined : onPoint,
  };
  const inner = (
    <>
      {item.icon ? <Icon name={item.icon} size={15} /> : <span className="fui-context-menu__no-icon" aria-hidden="true" />}
      <span className="fui-context-menu__label">{item.label}</span>
      {item.hint && <span className="fui-context-menu__hint">{item.hint}</span>}
    </>
  );

  if (!item.href || item.disabled) return <button {...row} type="button">{inner}</button>;
  const tab = item.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : undefined;
  return <a {...row} {...tab} href={item.href}>{inner}</a>;
}

export interface MenuCardProps {
  label: string;
  items: MenuRequest['items'];
}

/** A menu as it looks open, held in place in a page. */
export function MenuCard({ label, items }: MenuCardProps) {
  return (
    <div className="fui-context-menu fui-context-menu--held" role="menu" aria-label={label}>
      {tidy(items).map((item, i) => <Row key={i} item={item} index={i} />)}
    </div>
  );
}

export interface ContextMenuProps {
  /**
   * What the element pressed offers, or null for the browser's own menu (text in a field, a picture to save). `from` is
   * the thing it belongs to: the element pressed, unless told otherwise.
   */
  resolve: (target: Element) => Pick<MenuRequest, 'items' | 'from' | 'label'> | null;
  /** Where it answers. Without it, the whole document: an app draws one, and every link on every page has a menu. */
  within?: RefObject<HTMLElement | null>;
}

/** Where the keyboard opens the menu of an element: by its lower left corner. */
function pointOf(el: Element): Point {
  const box = el.getBoundingClientRect();
  return { x: Math.round(box.left + Math.min(16, box.width / 2)), y: Math.round(box.bottom - Math.min(6, box.height / 2)) };
}

/**
 * What can be done to the thing under the pointer. A right-click, a long-press on a touch screen, or the keyboard's menu
 * key (Shift+F10) opens it; Shift with a right-click is left to the browser, whose own menu is still a click away.
 */
export function ContextMenu({ resolve, within }: ContextMenuProps) {
  const [menu, setMenu] = useState<MenuRequest | null>(null);
  const latest = useRef(resolve);
  useLayoutEffect(() => {
    latest.current = resolve;
  });

  useEffect(() => {
    const root = (within?.current ?? document) as HTMLElement;
    const stop = new AbortController();
    let press: { start: Point; at: number; now: Point; timer: ReturnType<typeof setTimeout> } | null = null;
    let pressedAt = 0, keyedAt = 0, swallowing = 0;

    const show = (target: EventTarget | null, point: Point | null) => {
      const found = target instanceof Element && latest.current(target);
      if (!found) return false;
      setMenu({ ...found, at: point ?? pointOf(found.from ?? target) });
      return true;
    };
    const drifted = (ms: number) => !held({ ms, dx: press!.now.x - press!.start.x, dy: press!.now.y - press!.start.y });

    root.addEventListener('contextmenu', (event) => {
      if (event.shiftKey) return;
      // A long-press or a key has opened it already: Android sends this too after a long-press, and a browser may after
      // the menu key, at about the same moment.
      if (menuOpen() && Date.now() - Math.max(pressedAt, keyedAt) < 800) {
        event.preventDefault();
        return;
      }
      // From the keyboard there is no pointer: it opens at the element that has the focus.
      const keyboard = event.button !== 2 && event.clientX === 0 && event.clientY === 0;
      if (show(event.target, keyboard ? null : { x: event.clientX, y: event.clientY })) event.preventDefault();
    }, { signal: stop.signal });

    root.addEventListener('keydown', (event) => {
      const asked = event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey);
      if (!asked || event.ctrlKey || event.metaKey || event.altKey || !show(event.target, null)) return;
      event.preventDefault();
      keyedAt = Date.now();
    }, { signal: stop.signal });

    root.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'touch' || !event.isPrimary) return;
      clearTimeout(press?.timer);
      const start = { x: event.clientX, y: event.clientY }, { target } = event;
      const timer = setTimeout(() => {
        if (!press || drifted(performance.now() - press.at) || !show(target, start)) return;
        pressedAt = swallowing = Date.now();
      }, LONG_PRESS_MS);
      press = { start, at: performance.now(), now: start, timer };
    }, { signal: stop.signal, passive: true });

    root.addEventListener('pointermove', (event) => {
      if (!press || event.pointerType !== 'touch') return;
      press.now = { x: event.clientX, y: event.clientY };
      if (!drifted(Infinity)) return;
      clearTimeout(press.timer);
      press = null;
    }, { signal: stop.signal, passive: true });

    const lift = () => clearTimeout(press?.timer);
    root.addEventListener('pointerup', lift, { signal: stop.signal, passive: true });
    root.addEventListener('pointercancel', lift, { signal: stop.signal, passive: true });

    // Lifting the finger after a long-press is not a tap on what was held.
    root.addEventListener('click', (event) => {
      const inMenu = event.target instanceof Element && event.target.closest('.fui-context-menu');
      if (inMenu || Date.now() - swallowing >= 900) return;
      event.preventDefault();
      event.stopPropagation();
      swallowing = 0;
    }, { signal: stop.signal, capture: true });

    return () => {
      lift();
      stop.abort();
    };
  }, [within]);

  return <Menu menu={menu} onClose={() => setMenu(null)} />;
}
