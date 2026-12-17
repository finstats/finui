import { Button } from '@/components/ui/button';
import { toast, ToastCard, type ToastTone } from '@/components/ui/toast';
import type { Meta } from './meta';

const SAYS: Record<ToastTone, string> = {
  good: 'Big Buck Bunny is off your watchlist.',
  info: 'The library is being read.',
  warning: 'Jellyfin is slow to answer.',
  critical: 'The backup could not be written.',
};

export const meta: Meta = {
  name: 'toast',
  purpose: 'Says briefly at the edge of the window that something happened, with at most one thing to do about it.',
  use: 'The outcome of something done: saved, copied, removed (with Undo), a backup written. An app draws one <Toaster />, and toast() is called from anywhere. It stays as long as it takes to read, longer with an action, and waits while it is pointed at or focused; sticky ones wait to be closed.',
  avoid: 'Anything that must be read or answered (a callout on the page, a modal). An error about a field (under the field). More than one sentence.',
  variants: ['info', 'good', 'warning', 'critical', 'with an action (Undo)', 'sticky'],
  states: ['shown', 'paused (pointed at or focused)', 'dismissed'],
  a11y: 'The stack is an aria-live="polite" region; a critical toast is role="alert". Each has a Dismiss button; the action is a real button.',
  props: {
    'toast({ … })': {
      text: 'One sentence',
      tone: "'info' | 'good' | 'warning' | 'critical'",
      action: 'The one thing to do, in a word',
      onAction: 'Does it; the toast goes',
      sticky: 'Waits to be closed',
      '→ dismiss()': 'Takes it away again',
    },
    Toaster: { '': 'Where toasts are drawn. Once in an app' },
    ToastCard: { 'text, tone, action, onAction, onClose': 'One toast, held in a page' },
  },
  playground: {
    controls: [
      { key: 'tone', label: 'Tone', choices: [['good', 'Good'], ['info', 'Info'], ['warning', 'Warning'], ['critical', 'Critical']] },
      { key: 'action', label: 'An action (Undo)', on: true },
    ],
    render: ({ tone, action }) => {
      const said = { text: SAYS[tone as ToastTone], tone };
      const undo = tone === 'critical' ? 'Retry' : 'Undo';
      return (
        <div className="fui-toast__demo">
          <ToastCard {...said} action={action ? undo : null} />
          <Button size="sm" onClick={() => toast({ ...said, action: action ? 'Undo' : null })}>Show it for real</Button>
        </div>
      );
    },
  },
};
