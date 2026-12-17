import type { SyntheticEvent } from 'react';
import { hideTip, showTip, TipRows } from '@/components/ui/tooltip';
import type { Meta } from './meta';

export const meta: Meta = {
  name: 'tooltip',
  purpose: 'Shows the numbers behind one mark of a chart, beside it, while it is pointed at or focused.',
  use: 'Charts and the map. An app draws one <Tooltip />; showTip(mark, content) on pointer or focus fills it, hideTip() on leave. <TipRows> for a title and coloured rows.',
  avoid: 'Anything that cannot be had another way: every chart has a table twin, and the tooltip only repeats what the table says.',
  variants: ['rows with colour keys', 'with a total'],
  states: ['shown', 'hidden (a scroll hides it)'],
  a11y: 'role="tooltip"; the same numbers are in the chart’s table for screen readers and keyboards.',
  props: {
    Tooltip: { '': 'Draws whichever is shown. Once in an app' },
    'showTip(mark, content)': { mark: 'The mark’s DOMRect, or a part of one', content: 'What it says' },
    'hideTip()': { '': 'Takes it away' },
    'tipShown()': { '': 'Is one on screen?' },
    TipRows: { title: 'The line above', rows: '[{ color, value, label }]', total: '{ value, label }: a line for all of them' },
  },
  playground: {
    controls: [
      { key: 'total', label: 'A total' },
      { key: 'two', label: 'Two rows', on: true },
    ],
    render: ({ total, two }) => {
      const movies = { color: 'var(--series-1)', value: '2h 10m', label: 'Movies' };
      const episodes = { color: 'var(--series-2)', value: '48m', label: 'Episodes' };
      const tip = <TipRows title="Tue 14 Oct" rows={two ? [movies, episodes] : [movies]} total={total && { value: '2h 58m', label: 'in all' }} />;
      const show = (event: SyntheticEvent) => showTip(event.currentTarget.getBoundingClientRect(), tip);
      // Held in place to look at, and the real one on the button.
      return (
        <div className="fui-tooltip__demo-row">
          <div className="fui-tooltip fui-tooltip--held" role="group" aria-label="A tooltip, held in place">{tip}</div>
          <button type="button" className="fui-tooltip__demo" onPointerEnter={show} onPointerLeave={hideTip} onFocus={show} onBlur={hideTip}>
            Point at me
          </button>
        </div>
      );
    },
  },
};
