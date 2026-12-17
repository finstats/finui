import { Steps } from '@/components/ui/steps';
import type { Meta } from './meta';

const STEPS = [
  { label: 'Jellyfin', detail: 'Where it answers' },
  { label: 'Sign in', detail: 'An administrator' },
  { label: 'History', detail: 'Import what you have' },
  { label: 'Done', detail: 'Start counting' },
];

export const meta: Meta = {
  name: 'steps',
  purpose: 'Shows the way through a wizard: which steps are done, which is now, which are to come.',
  use: 'A setup, an import, anything done in a fixed order of a few steps. onGo lets a step done be gone back to, and the next once this one is done.',
  avoid: 'Views of one thing in any order (tabs). A long form that could be one page.',
  variants: ['across', 'down', 'with a line under each name'],
  states: ['done (ticked)', 'current (aria-current="step")', 'to come'],
  a11y: 'An ordered list named Steps; the step now says aria-current="step"; a step that can be gone to is a button; done and to come are told by the mark and the order, never by colour alone.',
  props: {
    Steps: {
      steps: '{ label, detail? }[]',
      current: 'The index of the step now',
      done: 'The indexes of those finished',
      onGo: 'Called with a step’s index; makes the steps that can be gone to buttons',
      vertical: 'Down the side rather than across',
    },
  },
  playground: {
    controls: [
      { key: 'at', label: 'Now at', choices: [[1, 'Sign in'], [0, 'Jellyfin'], [3, 'Done']] },
      { key: 'vertical', label: 'Down the side' },
      { key: 'detail', label: 'A line under each', on: true },
    ],
    render: ({ at, vertical, detail }) => (
      <Steps
        steps={detail ? STEPS : STEPS.map(({ label }) => ({ label }))}
        current={at}
        done={[...Array(at).keys()]}
        onGo={() => {}}
        vertical={vertical}
      />
    ),
  },
};
