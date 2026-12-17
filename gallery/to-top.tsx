import { ToTop } from '@/components/ui/to-top';
import type { Corner } from '@/components/ui/to-top.plan';
import type { Meta } from './meta';

const KEPT: Record<string, Corner[]> = { none: [], bar: [{ bottom: 26 }], tabs: [{ bottom: 64 }], arc: [{ bottom: 72 }] };

export const meta: Meta = {
  name: 'to-top',
  purpose: 'Takes a long page back to its top from wherever it has been scrolled to.',
  use: 'Once, in the frame of an app whose pages run long. Tell it what keeps the bottom-right corner (the menus’ cornerOf, a status bar), and it rests clear of them.',
  avoid: 'Short pages: it never shows. More than one on a screen. Inside something that scrolls on its own: it follows the window.',
  variants: ['clear of a dock, a tab bar, a thumb arc’s button, a status bar or a menu on the right'],
  states: ['hidden near the top', 'shown once scrolled past after', 'a jump rather than a glide with reduced motion or Motion: Off'],
  a11y: 'A button named by its label (aria-label and a tooltip). Hidden, it is out of the tab order and out of the accessibility tree.',
  props: {
    ToTop: {
      label: "'Scroll to top'",
      after: 'How far down the page must be before it shows: 400 px',
      kept: '[{ bottom, right }]: what keeps a part of the corner, in px',
      onTop: 'The page has been sent up: move the focus, say',
    },
    'rest(kept, gap) in to-top.plan.ts': { '': 'Where it rests, in px from the bottom and the right: gap (16) beyond the most anything keeps' },
  },
  playground: {
    controls: [
      { key: 'kept', label: 'Corner', choices: [['none', 'Nothing there'], ['bar', 'A status bar'], ['tabs', 'A tab bar'], ['arc', 'A thumb arc’s button']] },
    ],
    // Shown without a scroll, in a window's corner drawn small.
    render: ({ kept }) => <div className="fui-to-top__stage"><ToTop kept={KEPT[kept]} className="is-shown fui-to-top--demo" /></div>,
  },
};
