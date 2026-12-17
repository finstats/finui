const STEPS: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/** Where an arrow key goes along a row of choices: 1 on, -1 back, 0 for any other key. */
export const arrowStep = (key: string): number => STEPS[key] ?? 0;
