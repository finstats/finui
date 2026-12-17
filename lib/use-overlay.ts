// FinUI: what everything that opens over a page has in common (a dialog, a sheet, a menu, a popover): which one the
// keyboard belongs to, where the focus goes back to, a page that does not scroll behind it, and a moment to leave in.

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]';

/** Everything in (and including) `roots` that Tab stops at, in order. */
function tabStops(roots: (HTMLElement | null)[]): HTMLElement[] {
  const all = roots.flatMap((root) => (root ? [root, ...root.querySelectorAll<HTMLElement>(FOCUSABLE)] : []));
  return [...new Set(all)]
    .filter((el) => el.matches(FOCUSABLE) && el.tabIndex >= 0 && el.getClientRects().length > 0);
}

/** Tab at the end of what is open goes round to its start, and Shift+Tab the other way. */
function keepTabInside(event: KeyboardEvent, roots: (HTMLElement | null)[]) {
  const stops = tabStops(roots);
  if (!stops.length) return;
  const at = stops.indexOf(event.target as HTMLElement);
  const past = event.shiftKey ? at <= 0 : at === -1 || at === stops.length - 1;
  if (!past) return;
  event.preventDefault();
  stops[event.shiftKey ? stops.length - 1 : 0]!.focus();
}

interface Layer {
  /** What is open. More than one when its controls stand in several places (a menu and its bar). */
  parts: RefObject<HTMLElement | null>[];
  /** Esc was pressed. Without one the key goes on to the page. */
  onEscape?: (() => void) | null;
  /** Tab stays inside it. */
  trap?: boolean;
}

/** What is open, the one on top last, and what listens to the keyboard for all of them. */
interface Stack {
  layers: RefObject<Layer>[];
  listen: (event: Event) => void;
}

// One for the page, and one for each frame that holds overlays of its own.
const stacks = new Map<Window | HTMLElement, Stack>();

function onKeyDown(event: KeyboardEvent, layers: RefObject<Layer>[]) {
  if (event.key !== 'Escape' && event.key !== 'Tab') return;
  const top = layers[layers.length - 1]!.current;

  // A dialog that is not FinUI's has the focus: the key is its own.
  const dialog = event.target instanceof Element && event.target.closest('[aria-modal="true"]');
  const ours = (layer: RefObject<Layer>) => layer.current.parts.some((part) => part.current?.contains(dialog as Element));
  if (dialog && !layers.some(ours)) return;

  if (event.key === 'Tab') {
    if (top.trap) keepTabInside(event, top.parts.map((part) => part.current));
  } else if (top.onEscape) {
    event.preventDefault();
    event.stopPropagation();
    top.onEscape();
  }
}

function join(root: Window | HTMLElement, layer: RefObject<Layer>) {
  let stack = stacks.get(root);
  if (!stack) {
    const layers: RefObject<Layer>[] = [];
    stack = { layers, listen: (event) => onKeyDown(event as KeyboardEvent, layers) };
    stacks.set(root, stack);
    // On its way in, before anything on the page has heard the key.
    root.addEventListener('keydown', stack.listen, true);
  }
  stack.layers.push(layer);
}

function leave(root: Window | HTMLElement, layer: RefObject<Layer>) {
  const { layers, listen } = stacks.get(root)!;
  layers.splice(layers.indexOf(layer), 1);
  if (layers.length) return;
  root.removeEventListener('keydown', listen, true);
  stacks.delete(root);
}

/**
 * The keyboard, while `open`. Overlays stack: only the one on top answers a key, and its Esc goes no further, so neither
 * what is under it nor the page behind steps back with it. `within` an element (null while there is none yet), it hears
 * only the keys pressed in there.
 */
export function useLayer(open: boolean, layer: Layer, within?: HTMLElement | null) {
  const latest = useRef(layer);
  useLayoutEffect(() => {
    latest.current = layer;
  });

  useLayoutEffect(() => {
    const root = within === undefined ? window : within;
    if (!open || !root) return;
    join(root, latest);
    return () => leave(root, latest);
  }, [open, within]);
}

/**
 * What had the focus when this was first drawn gets it back when `open` ends, unless something else has taken it
 * meanwhile. Call it in a component that is there only while the overlay is.
 */
export function useFocusReturn(open: boolean, panel: RefObject<HTMLElement | null>) {
  const [opener] = useState(() => document.activeElement);
  const given = useRef(false);

  const giveBack = () => {
    if (given.current) return;
    given.current = true;
    const at = document.activeElement;
    const taken = at && at !== document.body && !panel.current?.contains(at);
    if (!taken && opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
  };

  useLayoutEffect(() => {
    if (!open) giveBack();
  }, [open]);

  useLayoutEffect(() => {
    given.current = false;
    return giveBack;
  }, []);
}

const locks = new Map<string, number>();

/** The page behind does not scroll while `locked`: `className` is on <html> for as long as anything asks for it. */
export function useScrollLock(locked: boolean, className: string) {
  useLayoutEffect(() => {
    if (!locked) return;
    locks.set(className, (locks.get(className) ?? 0) + 1);
    document.documentElement.classList.add(className);
    return () => {
      const left = locks.get(className)! - 1;
      locks.set(className, left);
      if (!left) document.documentElement.classList.remove(className);
    };
  }, [locked, className]);
}

/**
 * Something that takes a moment to leave: `shown` is `value` while there is one, and then the last one (`leaving`) for
 * `ms`, or until `gone()` is called. So a dialog still says what it said while it fades.
 */
export function usePresence<T>(value: T | null, ms?: number) {
  const last = useRef(value);
  const [here, setHere] = useState(value !== null);
  const leaving = value === null && here;

  useLayoutEffect(() => {
    if (value === null) return;
    last.current = value;
    setHere(true);
  });

  useEffect(() => {
    if (!leaving || ms === undefined) return;
    const timer = setTimeout(() => setHere(false), ms);
    return () => clearTimeout(timer);
  }, [leaving, ms]);

  return { shown: value ?? (here ? last.current : null), leaving, gone: () => setHere(false) };
}

/** Does this person want things still? Asked when something is about to move; on a server nothing does. */
export const stillMotion = () => typeof matchMedia !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches;
