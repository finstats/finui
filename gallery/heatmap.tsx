import { Heatmap } from '@/components/ui/heatmap';
import type { Meta } from './meta';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HOURS = Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, '0'));

/** An invented household: evenings, a few late nights, and afternoons at the weekend. */
function busy(day: number, hour: number): number {
  const usual = [3, 0, 0, 0, 0, 0, 2, 2, 2, 6, 6, 6][Math.floor(hour / 2)]!;
  const atWork = day < 5 && hour < 17 ? 2 : 0;
  return Math.max(0, usual + ((day * 5 + hour * 3) % 4) - atWork);
}
const sparse = (day: number, hour: number) => (hour === 21 && day % 2 ? 3 : 0);

export const meta: Meta = {
  name: 'heatmap',
  purpose: 'Shows how busy each moment was as a grid of cells, from quiet to busy in steps of one colour.',
  use: 'When people watch: the hours of each weekday; a year of days. Each step is one of the --heat tokens, so a preset reaches them; the key says less and more.',
  avoid: 'Exact amounts to compare (bar-chart). A diverging measure, above and below a middle (that needs two hues).',
  variants: ['hours of the week', 'filling the width', 'with every column named', 'sparse'],
  states: ['a cell pointed at or arrowed to (ringed)'],
  a11y: 'A figure named by its title; the grid is one tab stop whose arrows move a tooltip from cell to cell, up and down a row too; the table holds every value.',
  props: {
    Heatmap: {
      title: 'What the chart shows',
      sub: 'A line under the title',
      label: 'Its name for a screen reader when the title is shown elsewhere (a card’s)',
      'rows, cols': 'Their names',
      values: 'number[][]: values[row][col]',
      format: '(value) => string: how a value is written (1,284 · 12.9K without it)',
      every: 'Name every nth column; as many as there is room for without it',
      fill: 'Spread across the whole width: cells as wide as the room shares out, the columns named under them',
      rowHeight: 'How tall a row is when it fills the width (20)',
      read: '(row, col) => ({ title, rows: [{ value, label, color? }] }): what a cell’s tooltip says instead of its value',
    },
  },
  playground: {
    controls: [
      { key: 'busy', label: 'A busy week', on: true },
      { key: 'every', label: 'Every hour named' },
      { key: 'fill', label: 'Fill the width' },
    ],
    render: ({ busy: isBusy, every, fill }) => (
      <div className="fui-heatmap__demo">
        <Heatmap
          title="When people watch"
          sub="Plays by hour and weekday"
          rows={DAYS}
          cols={HOURS}
          values={DAYS.map((_, day) => HOURS.map((__, hour) => (isBusy ? busy(day, hour) : sparse(day, hour))))}
          every={every ? 1 : fill ? 3 : undefined}
          fill={fill}
        />
      </div>
    ),
  },
};
