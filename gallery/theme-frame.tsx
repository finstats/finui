import { Button } from '@/components/ui/button';
import { ThemeFrame } from '@/components/ui/theme-frame';
import type { Meta } from './meta';

export const meta: Meta = {
  name: 'theme-frame',
  purpose: 'Draws what it holds in one theme, whatever the page around it is in, or at a phone’s width.',
  use: 'Showing something in a theme the page is not in: examples side by side in light and dark, a look being tried, a screen at 360 px.',
  avoid: 'A card: a frame has no heading and holds nothing of the page’s own. A frame inside a frame.',
  variants: ['light', 'dark', 'the page’s theme', 'at a phone’s width'],
  states: [],
  a11y: 'A plain box: what it holds keeps its own roles. Colour scheme only, so contrast is the theme’s own.',
  props: {
    ThemeFrame: {
      scheme: "'light' | 'dark'; without it the page's own",
      phone: 'At a phone’s width, 360 px',
      '...props': 'Everything a <div> takes',
    },
  },
  playground: {
    controls: [
      { key: 'scheme', label: 'Theme', choices: [['dark', 'Dark'], ['light', 'Light'], ['page', 'The page’s']] },
      { key: 'phone', label: 'At a phone’s width' },
    ],
    render: ({ scheme, phone }) => (
      <ThemeFrame scheme={scheme === 'page' ? null : scheme} phone={phone}>
        <p>{scheme === 'page' ? 'In the page’s own theme.' : `Always in the ${scheme} theme.`}</p>
        <Button variant="primary">Read again</Button>
      </ThemeFrame>
    ),
  },
};
