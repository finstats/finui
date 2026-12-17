import { BarList } from '@/components/ui/bar-list';
import type { Meta } from './meta';

const CLIENTS: [name: string, plays: number][] = [
  ['Jellyfin Web', 412], ['Swiftfin', 238], ['Findroid', 190], ['Infuse', 96], ['Kodi', 41], ['Roku', 22], ['Android TV', 18],
];

export const meta: Meta = {
  name: 'bar-list',
  purpose: 'Ranks things by an amount, each row’s bar as long as its share of the largest.',
  use: 'The clients people watch on, the most watched titles, the busiest people: a list read top-down, with the amount beside each name. max keeps it short; the rest are summed into one row.',
  avoid: 'Amounts over time (bar-chart, line-chart). Parts of one whole that should add to 100% (donut-chart).',
  variants: ['plain', 'with links', 'with a note per row', 'more than fit (And N more)'],
  states: [],
  a11y: 'An ordered list: rank, name and value are text, read in order; the bar is decoration (aria-hidden).',
  props: {
    BarList: {
      items: '{ name, value, href?, note? }[], in any order',
      format: '(value) => …: how a value is written (1,284 · 12.9K without it)',
      max: 'The most rows, 8 unless given; the smallest are summed into one',
    },
  },
  playground: {
    controls: [
      { key: 'links', label: 'Rows lead somewhere' },
      { key: 'notes', label: 'A note per row' },
      { key: 'short', label: 'At most five' },
    ],
    render: ({ links, notes, short }) => (
      <div className="fui-bar-list__demo">
        <BarList
          max={short ? 5 : 8}
          format={(plays) => `${plays} plays`}
          items={CLIENTS.map(([name, value], i) => ({
            name,
            value,
            href: links ? '#' : undefined,
            note: notes && `${7 - i} people`,
          }))}
        />
      </div>
    ),
  },
};
