import { BarChart } from '@/components/ui/bar-chart';
import type { Meta } from './meta';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const hours = (value: number) => `${Number(value.toFixed(1))}h`;

/** Invented hours for `days` days, more at the weekend. */
const watched = (days: number, seed: number) =>
  Array.from({ length: days }, (_, i) => ((i * 7 + seed * 3) % 5) + 1 + (i % 6 === 5 ? 2 : 0));

export const meta: Meta = {
  name: 'bar-chart',
  purpose: 'Compares amounts per category as columns from one baseline, stacked when there are several series.',
  use: 'Watch time per day, plays per hour, what each library holds. Four series at most; a fifth folds into Other. format says each value (hours, plays).',
  avoid: 'Change over a long run of time (line-chart). Parts of one whole (donut-chart, or a stacked bar). Two measures of different scale on one chart: draw two.',
  variants: ['one series', 'stacked', 'many columns (the labels thin out)'],
  states: ['a column pointed at or arrowed to (the others step back)'],
  a11y: 'A figure named by its title; the plot is one tab stop whose arrows move a tooltip from column to column; every number is in a table read instead of the picture.',
  props: {
    BarChart: {
      title: 'What the chart shows',
      sub: 'A line under the title',
      categories: 'The columns’ names',
      series: '{ name, values }[], one value a category; several are stacked',
      format: '(value) => string: how a value is written (1,284 · 12.9K without it)',
      height: 'In px, 220 unless given',
    },
  },
  playground: {
    controls: [
      { key: 'stacked', label: 'Several series, stacked', on: true },
      { key: 'month', label: 'A month of days' },
    ],
    render: ({ stacked, month }) => {
      const days = month ? Array.from({ length: 30 }, (_, i) => String(i + 1)) : DAYS;
      const series = stacked
        ? [
            { name: 'Films', values: watched(days.length, 1) },
            { name: 'Episodes', values: watched(days.length, 2) },
            { name: 'Music', values: watched(days.length, 3).map((v) => Math.round((v / 3) * 10) / 10) },
          ]
        : [{ name: 'Watch time', values: watched(days.length, 1) }];
      return (
        <div className="fui-bar-chart__demo">
          <BarChart
            title="Watch time"
            sub={month ? 'Each day of September' : 'Each day this week'}
            categories={days}
            series={series}
            format={hours}
          />
        </div>
      );
    },
  },
};
