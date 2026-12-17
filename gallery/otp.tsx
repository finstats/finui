import { Otp } from '@/components/ui/otp';
import type { Meta } from './meta';

export const meta: Meta = {
  name: 'otp',
  purpose: 'Takes a one-time code in a row of boxes, a character each, and hands it over when the last fills.',
  use: 'A second step of signing in, a code from an e-mail, a pairing code shown on a television. Pasting the whole code works from any box.',
  avoid: 'A password or anything longer than a dozen characters (a field). A code somebody must not see (a password field).',
  variants: ['four or six', 'digits, or letters too', 'grouped in two halves'],
  states: ['typing', 'complete'],
  a11y: 'A group named by its label; each box is an input named "Code, 2 of 6"; the first says autocomplete="one-time-code", so a phone offers the code it was sent.',
  props: {
    Otp: {
      label: 'What the code is',
      length: 'How many boxes; 6 unless told',
      onComplete: '(code) => …, when the last box is filled. To start again, give it another key',
      letters: 'Takes letters too',
      grouped: 'Splits the row in two',
    },
  },
  playground: {
    controls: [
      { key: 'length', label: 'Length', choices: [[6, 'Six'], [4, 'Four']] },
      { key: 'grouped', label: 'In two halves' },
      { key: 'letters', label: 'Letters too' },
    ],
    render: ({ length, grouped, letters }) => (
      <Otp key={`${length} ${letters}`} label={letters ? 'Pairing code' : 'Code'} length={length} grouped={grouped} letters={letters} />
    ),
  },
};
