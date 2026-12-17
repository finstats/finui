import { Button } from '@/components/ui/button';
import { Callout } from '@/components/ui/callout';
import type { Meta } from './meta';

const SAYS: Record<string, { title: string; body: string }> = {
  warning: { title: 'Sonarr is not answering', body: 'Coming up shows what it knew an hour ago.' },
  info: { title: 'FinStats 2.2.0 is out', body: 'Library health and FinUI.' },
  good: { title: 'The import finished', body: '1,284 plays from Jellystat, none twice.' },
  critical: { title: 'The library could not be read', body: 'Nothing was removed; FinStats stopped to keep your data.' },
};

export const meta: Meta = {
  name: 'callout',
  purpose: 'Says something on the page that stays until it is dealt with, in words, with what to do about it.',
  use: 'An update is available, a connection stopped answering, an import finished with warnings, a feature needs a setting. One per page section, at its top.',
  avoid: 'A passing outcome (toast). An error about one field (under the field). Decoration: a callout that says nothing to do or know.',
  variants: ['info', 'good', 'warning', 'critical', 'with a title', 'with an action', 'dismissible'],
  states: [],
  a11y: 'A warning or a critical callout is role="alert", read out when it appears; the rest are role="note". Its tone is said in words, never by colour alone.',
  props: {
    Callout: {
      tone: "'info' | 'good' | 'warning' | 'critical'",
      title: 'What happened',
      children: 'What it means',
      action: 'What to do about it: a button or a link',
      onDismiss: 'Adds a way to put it away',
    },
  },
  playground: {
    controls: [
      { key: 'tone', label: 'Tone', choices: [['warning', 'Warning'], ['info', 'Info'], ['good', 'Good'], ['critical', 'Critical']] },
      { key: 'title', label: 'A title', on: true },
      { key: 'action', label: 'An action', on: true },
      { key: 'dismiss', label: 'Dismissible' },
    ],
    render: ({ tone, title, action, dismiss }) => (
      <Callout
        tone={tone}
        title={title && SAYS[tone].title}
        action={action && <Button size="sm">{tone === 'info' ? 'What changed' : 'Look at it'}</Button>}
        onDismiss={dismiss ? () => {} : undefined}
      >
        {SAYS[tone].body}
      </Callout>
    ),
  },
};
