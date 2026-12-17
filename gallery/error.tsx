import { ErrorState } from '@/components/ui/error';
import type { Meta } from './meta';

export const meta: Meta = {
  name: 'error',
  purpose: 'Says a view could not load, gives the reason, and offers to try again.',
  use: 'In place of what failed to load, the size of a card or smaller. In a flush card it keeps a margin.',
  avoid: 'An error for a field (its error prop). An error for an empty result (empty). Hiding the reason: the words the server gave are shown.',
  variants: ['with Try again', 'without'],
  states: ['trying again (its icon turns until the view is replaced, or another error arrives)'],
  a11y: 'role="alert": announced when it appears. The icon is hidden; the title says it.',
  props: {
    ErrorState: {
      error: 'What went wrong: an Error’s message is shown',
      onRetry: 'Adds Try again',
    },
  },
  playground: {
    controls: [{ key: 'retry', label: 'A way to try again', on: true }],
    render: ({ retry }) => (retry
      ? <ErrorState error={new Error('Jellyfin did not answer within 30 seconds.')} onRetry={() => {}} />
      : <ErrorState error={new Error('The backup is damaged at line 1,204.')} />),
  },
};
