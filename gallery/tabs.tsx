import { Tabs } from '@/components/ui/tabs';
import type { Meta } from './meta';

export const meta: Meta = {
  name: 'tabs',
  purpose: 'Shows one of several views of the same thing at a time, under a row of tabs.',
  use: 'Parts of one page that are read separately: a title’s Overview, Plays and Files; a person’s Activity and Watchlist. count says how many each holds.',
  avoid: 'Switching how one view is drawn (segmented: Chart or Table). Steps to go through in order (steps). Navigating between pages (top-bar, sections).',
  variants: ['plain', 'with counts', 'one unavailable', 'stretched across'],
  states: ['selected', 'disabled', 'focus-visible'],
  a11y: 'role="tablist" of role="tab" buttons, each aria-selected and aria-controls its role="tabpanel"; the arrows move and select, Home and End go to the ends, an unavailable tab is stepped over; only the selected tab is in the tab order.',
  props: {
    Tabs: {
      label: 'Their name for a screen reader',
      tabs: '[{ key, label, count, disabled, panel }]: panel is what it shows, or a function that draws it',
      value: 'The key of the one chosen, with onChange; without it the tabs keep the choice themselves',
      defaultValue: 'The one chosen at first',
      onChange: '(key) => …',
      fill: 'Stretched across the whole width',
    },
  },
  playground: {
    controls: [
      { key: 'counts', label: 'Counts', on: true },
      { key: 'off', label: 'One unavailable' },
      { key: 'fill', label: 'Stretched across' },
    ],
    render: ({ counts, off, fill }) => (
      <div className="fui-tabs__demo">
        <Tabs
          label="Big Buck Bunny"
          fill={fill}
          tabs={[
            { key: 'overview', label: 'Overview', panel: <p>A short film about a large rabbit, 2008.</p> },
            { key: 'plays', label: 'Plays', count: counts ? 31 : null, panel: <p>31 plays by 5 people.</p> },
            { key: 'files', label: 'Files', count: counts ? 2 : null, disabled: off, panel: <p>1080p HEVC and 4K HEVC.</p> },
            { key: 'people', label: 'Cast & crew', count: counts ? 6 : null, panel: <p>Directed by Sacha Goedegebure.</p> },
          ]}
        />
      </div>
    ),
  },
};
