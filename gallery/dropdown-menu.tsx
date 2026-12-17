import type { MenuItem } from '@/components/ui/context-menu';
import { DropdownMenu } from '@/components/ui/dropdown-menu';
import type { Meta } from './meta';

const ITEMS: MenuItem[] = [
  { label: 'Rename', icon: 'log' },
  { label: 'Copy link', icon: 'link' },
  { separator: true },
  { label: 'Remove', icon: 'trash', danger: true },
];

export const meta: Meta = {
  name: 'dropdown-menu',
  purpose: 'Opens a menu of actions under the button that names them.',
  use: 'Actions on one thing that do not each earn a button: a row’s “More”, a sort order, an export. It is the context menu’s menu, opened by a button: the same keys, type-ahead and way back.',
  avoid: 'Choosing a value that stays shown (picker, segmented, combobox). Navigating a site (top-bar, sections).',
  variants: ['a button with words', 'an icon alone', 'primary', 'small'],
  states: ['open (aria-expanded)', 'closed'],
  a11y: 'A button with aria-haspopup="menu" and aria-expanded; Arrow Down, Enter or Space opens the menu with its first item focused; Esc and Tab close it and give the focus back.',
  props: {
    DropdownMenu: {
      label: 'What the menu is for: the button’s words, or its name with iconOnly',
      items: 'As ContextMenu takes them, or a function asked each time it opens',
      icon: 'Before the words',
      iconOnly: 'An icon button, without words',
      variant: 'As a Button’s',
      size: 'As a Button’s',
      className: 'On its button',
    },
  },
  playground: {
    controls: [
      { key: 'iconOnly', label: 'An icon alone' },
      { key: 'primary', label: 'Primary' },
      { key: 'small', label: 'Small' },
    ],
    render: ({ iconOnly, primary, small }) => (
      <DropdownMenu
        label={iconOnly ? 'More' : 'Actions'}
        icon={iconOnly ? 'menu' : null}
        iconOnly={iconOnly}
        variant={primary ? 'primary' : 'default'}
        size={small ? 'sm' : undefined}
        items={ITEMS}
      />
    ),
  },
};
