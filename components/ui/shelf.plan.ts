// FinUI: shelf, the rules that are not drawing: where one glide of a shelf goes (a page of whole cards on or back,
// never past its ends) and whether it is at an end. Pure; tested in FinUI's repository.

export interface Box {
  /** What is seen of the row, and all of it. */
  width: number;
  scrollWidth: number;
  /** A card and the gap after it. */
  card: number;
}

/** Where a glide from `scrollLeft` goes: on (1) or back (-1). */
export function target(scrollLeft: number, direction: 1 | -1, box: Box): number {
  const page = Math.max(1, Math.floor(box.width / box.card)) * box.card;
  const max = box.scrollWidth - box.width;
  return Math.max(0, Math.min(max, scrollLeft + direction * page));
}

/** Is the shelf at its start, at its end? A pixel short counts as there. */
export function ends(scrollLeft: number, box: Box): { start: boolean; end: boolean } {
  return { start: scrollLeft <= 1, end: scrollLeft >= box.scrollWidth - box.width - 1 };
}
