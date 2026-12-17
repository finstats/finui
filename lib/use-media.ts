import { useSyncExternalStore } from 'react';

/** FinUI's one width between a phone and a wider window, as its stylesheets have it. */
export const PHONE = '(max-width: 820px)';

const list = (query: string) => (typeof matchMedia === 'function' ? matchMedia(query) : null);

/** Does the window answer to a media query, now and as it changes; on a server it does not. */
export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (changed) => {
      const media = list(query);
      media?.addEventListener('change', changed);
      return () => media?.removeEventListener('change', changed);
    },
    () => !!list(query)?.matches,
    () => false,
  );
}
