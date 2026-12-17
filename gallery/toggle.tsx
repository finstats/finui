import { Toggle } from '@/components/ui/toggle';
import type { Meta } from './meta';

export const meta: Meta = {
  name: 'toggle',
  purpose: 'Switches something on or off, at once.',
  use: 'A setting that applies the moment it changes. Labelled by the words beside it.',
  avoid: 'A choice that waits for Save (a checkbox in a form). Two choices that are not on and off (segmented).',
  variants: ['off', 'on', 'disabled', 'inherited (a default someone else set)'],
  states: ['on', 'off', 'disabled', 'focus-visible'],
  a11y: 'A <button role="switch" aria-checked>, named by aria-labelledby and described by aria-describedby. Space and Enter switch it.',
  props: {
    Toggle: {
      checked: 'On or off',
      onChange: '(checked) => …; when saving fails, set checked back',
      defaultChecked: 'Starts on, for a switch that holds its own state',
      '...props': 'Everything a <button> takes: aria-labelledby, aria-describedby, disabled, className',
    },
  },
  playground: {
    controls: [
      { key: 'on', label: 'On' },
      { key: 'help', label: 'With a line of help' },
    ],
    render: ({ on, help }) => (
      <div className="fui-toggle__demo">
        <div>
          <span id="demo-t1">Public profiles</span>
          {help && <p className="fui-toggle__demo-help" id="demo-t1-help">Anyone with the link sees your totals.</p>}
        </div>
        <Toggle key={String(on)} defaultChecked={on} aria-labelledby="demo-t1" aria-describedby={help ? 'demo-t1-help' : undefined} />
      </div>
    ),
  },
};
