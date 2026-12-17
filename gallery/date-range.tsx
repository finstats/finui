import { useState } from 'react';
import { RangePanel, RangePicker, type DateSpan } from '@/components/ui/date-range';
import type { Meta, Options } from './meta';

const PRESETS = [
  { value: 7, label: '7d', title: 'The last 7 days' },
  { value: 30, label: '30d', title: 'The last 30 days' },
  { value: 90, label: '90d', title: 'The last 90 days' },
  { value: 365, label: '1y', title: 'The last year' },
  { value: 0, label: 'All', title: 'All time' },
];

const OCTOBER = { from: '2026-10-01', to: '2026-10-31' };
const RECENT = [{ from: '2026-09-28', to: '2026-10-04' }, OCTOBER, { from: '2025-12-20', to: '2026-01-02' }];

function Demo({ custom, history, recent, last }: Options) {
  const [range, setRange] = useState<number | DateSpan>(custom ? OCTOBER : 30);
  const [turn, setTurn] = useState(0);
  const days = { min: history ? '2024-03-01' : undefined, max: '2026-12-17', recent: recent ? RECENT : [], value: range };

  return (
    <div className="fui-date-range__demo">
      <RangePicker {...days} label="Time range" presets={PRESETS} customBefore={last ? undefined : 0} onChange={setRange} />
      {/* What Custom opens, held in the page. Another range is another panel, and so is a cancelled one. */}
      <RangePanel {...days} key={`${JSON.stringify(range)} ${turn}`} months={1} onApply={setRange} onCancel={() => setTurn(turn + 1)} />
    </div>
  );
}

export const meta: Meta = {
  name: 'date-range',
  purpose: 'How far back to look: a few ranges with a name, and "Custom", which opens a panel to choose the first and the last day in.',
  use: 'Over figures and charts that cover a stretch of time. Presets answer most questions in one press; Custom is for the rest: last October, the week somebody visited. Give it min, the first day there is, and the panel has a slider across all of them.',
  avoid: 'One day (date-picker). Ranges alone, where no custom one makes sense (segmented). A time of day.',
  variants: ['a preset chosen', 'a range chosen', 'with the whole history as a slider', 'with ranges used lately'],
  states: ['open', 'a first day chosen and no last one yet', 'a day typed that is not one (an error in words)', 'a sheet on a phone'],
  a11y: "A radio group whose arrows move between the presets and choose; they only stop at Custom, and Enter or Space opens its panel (aria-haspopup, aria-expanded). The panel is a dialog that keeps Tab inside: two labelled fields, a grid of days moved along by the arrows, two slider thumbs. Enter in a field applies, Esc leaves everything as it was, and the focus goes back to Custom.",
  props: {
    RangePicker: {
      label: 'Names the group',
      presets: '[{ value, label, title }]; a value that is a number of days is where the panel starts from',
      value: "A preset's value, or { from, to } as 'YYYY-MM-DD', both days included",
      onChange: '(value) => …, when another preset is pressed or a range is applied',
      customBefore: 'The value of the preset Custom stands before; at the end when left out',
      min: 'The first day there is: with more than a week of them, the panel has a slider across them all',
      max: 'The last day there is; today when left out',
      recent: '[{ from, to }], the newest first: ranges used lately, offered to press. Four are shown',
      format: '(day) => how a field writes a day, in place of its own short form',
      parse: '(text) => the day typed, or null to leave it to the picker. One of them must read what format writes',
      onOpen: 'The panel opened: the time to fetch what min and recent need',
    },
    RangePanel: {
      '': 'The panel alone, held open in a page; min, max, recent, format and parse as above',
      value: 'The days it starts from: a range, or the value of a preset',
      onApply: '({ from, to }) => …, when Apply is pressed with both days chosen',
      onCancel: 'Cancel was pressed: the draft is its own and goes with it',
      months: '1 or 2 side by side; as many as the window has room for when left out',
    },
  },
  playground: {
    controls: [
      { key: 'custom', label: 'A range chosen', on: true },
      { key: 'history', label: 'The first day is known', on: true },
      { key: 'recent', label: 'Ranges used lately', on: true },
      { key: 'last', label: 'Custom at the end' },
    ],
    render: (options) => <Demo {...options} />,
  },
};
