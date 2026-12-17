import { Checkbox, ChoiceGroup } from '@/components/ui/choice';
import type { Meta, Options } from './meta';

const KINDS = [
  { value: 'films', label: 'Films', help: 'Movies in any library' },
  { value: 'shows', label: 'Shows', help: 'Every episode' },
  { value: 'music', label: 'Music', help: 'Albums and tracks', disabled: true },
];

function Example({ kind, help, inline, mixed }: Options) {
  if (kind === 'one') {
    return (
      <Checkbox
        key={String(mixed)}
        label="Count plays shorter than two minutes"
        help={help && 'They are left out of every total otherwise.'}
        defaultChecked={!mixed}
        mixed={mixed}
      />
    );
  }

  const group = { label: 'What to count', inline, options: KINDS.map((option) => ({ ...option, help: help && option.help })) };
  if (kind === 'radio') return <ChoiceGroup {...group} kind="radio" defaultValue="films" />;
  return <ChoiceGroup key={String(mixed)} {...group} kind="checkbox" defaultValue={mixed ? ['films'] : ['films', 'shows']} />;
}

export const meta: Meta = {
  name: 'choice',
  purpose: 'Asks for one thing on or off, several of a list, or one of a list, each with its words beside it.',
  use: 'Checkbox for one thing that is on or off and is saved with a form (a switch, toggle, acts at once). ChoiceGroup for several of a short list, or one of it, every option in sight.',
  avoid: 'One of many (combobox or picker). One of two or three that change a view at once (segmented). A radio group of one.',
  variants: ['a checkbox', 'with a line of help', 'mixed (some of it on)', 'several of a list', 'one of a list', 'side by side', 'one unavailable'],
  states: ['checked', 'mixed', 'disabled', 'focus-visible (a ring round the box)'],
  a11y: 'Native checkboxes and radio buttons inside their <label>: arrows move through a radio group, Space ticks, and the help is aria-describedby. A group is a <fieldset> named by its <legend>.',
  props: {
    Checkbox: {
      label: 'Its words',
      help: 'A quieter line under them',
      checked: 'Ticked or not',
      onChange: '(checked) => …',
      defaultChecked: 'Starts ticked, for a checkbox that holds its own state',
      mixed: 'Some of what it stands for is on: a "select all"',
      disabled: 'Cannot be ticked',
    },
    ChoiceGroup: {
      label: 'The words that name the group',
      kind: "'radio' (value: one of them) | 'checkbox' (value: an array)",
      options: '[{ value, label, help, disabled }]',
      value: 'What is chosen',
      onChange: '(value) => …',
      defaultValue: 'What is chosen to begin with',
      inline: 'Side by side',
      name: 'The inputs’ name, when two groups share a label',
    },
  },
  playground: {
    controls: [
      { key: 'kind', label: 'Kind', choices: [['several', 'Several'], ['one', 'On or off'], ['radio', 'One of a list']] },
      { key: 'help', label: 'A line of help', on: true },
      { key: 'inline', label: 'Side by side' },
      { key: 'mixed', label: 'Mixed (some of it)' },
    ],
    render: (options) => <Example {...options} />,
  },
};
