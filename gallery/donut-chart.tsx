import { DonutChart } from '@/components/ui/donut-chart';
import type { Meta } from './meta';

const terabytes = (gb: number) => `${(gb / 1024).toFixed(1)} TB`;

const KINDS = [{ name: 'Films', value: 6200 }, { name: 'Shows', value: 7800 }, { name: 'Music', value: 300 }];
const FOUR = [...KINDS, { name: 'Other', value: 160 }];
const SIX = [...KINDS, { name: 'Photos', value: 420 }, { name: 'Books', value: 260 }, { name: 'Games', value: 90 }];

export const meta: Meta = {
  name: 'donut-chart',
  purpose: 'Shows the parts of one whole as slices of a ring, the whole said in its middle.',
  use: 'What a library is made of, how plays split between ways of playing, storage by kind. Four parts at most; the smallest fold into Other. The legend names each with its value and share.',
  avoid: 'Comparing amounts that are not parts of one whole (bar-chart). Many parts (bar-list). Changes over time.',
  variants: ['with the whole in the middle', 'two parts', 'more than four (Other)'],
  states: ['a slice pointed at or arrowed to (the others step back)'],
  a11y: 'A figure named by its title; the ring is one tab stop whose arrows move between slices; its name says every share, and the table repeats the numbers.',
  props: {
    DonutChart: {
      title: 'What the chart shows',
      sub: 'A line under the title',
      parts: '{ name, value }[], in any order',
      total: '{ value, label }: the whole, in the middle',
      format: '(value) => string: how a value is written (1,284 · 12.9K without it)',
      size: 'The ring’s width and height in px, 168 unless given',
    },
  },
  playground: {
    controls: [
      { key: 'total', label: 'The whole in the middle', on: true },
      { key: 'many', label: 'More than four parts' },
    ],
    render: ({ total, many }) => {
      const parts = many ? SIX : FOUR;
      const used = parts.reduce((sum, part) => sum + part.value, 0);
      return (
        <DonutChart
          title="Storage"
          sub="What each kind takes"
          parts={parts}
          format={terabytes}
          total={total ? { value: terabytes(used), label: 'of 20 TB' } : undefined}
        />
      );
    },
  },
};
