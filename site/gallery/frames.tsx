import { useState, type ReactNode } from 'react';
import { Segmented } from '@/components/ui/segmented';
import { ThemeFrame } from '@/components/ui/theme-frame';
import { cn } from '@/lib/cn';
import { keep, kept } from '../storage';
import type { Scheme } from '../theme';

// Where an example is drawn: in the page's own theme (one example, as large as the screen allows), both themes side by
// side, or at a phone's width. The choice is the browser's, kept like the theme.
const VIEWS = [
  { value: 'page', label: 'Page theme' },
  { value: 'both', label: 'Both themes' },
  { value: 'phone', label: '360 px' },
] as const;
export type View = (typeof VIEWS)[number]['value'];

const KEY = 'finui.view';

export function useView(): [View, (view: View) => void] {
  const [view, setView] = useState<View>(() => VIEWS.find((v) => v.value === kept(KEY))?.value ?? 'page');
  return [view, (next) => {
    keep(KEY, next);
    setView(next);
  }];
}

export function ViewSwitch({ view, onView }: { view: View; onView: (view: View) => void }) {
  return <Segmented label="Where the example is drawn" size="sm" options={[...VIEWS]} value={view} onChange={onView} />;
}

function Frame({ scheme, phone, children }: { scheme: Scheme; phone?: boolean; children: ReactNode }) {
  return <ThemeFrame scheme={scheme} phone={phone} className={cn('demo-frame', `is-${scheme}`, phone && 'is-phone')}>{children}</ThemeFrame>;
}

/** What it holds, drawn as `view` says; `scheme` is the page's. */
export function Frames({ view, scheme, children }: { view: View; scheme: Scheme; children: ReactNode }) {
  return (
    <div className={`demo-frames is-${view}`}>
      {view === 'both'
        ? <><Frame scheme="light">{children}</Frame><Frame scheme="dark">{children}</Frame></>
        : <Frame scheme={scheme} phone={view === 'phone'}>{children}</Frame>}
    </div>
  );
}
