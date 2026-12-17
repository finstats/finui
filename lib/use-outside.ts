import { useLayoutEffect, type RefObject } from 'react';

/** While `active`, calls `leave` when anything outside `inside` is pressed: how a list or a box that floats closes. */
export function useOutside(inside: RefObject<HTMLElement | null>, active: boolean, leave: () => void): void {
  // No dependencies: the listener always calls the `leave` of the last render.
  useLayoutEffect(() => {
    if (!active) return;
    const pressed = (event: PointerEvent) => {
      if (!inside.current?.contains(event.target as Node)) leave();
    };
    document.addEventListener('pointerdown', pressed, true);
    return () => document.removeEventListener('pointerdown', pressed, true);
  });
}
