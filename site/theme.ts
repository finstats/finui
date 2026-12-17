// The theme of the page itself, kept in this browser. The gallery and FinUI create share it: one choice for both.

import { useLayoutEffect, useState, useSyncExternalStore } from 'react';
import { keep, kept } from './storage';

export type Scheme = 'light' | 'dark';
export type ThemeChoice = Scheme | 'device';

const KEY = 'finui.theme';
const deviceIsDark = matchMedia('(prefers-color-scheme: dark)');
const onDeviceChange = (changed: () => void) => {
  deviceIsDark.addEventListener('change', changed);
  return () => deviceIsDark.removeEventListener('change', changed);
};
const isScheme = (value: string | null): value is Scheme => value === 'light' || value === 'dark';

/** What was chosen, how to choose, and the theme the page is in now (the device's when it was left to it). */
export function useTheme() {
  const [choice, setChoice] = useState<ThemeChoice>(() => {
    const stored = kept(KEY);
    return isScheme(stored) ? stored : 'device';
  });
  const dark = useSyncExternalStore(onDeviceChange, () => deviceIsDark.matches);
  const scheme: Scheme = choice === 'device' ? (dark ? 'dark' : 'light') : choice;

  useLayoutEffect(() => {
    if (choice === 'device') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = choice;
    keep(KEY, choice === 'device' ? null : choice);
  }, [choice]);

  return { choice, scheme, choose: setChoice };
}
