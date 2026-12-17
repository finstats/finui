import { Button } from '@/components/ui/button';
import { EmptyChart, EmptyState } from '@/components/ui/empty';
import { Icon } from '@/components/ui/icon';
import type { Meta } from './meta';

export const meta: Meta = {
  name: 'empty',
  purpose: 'Says that there is nothing here, why, and what to do about it if anything.',
  use: 'Whenever a list, a chart or a page has nothing to show. In a card it loses its frame. EmptyChart (and small) for a chart with no data.',
  avoid: 'An empty state for an error (error), or for something still loading (skeleton). Blaming the reader: say what is true ("No plays in this range"), not what they did wrong.',
  variants: ['with text', 'with an action', 'in a card', 'chart', 'chart, small'],
  states: [],
  a11y: 'Plain text. An action is a real button or link.',
  props: {
    EmptyState: {
      title: 'What is true: “No plays in this range”',
      children: 'Why, or when there will be something',
      action: 'The way out: a button, or several in fui-empty__buttons',
    },
    EmptyChart: { small: 'The height of a small chart', children: 'The line in the chart’s place' },
  },
  playground: {
    controls: [
      { key: 'where', label: 'Where', choices: [['page', 'A page'], ['chart', 'A chart']] },
      { key: 'action', label: 'A way out' },
    ],
    render: ({ where, action }) => {
      if (where === 'chart') {
        return <EmptyChart small>{action ? 'No plays in this range. Try all time.' : 'No plays in this range.'}</EmptyChart>;
      }
      if (!action) return <EmptyState title="No libraries yet">Libraries appear after the first sync with Jellyfin.</EmptyState>;
      return (
        <EmptyState
          title="No backups yet"
          action={<Button variant="primary"><Icon name="plus" size={14} />Make a backup now</Button>}
        >
          A backup holds your history and settings, never your Jellyfin key.
        </EmptyState>
      );
    },
  },
};
