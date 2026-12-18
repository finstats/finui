import { Sparkline } from '@/components/ui/sparkline';
import type { Meta } from './meta';

const WEEKS = [12, 18, 15, 22, 19, 25, 21, 28, 24, 31, 27, 34];

export const meta: Meta = {
  name: 'sparkline',
  purpose: 'Shows a measure’s recent shape, small enough to sit beside its number.',
  use: 'Beside a stat tile’s value (stat-tile’s spark), in a table cell, in a list row: where it was going, not what it was. label says it in words.',
  avoid: 'Anything to read a value from (line-chart). Several series (it is one line).',
  variants: ['with a wash', 'a line alone', 'wider'],
  states: [],
  a11y: 'role="img" named by its label ("Plays each week, rising from 12 to 34"); without one it is decoration, aria-hidden, and the number it sits beside carries the value.',
  props: {
    Sparkline: {
      values: 'The measure, oldest first',
      label: 'The shape in words, for those who cannot see it; without it the line is decoration beside its number',
      'width, height': 'In px, 96 × 28 unless given',
      area: 'The wash under the line, on unless false',
    },
  },
  playground: {
    controls: [
      { key: 'area', label: 'A wash under it', on: true },
      { key: 'wide', label: 'Wider' },
    ],
    render: ({ area, wide }) => (
      <span className="fui-sparkline__demo">
        <span><strong>34</strong> plays this week</span>
        <Sparkline values={WEEKS} label="Plays each week, rising from 12 to 34" area={area} width={wide ? 180 : 96} />
      </span>
    ),
  },
};
