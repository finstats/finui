import { Badge, Status } from '@/components/ui/badge';
import type { Meta } from './meta';

const PILL_SAYS: Record<string, string> = { plain: 'Direct play', dot: 'Direct play', live: 'Live', paused: 'Paused', count: '12' };
const STATUS_SAYS: Record<string, string> = { good: 'Connected', warning: 'Slow to answer', critical: 'Failed', info: 'Update available' };
const SENTENCE = 'Restored 1,204 plays from the backup of 3 March, and 18 that were already here were left alone.';

export const meta: Meta = {
  name: 'badge',
  purpose: 'A small label that says something about what it sits beside: a state, a count, how something went.',
  use: 'A pill for a state (Direct play, Live, Paused). A Status for how something went (Connected, Failed), in the tone that says so. A count beside a heading.',
  avoid: 'A badge that does something when pressed (a chip, or a button). Colour as the only signal: a status always has its icon and words.',
  variants: ['pill', 'pill with a dot', 'live (the dot breathes)', 'paused', 'count', 'status: good, warning, critical, info', 'status line (wraps)', 'outlined status'],
  states: ['live respects prefers-reduced-motion'],
  a11y: 'Plain text with an icon hidden from screen readers; the words carry the meaning in every tone.',
  props: {
    Badge: { dot: 'A dot before the words', live: 'Happening now: the dot breathes', paused: 'Held', count: 'A count beside a heading', dotColor: 'The dot in a colour of one’s own (var(--series-2)): the key of a chart beside it' },
    Status: {
      tone: "'good' | 'warning' | 'critical' | 'info'",
      icon: 'Another icon than the tone’s own',
      line: 'A sentence rather than a label: it wraps',
      outlined: 'In an outline of its own',
    },
  },
  playground: {
    controls: [
      { key: 'pill', label: 'Pill', choices: [['plain', 'Plain'], ['dot', 'Dot'], ['live', 'Live'], ['paused', 'Paused'], ['count', 'Count']] },
      { key: 'tone', label: 'Status', choices: [['good', 'Good'], ['warning', 'Warning'], ['critical', 'Critical'], ['info', 'Info']] },
      { key: 'outlined', label: 'Outlined status' },
      { key: 'line', label: 'A status that is a sentence' },
    ],
    render: ({ pill, tone, outlined, line }) => (
      <div className="fui-badge__demo">
        <Badge dot={pill === 'dot'} live={pill === 'live'} paused={pill === 'paused'} count={pill === 'count'}>
          {PILL_SAYS[pill]}
        </Badge>
        <Status tone={tone} outlined={outlined} line={line}>{line ? SENTENCE : STATUS_SAYS[tone]}</Status>
      </div>
    ),
  },
};
