import { ChartFigure, Legend } from '@/components/ui/chart';
import type { Meta } from './meta';

const WATCHED: [name: string, hours: string][] = [['Films', '42h'], ['Episodes', '31h'], ['Music', '6h'], ['Other', '2h']];

export const meta: Meta = {
  name: 'chart',
  purpose: 'Holds what every FinUI chart shares: its figure and title, a legend, the table twin, colours by place, drawing at its width, a tooltip for pointer and keys.',
  use: 'Building a chart FinUI does not have: ChartFigure around an SVG drawn at useWidth’s width, Legend for two series or more, TableTwin with the same numbers, useMarks for the tooltip. The chart components are built of these.',
  avoid: 'A second axis on one chart (two charts). Colour as the only way to tell series apart (the legend is always there). A fifth series (foldSeries makes it Other).',
  variants: ['a legend', 'a legend with values', 'a title and a line under it'],
  states: [],
  a11y: 'A <figure> named by its <figcaption>; the plot is one tab stop whose arrows move a tooltip along it; every number is in a table screen readers read instead of the picture.',
  props: {
    ChartFigure: {
      title: 'What the chart shows',
      sub: 'A line under the title',
      legend: 'A <Legend>',
      table: 'A <TableTwin>',
      children: 'The plot',
    },
    Legend: { items: '{ name, value?, colour? }[]; a colour left out is its place’s' },
    TableTwin: { caption: 'What the numbers are', head: 'The columns’ names', rows: 'string[][], the first cell of each the row’s name' },
    ValueAxis: { 'ticks, y, left, right, format': 'The values up the side, a line across the plot at each; axisWidth(ticks, format) is the room they need' },
    LabelAxis: { 'labels, x, y, step, flush': 'The names along the bottom, every nth of them (labelStep)' },
    'useWidth(fallback)': { returns: '[ref, width]: the width of the box the ref is on, kept as it changes' },
    'useMarks({ count, label, indexAt, read })': { returns: '{ active, target }: spread target on the plot’s box; active is the mark being read, −1 for none' },
    'tone(i)': { returns: "'var(--series-n)', a series’ colour by its place" },
    'foldSeries(series, other)': { returns: 'Four series at most, the rest summed as Other' },
    'compact(n)': { returns: '1,284 · 12.9K · 4.2M' },
  },
  playground: {
    controls: [
      { key: 'values', label: 'Values in the legend', on: true },
      { key: 'sub', label: 'A line under the title', on: true },
    ],
    render: ({ values, sub }) => (
      <ChartFigure
        title="What was watched"
        sub={sub && 'The last 30 days'}
        legend={<Legend items={WATCHED.map(([name, hours]) => ({ name, value: values ? hours : undefined }))} />}
      >
        <p className="muted">The plot goes here.</p>
      </ChartFigure>
    ),
  },
};
