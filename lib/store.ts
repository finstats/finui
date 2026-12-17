// FinUI: a value that lives outside every component, for what may be called from anywhere (a toast, a tooltip) and is
// drawn in one place.

import { useSyncExternalStore } from 'react';

export interface Store<T> {
  get(): T;
  set(value: T): void;
  /** The value, in a component that is drawn again when it changes. */
  use(): T;
}

export function createStore<T>(value: T): Store<T> {
  const listeners = new Set<() => void>();
  const get = () => value;
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  };

  return {
    get,
    set(next) {
      value = next;
      for (const listener of listeners) listener();
    },
    use: () => useSyncExternalStore(subscribe, get, get),
  };
}
