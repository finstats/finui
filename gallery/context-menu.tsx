import { useRef } from 'react';
import { ContextMenu, MenuCard, type MenuItem } from '@/components/ui/context-menu';
import type { Meta } from './meta';

const itemsOf = (icons: boolean, danger: boolean): (MenuItem | false)[] => [
  { label: 'Open', icon: icons ? 'external' : null },
  { label: 'Add to watchlist', icon: icons ? 'bookmark' : null },
  { label: 'Share', icon: icons ? 'share' : null },
  { separator: true },
  { label: 'Copy link', icon: icons ? 'copy' : null },
  danger && { label: 'Remove', icon: icons ? 'trash' : null, danger: true },
];

// Held open to look at, beside the real one on the area.
function Demo({ icons, danger }: { icons: boolean; danger: boolean }) {
  const area = useRef<HTMLDivElement>(null);
  const items = itemsOf(icons, danger);
  return (
    <div className="fui-context-menu__demo-row">
      <MenuCard label="A context menu, held open" items={items} />
      <div ref={area} className="fui-context-menu__demo" tabIndex={0}>
        Right-click here, hold a finger on it, or focus it and press Shift+F10
      </div>
      <ContextMenu within={area} resolve={() => ({ items, from: area.current, label: 'Example' })} />
    </div>
  );
}

export const meta: Meta = {
  name: 'context-menu',
  purpose: 'What can be done to the thing under the pointer, in a menu that grows out of the point that was pressed.',
  use: 'One <ContextMenu resolve> for a whole app: resolve(target) answers { items, from, label } for what it knows and null for the rest. <Menu> opens one by hand, as the dropdown menu does.',
  avoid: 'The only way to an action: everything in a context menu is also somewhere a click or a tap finds without knowing to right-click. And never in a field, where the browser’s own menu is the one wanted.',
  variants: ['links and actions', 'with icons', 'a separator', 'a dangerous action', 'an item that waits to learn what it is'],
  states: ['opening (grows out of the point)', 'an item focused', 'closing (folds back into it)'],
  a11y: 'role="menu" with role="menuitem" rows; the first takes the focus; arrows, Home, End and type-ahead move; Enter or Space chooses; Esc and Tab close and hand the focus back. The keyboard’s menu key and Shift+F10 open it on the focused element.',
  props: {
    ContextMenu: {
      resolve: '(target) => { items, from, label } or null for the browser’s own menu',
      within: 'A ref to the element it answers in; the whole document without it',
    },
    Menu: {
      menu: '{ items, at: { x, y }, from, label }, or null for none',
      onClose: 'It is closing, however it went',
    },
    'An item': {
      label: 'Its words', icon: 'Before them', hint: 'After them, quietly: a shortcut', onSelect: 'What it does',
      href: 'Makes it a link', newTab: 'The link opens beside this page', disabled: 'Shown, not to be chosen', danger: 'Red',
      later: 'A promise of the item it turns out to be, or null',
      separator: 'A line instead of an item',
    },
    MenuCard: { label: 'Its name', items: 'The menu as it looks open, held in a page' },
    'closeMenu({ restore, instant })': { '': 'Closes the one on screen, whoever opened it' },
    'menuOpen()': { '': 'Is one on screen?' },
  },
  playground: {
    controls: [
      { key: 'icons', label: 'Icons', on: true },
      { key: 'danger', label: 'A dangerous action' },
    ],
    render: ({ icons, danger }) => <Demo icons={icons} danger={danger} />,
  },
};
