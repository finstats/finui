// FinUI: a menu that holds an app's search (desktop-nav, mobile-nav). The app hands it a <SearchPanel> and takes it away
// again; in between, the search grows out of the menu and closes back into it.

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { usePresence } from './use-overlay';

/**
 * What to draw in the menu's place for a search: `search`, and once the app has taken it away the last one, until `close`
 * has played it out. `open` is called as one comes. Both may draw at once (flushSync): they are called after the render
 * that asked for them and before the browser paints, and never one while the other is under way.
 */
export function useHostedSearch(search: ReactNode, motion: { open: () => void; close: () => Promise<void> }): ReactNode {
  const here = !!search;
  const { shown, gone } = usePresence(here ? search : null);
  const latest = useRef({ here, motion });
  const played = useRef(false);
  const turn = useRef(Promise.resolve());

  useLayoutEffect(() => {
    latest.current = { here, motion };
  });

  useLayoutEffect(() => {
    if (here === played.current) return;
    played.current = here;
    turn.current = turn.current.then(async () => {
      if (here) return latest.current.motion.open();
      await latest.current.motion.close();
      if (!latest.current.here) gone();
    });
  }, [here]);

  return shown;
}

/** Gives the focus back without a fuss: no tooltip pops up on `el` until it is pointed at or reached again. */
export function focusQuietly(el: HTMLElement) {
  el.dataset.quiet = '';
  const loud = () => {
    delete el.dataset.quiet;
    el.removeEventListener('blur', loud);
    el.removeEventListener('pointerenter', loud);
  };
  el.addEventListener('blur', loud);
  el.addEventListener('pointerenter', loud);
  el.focus({ preventScroll: true });
}
