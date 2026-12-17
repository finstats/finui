import { NumberStepper } from '@/components/ui/number-stepper';
import type { Meta } from './meta';

export const meta: Meta = {
  name: 'number-stepper',
  purpose: 'Takes an exact number, typed or stepped down and up, kept inside its ends.',
  use: 'A count or a size where the digits matter: copies kept, minutes, gigabytes. unit says what it counts.',
  avoid: 'A position in a range, where roughly is enough (slider). A number nobody steps through (a plain field).',
  variants: ['plain', 'with a unit', 'in halves (decimal steps)', 'at an end'],
  states: ['a button unavailable at an end', 'focus-visible'],
  a11y: 'A text input with inputmode numeric or decimal, named by its label (with the unit); arrows step it; the two buttons are named Less and More. A typed value that is not a number is put back.',
  props: {
    NumberStepper: {
      label: 'Names the field and its buttons',
      value: 'The number',
      onChange: '(value) => …, a number inside the ends',
      defaultValue: 'The number to begin with, for a stepper that holds its own state',
      min: 'The least it can be',
      max: 'The most it can be',
      step: 'How far one press goes; 1 unless told',
      unit: 'Said after the number: "GB"',
    },
  },
  playground: {
    controls: [
      { key: 'unit', label: 'A unit', on: true },
      { key: 'half', label: 'Steps of a half' },
      { key: 'end', label: 'At its end' },
    ],
    render: ({ unit, half, end }) => {
      const start = half ? 2.5 : 5;
      return (
        <div className="fui-number-stepper__demo">
          <span>Backups kept</span>
          <NumberStepper
            key={`${half} ${end}`}
            label="Backups kept"
            defaultValue={end ? 10 : start}
            min={1}
            max={10}
            step={half ? 0.5 : 1}
            unit={unit ? 'copies' : undefined}
          />
        </div>
      );
    },
  },
};
