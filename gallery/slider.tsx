import { Slider } from '@/components/ui/slider';
import type { Meta } from './meta';

const minutes = (value: number) => (value ? `${value} min` : 'Every play');

export const meta: Meta = {
  name: 'slider',
  purpose: 'Picks a number along a track, or a stretch of it between two thumbs, by dragging, pressing or the keys.',
  use: 'A value whose place in a range matters more than its digits: a minimum play length, a quality, a span of years. format says the value as words; marks name points under the track.',
  avoid: 'An exact number somebody types (number-stepper). A choice of three named options (segmented).',
  variants: ['one thumb', 'two thumbs (a range)', 'with marks', 'disabled'],
  states: ['dragging', 'focus-visible', 'disabled'],
  a11y: 'Each thumb is role="slider" with aria-valuemin, -max, -now and aria-valuetext from format; arrows move a step, Page Up and Down a tenth, Home and End the ends.',
  props: {
    Slider: {
      label: 'Names it',
      value: 'A number, or [from, to] for two thumbs',
      onChange: '(value) => …, in the same shape',
      defaultValue: 'The value to begin with, for a slider that holds its own state',
      min: 'The track’s start; 0 unless told',
      max: 'The track’s end; 100 unless told',
      step: 'How far apart the values are; 1 unless told',
      format: '(value) => the value in words: "30 min"',
      marks: 'Values named under the track',
      disabled: 'Shown, not to be moved',
      hideLabel: 'Only the value shows, in a row that names it already',
      hideValue: 'Leaves out the value, where it is written beside the slider already',
      thumbNames: "What the two thumbs are called: ['From', 'To']",
    },
  },
  playground: {
    controls: [
      { key: 'range', label: 'Two thumbs' },
      { key: 'marks', label: 'Marks under it' },
      { key: 'disabled', label: 'Unavailable' },
    ],
    render: ({ range, marks, disabled }) => (
      <div className="fui-slider__demo">
        {range ? (
          <Slider label="Release years" min={1990} max={2030} defaultValue={[2004, 2020]} marks={marks ? [1990, 2010, 2030] : []} disabled={disabled} />
        ) : (
          <Slider label="Shortest play counted" max={30} defaultValue={2} format={minutes} marks={marks ? [0, 10, 20, 30] : []} disabled={disabled} />
        )}
      </div>
    ),
  },
};
