import { Meter } from '@/components/ui/meter';
import type { Meta } from './meta';

export const meta: Meta = {
  name: 'meter',
  purpose: 'Shows how far along something is, or how full, as a bar.',
  use: 'Beside a number it illustrates (how much of a play was watched), wide under a running job, block for a disk. Indeterminate while a job has not said how far it is.',
  avoid: 'The only statement of a value: the number is written beside it. A bar for several quantities at once (a chart).',
  variants: ['inline', 'wide', 'block', 'indeterminate', 'warning', 'critical', 'paused', 'live'],
  states: ['indeterminate and live hold still with reduced motion'],
  a11y: 'role="progressbar" with aria-valuenow when it is given a label; without one it is decoration beside a number.',
  props: {
    Meter: {
      value: 'From 0 to 1',
      wide: 'Under a running job',
      block: 'The whole width: a disk',
      indeterminate: 'Nobody knows yet how far it is',
      label: 'Its name for a screen reader',
      tone: "'warning' | 'critical': the bar in the status colour, its track washed in it (a disk nearly full)",
      paused: 'Held where it is: the bar goes quiet',
      live: 'Nudged once a second (a play): it glides over the second; still with reduced motion',
    },
  },
  playground: {
    controls: [
      { key: 'shape', label: 'Shape', choices: [['inline', 'Inline'], ['wide', 'Wide'], ['block', 'Block']] },
      { key: 'value', label: 'How far', choices: [[0.62, '62%'], [0.15, '15%'], [1, 'All']] },
      { key: 'tone', label: 'Tone', choices: [['', 'None'], ['warning', 'Warning'], ['critical', 'Critical']] },
      { key: 'unknown', label: 'Not known yet' },
    ],
    render: ({ shape, value, tone, unknown }) => {
      const meter = (
        <Meter value={value} wide={shape === 'wide'} block={shape === 'block'} indeterminate={unknown} tone={tone || undefined} label="Library scan" />
      );
      if (shape !== 'inline') return meter;
      return <span className="fui-meter__demo">{meter}{unknown ? '…' : `${Math.round(value * 100)}%`}</span>;
    },
  },
};
