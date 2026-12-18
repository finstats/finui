import { StackedBar } from '@/components/ui/stacked-bar';
import type { Meta } from './meta';

const PARTS = [
  { label: 'Direct play', value: 214, display: '214 plays' },
  { label: 'Direct stream', value: 38, display: '38 plays' },
  { label: 'Transcode', value: 61, display: '61 plays' },
  { label: 'Other', value: 7, display: '7 plays' },
];

export const meta: Meta = {
  name: 'stacked-bar',
  purpose: 'Shows a whole and its parts as one bar, with every part’s figure and share under it.',
  use: 'How plays were played (direct, remuxed, transcoded); what a disk holds. Small (sm) in a table row, one bar a row.',
  avoid: 'More than six parts (a table). Parts to compare with each other rather than with the whole (bar-chart).',
  variants: ['with its key', 'small, in a table row'],
  states: ['a part pointed at or focused (brighter, with a tooltip)'],
  a11y: 'A group named by its label; each part is a tab stop named by its figure and share. Small, it is one image named by every part and its share.',
  props: {
    StackedBar: {
      label: 'What the whole is',
      parts: '[{ label, value, display?, color? }]: display is the value as written, color the series’ in turn without it',
      size: "'sm' | 'md': sm is a thin bar for a table row, with no key",
    },
  },
  playground: {
    controls: [
      { key: 'parts', label: 'Parts', choices: [[3, 'Three'], [4, 'Four'], [1, 'One']] },
      { key: 'small', label: 'Small' },
    ],
    render: ({ parts, small }) => (
      <div className="fui-stacked-bar__demo">
        <StackedBar label="How plays were played" parts={PARTS.slice(0, parts)} size={small ? 'sm' : 'md'} />
      </div>
    ),
  },
};
