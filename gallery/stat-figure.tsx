import { durationMeasure, StatFigure, StatFigures, type Measure } from '@/components/ui/stat-figure';
import type { Meta } from './meta';

const SPANS = [
  { label: 'Today', plays: 21, seconds: 33_240 },
  { label: 'Last 7 days', plays: 103, seconds: 166_020 },
  { label: 'All time', plays: 10_443, seconds: 15_398_340 },
];

export const meta: Meta = {
  name: 'stat-figure',
  purpose: 'Writes a figure the way a classic stats page does: a label over large numbers, each with its small unit.',
  use: 'How much was watched over a span: today, the last week, all time; a row of them.',
  avoid: 'A figure with a trend or a chart beside it (stat-tile). A list of many figures (facts).',
  variants: ['one measure', 'two measures divided by a slash', 'in a row'],
  states: [],
  a11y: 'Text throughout; the slash between two measures is hidden from a screen reader, which reads the measures in turn.',
  props: {
    StatFigure: {
      label: 'What it counts',
      measures: 'Each a list of [number, unit]; two of them are divided by a slash',
    },
    StatFigures: { children: 'The figures, in a row' },
    durationMeasure: { seconds: 'A duration as a measure: [["9", "hrs"], ["14", "mins"]]' },
  },
  playground: {
    controls: [{ key: 'two', label: 'Two measures', on: true }],
    render: ({ two }) => (
      <StatFigures>
        {SPANS.map(({ label, plays, seconds }) => {
          const count: Measure = [[String(plays), 'plays']];
          return <StatFigure key={label} label={label} measures={two ? [count, durationMeasure(seconds)] : [count]} />;
        })}
      </StatFigures>
    ),
  },
};
