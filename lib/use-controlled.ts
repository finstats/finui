import { useState } from 'react';

/**
 * A value its parent holds (`value` with `onChange`), or, with no `value`, one the component holds itself from `initial`
 * on. `None` is what it may be before anything is chosen (null or undefined), which it is never set to.
 */
export function useControlled<T, None = never>(
  value: T | None | undefined,
  initial: T | None,
  onChange?: (next: T) => void,
): [T | None, (next: T) => void] {
  const [own, setOwn] = useState(initial);
  const held = value !== undefined;

  const set = (next: T) => {
    if (!held) setOwn(() => next);
    onChange?.(next);
  };
  return [held ? value : own, set];
}
