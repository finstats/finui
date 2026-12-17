import type { ReactNode } from 'react';
import { SettingRow } from '@/components/ui/setting-row';
import type { Meta } from './meta';

const CONTROLS: Record<string, ReactNode> = {
  number: <input className="fui-field__input fui-field__input--num" id="demo-min-in" type="number" defaultValue={120} />,
  text: <input className="fui-field__input" id="demo-min-in" type="text" defaultValue="Living room" />,
  switch: (
    <button type="button" className="fui-toggle" role="switch" aria-checked="true" aria-labelledby="demo-min-label">
      <span className="fui-toggle__knob" />
    </button>
  ),
};

export const meta: Meta = {
  name: 'setting-row',
  purpose: 'Lays out one setting: its name and a line of help on the left, its control on the right.',
  use: 'Every setting. A switch saves itself (Toggle); a number or a text waits for its section’s one Save (fui-setting-row__rows on the form, fui-setting-row__actions at the bottom right).',
  avoid: 'Help longer than a line (about 150 characters): what does not fit is a link to the docs. Two controls in one row.',
  variants: ['with a switch', 'with an input', 'without help'],
  states: ['is-hit (a link landed on it)'],
  a11y: 'The label names the control (labelFor, or aria-labelledby="<id>-label" on a switch); the help describes it (aria-describedby="<id>-help").',
  props: {
    SettingRow: {
      id: 'The row’s id; the label’s is <id>-label, the help’s <id>-help',
      label: 'The setting’s name',
      help: 'At most a line',
      labelFor: 'The id of the control, when a <label> can name it',
      error: 'What was wrong, under the row',
      children: 'The control',
    },
  },
  playground: {
    controls: [
      { key: 'control', label: 'Control', choices: [['number', 'A number'], ['switch', 'A switch'], ['text', 'Words']] },
      { key: 'help', label: 'Help', on: true },
      { key: 'error', label: 'An error' },
    ],
    render: ({ control, help, error }) => {
      const named = control === 'text';
      const about = named ? 'What this server is called here.' : 'Plays shorter than this are left out of every statistic.';
      return (
        <div className="fui-setting-row__rows">
          <SettingRow
            id="demo-min"
            label={named ? 'Server name' : 'Shortest play counted'}
            help={help && about}
            labelFor={control === 'switch' ? undefined : 'demo-min-in'}
            error={error && <p className="fui-field__error" role="alert">That cannot be saved: it is longer than ten minutes.</p>}
          >
            {CONTROLS[control]}
          </SettingRow>
        </div>
      );
    },
  },
};
