import { FormField, InlineError, TextArea } from '@/components/ui/field';
import { Icon } from '@/components/ui/icon';
import type { Meta, Options } from './meta';

function Example({ kind, help, error }: Options) {
  switch (kind) {
    case 'search':
      return (
        <div className="fui-field__search">
          <Icon name="search" size={14} />
          <input
            className="fui-field__input fui-field__input--search"
            type="search"
            placeholder={help ? 'Find a title, a person…' : 'Find…'}
            aria-label="Find a title"
            aria-invalid={error || undefined}
          />
        </div>
      );
    case 'number':
      return (
        <div className="fui-field">
          <label className="fui-field__label" htmlFor="demo-min">Minutes</label>
          <input className="fui-field__input fui-field__input--num" id="demo-min" type="number" defaultValue={30} aria-invalid={error || undefined} />
          {help && <p className="fui-field__help">Shorter plays are left out.</p>}
          {error && <InlineError id="demo-min-err">At most 600.</InlineError>}
        </div>
      );
    case 'lines':
      return (
        <TextArea
          id="demo-note"
          label="A note for the others"
          placeholder="What to watch on Friday…"
          help={help && 'Shown on the dashboard.'}
          maxLength={error ? undefined : 280}
        />
      );
    case 'check':
      return (
        <div className="fui-field">
          <label className="fui-field__check"><input type="checkbox" defaultChecked />Keep my settings</label>
          {help && <p className="fui-field__help">They stay in this browser.</p>}
          {error && <InlineError id="demo-check-err">This browser keeps nothing.</InlineError>}
        </div>
      );
    default:
      return (
        <FormField
          key={String(error)}
          id="demo-url"
          label="Address"
          placeholder="http://192.168.1.10:8096"
          help={help && 'Where Jellyfin answers.'}
          defaultValue={error ? 'jellyfin.local' : ''}
          error={error && 'That is not an address: it needs http:// or https://'}
        />
      );
  }
}

export const meta: Meta = {
  name: 'field',
  purpose: 'A labelled place to type, with help beneath it and an error that says what was wrong.',
  use: 'FormField for a labelled text input in a form; fui-field__input on any input, select or textarea; fui-field__search with an icon for a filter; fui-field__check for a checkbox and its words; fui-field__help for one line of help.',
  avoid: 'A placeholder instead of a label. An error that only turns the border red: an InlineError says it in words, and is announced.',
  variants: ['text', 'number (fui-field__input--num)', 'search', 'several lines (TextArea, with a count)', 'invalid', 'checkbox'],
  states: ['hover', 'focus (an accent ring)', 'aria-invalid'],
  a11y: 'The label is a <label for>; help and error are tied to the input with aria-describedby; the error is role="alert".',
  props: {
    FormField: {
      id: 'The input’s id, and its name unless told otherwise',
      label: 'What it is for',
      help: 'What to type, under it',
      error: 'What was wrong; nothing, or an empty string, is no error',
      '...props': 'Everything an <input> takes: value, onChange (the event), type, autoComplete, placeholder, inputMode, ref',
    },
    TextArea: {
      id: 'As FormField’s',
      label: 'What it is for',
      help: 'A line under it',
      rows: 'How many lines it starts with; 4 unless told',
      maxLength: 'The most characters, counted under it',
      '...props': 'Everything a <textarea> takes',
    },
    InlineError: { id: 'For the input’s aria-describedby', children: 'What was wrong' },
  },
  playground: {
    controls: [
      { key: 'kind', label: 'Kind', choices: [['text', 'Text'], ['search', 'Search'], ['number', 'A number'], ['lines', 'Several lines'], ['check', 'A checkbox']] },
      { key: 'help', label: 'Help', on: true },
      { key: 'error', label: 'An error' },
    ],
    render: (options) => <Example {...options} />,
  },
};
