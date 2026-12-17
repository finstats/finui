import { ProgressBar, ProgressRing } from '@/components/ui/progress';
import type { Meta } from './meta';

export const meta: Meta = {
  name: 'progress',
  purpose: 'Shows how far along something happening now is, and the time left once there is a rate to tell it from.',
  use: 'A download, an import, a library read, a backup. elapsed lets it say the time left from the rate so far; detail says what is counted. A ring in a small place.',
  avoid: 'A measure that is not moving (meter: storage used, a share watched). A guess: with no share known it says Working, never a number.',
  variants: ['a bar', 'a ring', 'working (no share known)', 'with the time left', 'good or critical'],
  states: ['under way', 'working', 'done'],
  a11y: 'role="progressbar" with aria-valuenow and an aria-valuetext that says the time left; working leaves the value out, as the role asks.',
  props: {
    ProgressBar: {
      label: 'What is under way',
      value: 'From 0 to 1; null says it is working, with no share known',
      elapsed: 'Seconds so far: from them comes the time left',
      detail: 'What is counted: “8 of 12 files”',
      tone: "'accent' | 'good' | 'critical'",
    },
    ProgressRing: { 'label, value': 'As on ProgressBar', size: 'Its width and height, in px' },
  },
  playground: {
    controls: [
      { key: 'kind', label: 'Kind', choices: [['bar', 'A bar'], ['ring', 'A ring']] },
      { key: 'working', label: 'No share known yet' },
      { key: 'eta', label: 'The time left', on: true },
    ],
    render: ({ kind, working, eta }) => {
      const value = working ? null : 0.62;
      if (kind === 'ring') {
        return (
          <div className="fui-progress__demo-ring">
            <ProgressRing label="Importing" value={value} />
            <span>{eta ? 'Importing · about 2 minutes left' : 'Importing'}</span>
          </div>
        );
      }
      return (
        <div className="fui-progress__demo">
          <ProgressBar
            label="Importing from Jellystat"
            value={value}
            elapsed={eta ? 190 : null}
            detail="7,940 of 12,804 plays"
          />
        </div>
      );
    },
  },
};
