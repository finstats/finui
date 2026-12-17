import { Kbd } from '@/components/ui/kbd';
import type { Meta } from './meta';

const DOES: Record<string, string> = {
  'Ctrl+Space': 'opens search',
  'Shift+F10': 'opens the menu of what has the focus',
  Esc: 'steps back a page',
};

export const meta: Meta = {
  name: 'kbd',
  purpose: 'Writes a keyboard shortcut as the keys to press.',
  use: 'Beside what a shortcut does: in a menu item’s hint, in a tooltip, in help. A Mac’s modifier keys are written as its keyboard prints them.',
  avoid: 'A shortcut that only works in one browser. Saying a key that does nothing on the page.',
  variants: ['one key', 'a combination', 'on a Mac'],
  states: [],
  a11y: 'Each key is a <kbd>, read as the key’s name.',
  props: {
    Kbd: {
      shortcut: '"Ctrl+K", or the keys one by one: ["Ctrl", "K"]',
      mac: 'Written a Mac’s way; as the browser’s own computer does unless told',
    },
  },
  playground: {
    controls: [
      { key: 'keys', label: 'Shortcut', choices: [['Ctrl+Space', 'Search'], ['Shift+F10', 'A menu'], ['Esc', 'Back']] },
      { key: 'mac', label: 'On a Mac' },
    ],
    render: ({ keys, mac }) => <span className="fui-kbd__demo"><Kbd shortcut={keys} mac={mac} /><span>{DOES[keys]}</span></span>,
  },
};
