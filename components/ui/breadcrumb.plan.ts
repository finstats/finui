// FinUI: breadcrumb, the rules that are not drawing: a long trail keeps its first place and its last ones, and the rest
// wait behind one ellipsis (null). Pure, so a test reads it.

/** `items` kept to `max` places: the first, null for the ones left out, the last max − 2. */
export const collapse = <T>(items: T[], max = 4): (T | null)[] =>
  items.length <= max ? [...items] : [items[0]!, null, ...items.slice(items.length - (max - 2))];
