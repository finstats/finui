import { useState } from 'react';
import { DesktopNav, type DesktopNavPage } from '@/components/ui/desktop-nav';
import { STYLES, type DesktopNavStyle } from '@/components/ui/desktop-nav.plan';
import { Icon } from '@/components/ui/icon';
import { SearchPanel } from '@/components/ui/search';
import type { Meta } from './meta';

const PAGES: DesktopNavPage[] = [
  { key: 'home', href: '#home', label: 'Dashboard', icon: 'home', group: 'You', primary: true },
  { key: 'recap', href: '#recap', label: 'Recap', icon: 'recap', group: 'You' },
  { key: 'activity', href: '#activity', label: 'Activity', icon: 'activity', group: 'Watching', primary: true },
  { key: 'together', href: '#together', label: 'Together', icon: 'together', group: 'Watching' },
  { key: 'libraries', href: '#libraries', label: 'Libraries', icon: 'library', group: 'Library', primary: true },
  { key: 'users', href: '#users', label: 'Users', icon: 'users', group: 'Library' },
  { key: 'settings', href: '#settings', label: 'Settings', icon: 'settings', group: 'Server' },
  { key: 'notes', href: '#notes', label: 'Patch notes', icon: 'tag', group: 'Server', dot: true },
];

function Demo({ style, right }: { style: DesktopNavStyle; right: boolean }) {
  const [searching, setSearching] = useState(false);
  const stop = () => setSearching(false);
  const rows = PAGES.map(({ label, href }) => ({ label, href }));
  return (
    <div className="fui-desktop-nav__demo">
      <div className="fui-desktop-nav__demo-page"><span /><span /><span /></div>
      <DesktopNav
        style={style}
        side={right ? 'right' : 'left'}
        pages={PAGES}
        current="home"
        brand={{ href: '#', mark: <Icon name="play" size={18} />, name: 'Example' }}
        me={{ href: '#me', avatar: <Icon name="user" size={18} />, name: 'alice', role: 'Viewer' }}
        keys="Ctrl Space"
        onSearch={() => setSearching(true)}
        search={searching && <SearchPanel groups={[{ title: 'Pages', rows }]} onPick={stop} onEscape={stop} />}
        contained
      />
    </div>
  );
}

export const meta: Meta = {
  name: 'desktop-nav',
  purpose: 'The menu of a wide screen, in eight styles the person chooses between, the sidebars on either side.',
  use: 'Once, above the width where mobile-nav takes over. The app keeps the person’s choice (style, side, pins), says which page is open (current) and lays its page beside what STYLES says the style keeps.',
  avoid: 'Choosing the style for the person. A side for a dock or a command bar: sideOf answers none. Pages that are not pages (a sign-out).',
  variants: STYLES.map((style) => `${style.label}: ${style.line}`),
  states: ['is-current: the open page (aria-current="page")', 'on the right (fui-desktop-nav--right)', 'a pinned page (Pinned)', 'a page with something new (dot)', 'is-searching: the menu has become its search', 'is-tucked: the dock, while the page scrolls down'],
  a11y: 'Links are links, the open page aria-current; a page named only by its icon (the dock) carries its name as aria-label and shows it beside the pointer. The avatar’s popover says aria-expanded on its button, closes on Esc or a press elsewhere and gives the focus back. A pin says aria-pressed.',
  props: {
    DesktopNav: {
      style: "'sidebar' | 'grouped' | 'rail' | 'search' | 'dock' | 'command' | 'pinned' | 'tiles' (anything else is the sidebar)",
      side: "'left' | 'right'",
      pages: '[{ key, href, label, icon, group, primary, dot }]',
      current: 'The key of the page that is open',
      brand: '{ href, mark, name }',
      me: '{ href, avatar, name, role }: who is signed in',
      theme: 'The app’s theme control, beside me',
      onSearch: '(from) => …: its search was pressed',
      search: 'The open search, a <SearchPanel>, or null',
      returnFocus: 'Closing the search gives the focus back: true, unless a page was chosen in it',
      searchControl: 'A ref that gets the menu’s own search control',
      keys: 'The shortcut to say beside the search',
      pins: 'The keys pinned, with onPins; null until somebody pins',
      insets: '{ top, bottom }: px of the window the app keeps',
      label: 'The pages’ name for a screen reader',
      contained: 'Inside its positioned parent instead of the window',
    },
    'STYLES in desktop-nav.plan.ts': { '': '[{ key, label, line, edge, size }]: edge is side, bottom or top, size its px' },
  },
  playground: {
    controls: [
      { key: 'style', label: 'Style', choices: STYLES.map((style) => [style.key, style.label]) },
      { key: 'right', label: 'On the right' },
    ],
    render: ({ style, right }) => <Demo key={style} style={style} right={right} />,
  },
};
