import { LineChart, type LineMark } from '@/components/ui/line-chart';
import type { Meta } from './meta';

const MONTHS = ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'];

/** Invented plays, rising over the year in waves. */
const plays = (seed: number, scale: number) =>
  MONTHS.map((_, i) => Math.round((40 + 30 * Math.sin((i + seed) / 2) + i * 6) * scale));

export const meta: Meta = {
  name: 'line-chart',
  purpose: 'Shows how a measure changes over time as a line, with a crosshair that says every series at a moment.',
  use: 'Plays per month, watch time per week, bandwidth over a day. One series gets a wash of its colour under it; several a legend. Four at most.',
  avoid: 'A few categories to compare (bar-chart). Two measures of different scale on one chart: draw two, or index both to 100.',
  variants: ['one series with a wash', 'several series', 'a year of months', 'a limit, gone past, with the moments it was hit'],
  states: ['a moment pointed at or arrowed to (the crosshair and its dots)'],
  a11y: 'A figure named by its title; the plot is one tab stop whose arrows move the crosshair and its tooltip; every number is in a table read instead of the picture.',
  props: {
    LineChart: {
      title: 'What the chart shows',
      sub: 'A line under the title',
      labels: 'The moments’ names, oldest first',
      series: '{ name, values, colour? }[], one value a moment (colour: a token of its own, else its place’s)',
      format: '(value) => string: how a value is written (1,284 · 12.9K without it)',
      area: 'The wash under the lines (one series has it by default)',
      limit: '{ value, label? }: a dashed line in the critical colour the axis always reaches; a line past it is drawn in that colour',
      marks: "{ name, tone?: 'critical' | 'warning', values }[]: the moments a value is above 0, shaded the plot’s height",
      height: 'In px, 220 unless given',
    },
  },
  playground: {
    controls: [
      { key: 'several', label: 'Several series' },
      { key: 'wash', label: 'A wash under it', on: true },
      { key: 'limit', label: 'A limit' },
    ],
    render: ({ several, wash, limit: limited }) => {
      const series = several
        ? [{ name: 'Films', values: plays(1, 1) }, { name: 'Episodes', values: plays(3, 1.4) }]
        : [{ name: 'Plays', values: plays(1, 2) }];
      // Past the limit in the summer, held back in the months after.
      const limit = { value: several ? 110 : 190, label: 'Limit' };
      const marks: LineMark[] = [
        { name: 'Over the limit', tone: 'critical', values: MONTHS.map((_, i) => Number(series.some(({ values }) => values[i]! > limit.value))) },
        { name: 'Held back', tone: 'warning', values: MONTHS.map((_, i) => (i === 10 ? 3 : 0)) },
      ];
      return (
        <div className="fui-line-chart__demo">
          <LineChart
            title="Plays"
            sub="Each month of the last year"
            labels={MONTHS}
            series={series}
            area={wash}
            limit={limited ? limit : undefined}
            marks={limited ? marks : undefined}
          />
        </div>
      );
    },
  },
};
