// FinUI: number-stepper, the rules that are not drawing: a value kept inside its ends, a step up or down, and what was
// typed read as a number (a comma as a point, as half the world writes one). Pure; tested in FinUI's repository.

export interface Ends { min?: number; max?: number }

export const clamp = (value: number, { min = -Infinity, max = Infinity }: Ends = {}): number => Math.min(max, Math.max(min, value));

/** `value` moved `direction` steps (1 up, -1 down), inside its ends. */
export function stepBy(value: number, direction: number, { step = 1, ...ends }: Ends & { step?: number }): number {
  const decimals = String(step).split('.')[1]?.length ?? 0;
  return Number(clamp(value + direction * step, ends).toFixed(Math.min(10, decimals)));
}

/** What was typed, as a number; null when it is none. */
export function parseNumber(text: string): number | null {
  const plain = text.replace(/\s/g, '').replace(',', '.');
  return /^-?\d*\.?\d+$/.test(plain) ? Number(plain) : null;
}
