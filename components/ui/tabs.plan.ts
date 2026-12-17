// FinUI: tabs, the rules that are not drawing: where the keys move between tabs: the arrows to the next or the one
// before (round at the ends), Home and End to the ends, a tab that is off stepped over. Pure, so a test reads it.

/** The tab the key moves to from `at`, among tabs whose `off` says which are unavailable; null for a key that does not move. */
export function nextTab(at: number, key: string, off: boolean[]): number | null {
  const count = off.length;
  /** The first available one from `from` on, going `dir`, or `at` when there is none. */
  const walk = (from: number, dir: 1 | -1) => {
    for (let k = 0; k < count; k++) {
      const i = (from + dir * k + count * count) % count;
      if (!off[i]) return i;
    }
    return at;
  };
  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown': return walk(at + 1, 1);
    case 'ArrowLeft':
    case 'ArrowUp': return walk(at - 1, -1);
    case 'Home': return walk(0, 1);
    case 'End': return walk(count - 1, -1);
    default: return null;
  }
}
