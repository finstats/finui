// FinUI: toast, the rules that are not drawing: how long a message stays (long enough to read; longer when it offers
// something to do; until closed when asked) and which are shown when several arrive. Pure, so a test reads them.

/** How many milliseconds a toast stays. */
export function lifetime({ text, action, sticky }: { text: string; action?: string | null; sticky?: boolean }): number {
  if (sticky) return Infinity;
  const reading = Math.min(10000, Math.max(4000, 2000 + text.length * 55));
  return action ? Math.max(7000, reading) : reading;
}

/** The toasts on screen out of `list` (oldest first): the newest `max`, newest first. */
export const shown = <T>(list: T[], max = 3): T[] => list.slice(-max).reverse();
