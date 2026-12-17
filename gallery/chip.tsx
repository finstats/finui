import { Chip, ChipButton, ChipChoice, ChipSet, ChipToggle, RemovableChip } from '@/components/ui/chip';
import { Icon } from '@/components/ui/icon';
import type { Meta, Options } from './meta';

const KINDS = [
  { value: 'films', label: 'Films' },
  { value: 'shows', label: 'Shows' },
  { value: 'music', label: 'Music' },
];

function Example({ kind, mono }: Options) {
  switch (kind) {
    case 'button':
      return <ChipSet><ChipButton title="Show only this kind" mono={mono}>AuthenticationFailed</ChipButton></ChipSet>;
    case 'toggle':
      return (
        <ChipSet>
          <ChipToggle defaultPressed mono={mono}>Films</ChipToggle>
          <ChipToggle mono={mono}>Shows</ChipToggle>
          <ChipToggle defaultPressed mono={mono}>Music</ChipToggle>
        </ChipSet>
      );
    case 'choice':
      return <ChipChoice label="Kind" options={KINDS} defaultValue="films" />;
    case 'removable':
      return (
        <ChipSet>
          <RemovableChip removeLabel="Remove the filter" onRemove={() => {}}>{mono ? 'Codec: HEVC' : 'Kind: Movies'}</RemovableChip>
        </ChipSet>
      );
    case 'group':
      return <Chip group mono={mono}><Icon name="users" size={13} />Watched together</Chip>;
    default:
      return <ChipSet>{['Drama', 'Science Fiction', 'HEVC'].map((text) => <Chip key={text} mono={mono}>{text}</Chip>)}</ChipSet>;
  }
}

export const meta: Meta = {
  name: 'chip',
  purpose: 'One value in a small rounded frame: a genre, a filter in force, an option that is on or off.',
  use: 'Several short values in a row (ChipSet). A filter that is applied, with its × to take it off. Options that switch independently (ChipToggle, aria-pressed).',
  avoid: 'One of several mutually exclusive choices (segmented). A state the user cannot change (badge). Long sentences.',
  variants: ['plain', 'mono', 'button', 'toggle (pressed / not)', 'choice (one of several)', 'removable', 'group', 'in a set'],
  states: ['hover (button)', 'aria-pressed (toggle)', 'focus-visible'],
  a11y: 'Pressable chips are <button>s; a toggle says aria-pressed; a choice is a radiogroup of role="radio" chips that the arrows move along (one in the tab order); the × of a removable chip has its own aria-label.',
  props: {
    Chip: { mono: 'Written as code', group: 'Several people or things as one', '...props': 'Everything a <span> takes: title, className' },
    ChipButton: { mono: 'Written as code', '...props': 'Everything a <button> takes: onClick, title' },
    ChipToggle: { pressed: 'On or off', onChange: '(pressed) => …', defaultPressed: 'Starts on, for a chip that holds its own state', mono: 'Written as code' },
    ChipChoice: {
      label: 'Names the group',
      options: '[{ value, label, lead }]; lead goes before the words (a swatch)',
      value: 'The value chosen',
      onChange: '(value) => …',
      defaultValue: 'The one chosen to begin with',
    },
    RemovableChip: { children: 'The value', onRemove: 'Its × was pressed', removeLabel: 'What the × says it does' },
    ChipSet: { children: 'Chips, in a row that wraps' },
  },
  playground: {
    controls: [
      {
        key: 'kind',
        label: 'Kind',
        choices: [
          ['value', 'Values'], ['button', 'One to press'], ['toggle', 'Toggles'],
          ['choice', 'One of several'], ['removable', 'A filter in force'], ['group', 'A group'],
        ],
      },
      { key: 'mono', label: 'Mono' },
    ],
    render: (options) => <Example {...options} />,
  },
};
