import type { ReactNode } from 'react';
import { CornerSwatch, StrokeSwatch, Swatch, TypeSwatch } from '@/components/ui/swatch';
import type { Meta } from './meta';

const COLOURS = ['var(--series-1)', 'var(--series-2)', 'var(--series-3)', 'var(--series-4)'];

const SHAPES: Record<string, ReactNode> = {
  stack: <Swatch shape="stack" colours={COLOURS.slice(0, 3)} />,
  halves: <Swatch shape="halves" colours={COLOURS.slice(0, 2)} />,
  dots: <Swatch shape="dots" colours={COLOURS} />,
  bars: <Swatch shape="bars" colours={COLOURS} />,
  corner: <CornerSwatch radius="var(--radius-control)" />,
  type: <TypeSwatch family="var(--font-heading)" />,
  stroke: <StrokeSwatch width={1.75} />,
};

export const meta: Meta = {
  name: 'swatch',
  purpose: 'Shows a look small: its colours, a corner, a typeface or an icon’s stroke, beside the name of what would give it.',
  use: 'In a picker of looks, palettes, radii, fonts: beside each option, so it is seen before it is chosen.',
  avoid: 'Saying anything on its own: a swatch is beside a name, or has a label. A chart’s legend (that is the chart’s own key).',
  variants: ['stack', 'halves', 'dots', 'bars', 'corner', 'type', 'stroke'],
  states: [],
  a11y: 'Hidden from screen readers (aria-hidden) beside a name it repeats; role="img" with an aria-label when it stands alone.',
  props: {
    Swatch: {
      colours: 'Any CSS colours',
      shape: "'stack' | 'halves' | 'dots' | 'bars'",
      label: 'Its name, for a swatch that stands alone',
    },
    CornerSwatch: { radius: 'A corner rounded by it' },
    TypeSwatch: { family: 'Aa in that typeface' },
    StrokeSwatch: { width: 'An icon drawn at that stroke', name: 'Another icon than the sparkle' },
  },
  playground: {
    controls: [{
      key: 'shape',
      label: 'Shape',
      choices: [
        ['stack', 'Stack'], ['halves', 'Halves'], ['dots', 'Dots'], ['bars', 'Bars'],
        ['corner', 'A corner'], ['type', 'A typeface'], ['stroke', 'A stroke'],
      ],
    }],
    render: ({ shape }) => <span className="fui-swatch__demo">{SHAPES[shape]}<span>Washi</span></span>,
  },
};
