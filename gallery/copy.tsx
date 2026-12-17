import { CopyButton } from '@/components/ui/copy';
import type { Meta } from './meta';

const ADDRESS = 'http://192.168.1.10:8096';

export const meta: Meta = {
  name: 'copy',
  purpose: 'Copies a value (an address, a key, a path) and says that it did.',
  use: 'Beside a value somebody will paste elsewhere. fui-copy__row keeps the value and the button on one line where they fit.',
  avoid: 'Copying something the reader cannot see. A copy button as the only way to the value: it is also selectable text.',
  variants: ['button', 'in a row with its value'],
  states: ['copied (a tick, "Copied")', 'failed ("select the text instead")'],
  a11y: 'The button has an aria-label; what happened is said in an aria-live note.',
  props: {
    CopyButton: { text: 'What is copied', label: 'Names the button: "Copy address"' },
  },
  playground: {
    controls: [{ key: 'value', label: 'Beside its value', on: true }],
    render: ({ value }) => {
      const button = <CopyButton text={ADDRESS} label="Copy address" />;
      return value ? <span className="fui-copy__row"><code className="mono">{ADDRESS}</code>{button}</span> : button;
    },
  },
};
