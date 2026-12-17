// FinUI: otp, the rules that are not drawing: a code typed or pasted into a row of boxes: one character a box, from the
// box it went into, keeping only what a box takes (digits, unless told otherwise). Pure; tested in FinUI's repository.

/** The boxes after `text` arrives at box `at`. What does not fit is dropped. */
export function spread(boxes: string[], at: number, text: string, length = boxes.length, allowed = /[0-9]/): string[] {
  const filled = Array.from({ length }, (_, i) => boxes[i] ?? '');
  let i = at;
  for (const character of text) {
    if (i >= length) break;
    if (allowed.test(character)) filled[i++] = character;
  }
  return filled;
}
