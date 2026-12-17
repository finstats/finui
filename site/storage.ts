// A choice kept in this browser. Storage may be refused (a private window, a strict setting): then nothing is kept.

export function kept(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}

/** Keeps `value`; null forgets it. */
export function keep(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch { /* not kept */ }
}
