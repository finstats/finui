// FinUI: steps, the rules that are not drawing: which steps of a wizard can be gone to (back to any done, forward only
// to the next once this one is done) and what each step is now. Pure; tested in FinUI's repository.

/** Can step `i` be gone to from `current`, with `done` the steps finished? */
export function reachable(i: number, current: number, done: number[]): boolean {
  if (i <= current) return i === current || done.includes(i);
  return i === current + 1 && done.includes(current);
}

export function stateOf(i: number, current: number, done: number[]): 'done' | 'current' | 'later' {
  if (i === current) return 'current';
  return done.includes(i) ? 'done' : 'later';
}
