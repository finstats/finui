import { useState } from 'react';
import { MobileNav, type MobileNavPage } from '@/components/ui/mobile-nav';
import { STYLES, type MobileNavStyle } from '@/components/ui/mobile-nav.plan';
import { SearchPanel } from '@/components/ui/search';
import type { Meta } from './meta';

const PAGES: MobileNavPage[] = [
  { key: 'home', href: '#home', label: 'Dashboard', icon: 'home', primary: true },
  { key: 'recap', href: '#recap', label: 'Recap', icon: 'recap' },
  { key: 'me', href: '#me', label: 'My profile', icon: 'user', primary: true },
  { key: 'activity', href: '#activity', label: 'Activity', icon: 'activity', primary: true },
  { key: 'together', href: '#together', label: 'Together', icon: 'together' },
  { key: 'libraries', href: '#libraries', label: 'Libraries', icon: 'library', primary: true },
  { key: 'playback', href: '#playback', label: 'Playback', icon: 'sliders' },
  { key: 'settings', href: '#settings', label: 'Settings', icon: 'settings' },
  { key: 'notes', href: '#notes', label: 'Patch notes', icon: 'tag', dot: true },
];

function Demo({ style, open: openAtFirst }: { style: MobileNavStyle; open: boolean }) {
  const [bar, setBar] = useState<HTMLElement | null>(null);
  const [searching, setSearching] = useState(false);
  const stop = () => setSearching(false);
  const rows = PAGES.map(({ label, href }) => ({ label, href }));
  return (
    <div className="fui-mobile-nav__demo">
      <div className="fui-mobile-nav__demo-bar">
        <span ref={setBar} />
        <span className="fui-mobile-nav__demo-name">Dashboard</span>
      </div>
      <div className="fui-mobile-nav__demo-page"><span /><span /><span /></div>
      <MobileNav
        style={style}
        pages={PAGES}
        current="home"
        defaultOpen={openAtFirst}
        triggerIn={bar}
        onSearch={() => setSearching(true)}
        onSearchEnd={stop}
        search={searching && <SearchPanel groups={[{ title: 'Pages', rows }]} onPick={stop} onEscape={stop} />}
        contained
      />
    </div>
  );
}

export const meta: Meta = {
  name: 'mobile-nav',
  purpose: 'The menu of a phone, in five styles the person chooses between: Tab bar, Peek, Full screen, Thumb arc and Address bar.',
  use: 'Once, below the width where a sidebar fits. The app keeps the person’s choice, says which page is open (current) and gives a place in its bar (triggerIn) for the button of the styles that have none of their own.',
  avoid: 'Choosing the style for the person: every style is a whole menu, and the choice is theirs. A second menu on the same screen. Pages that are not pages (a sign-out): those belong in foot.',
  variants: STYLES.map((style) => `${style.label}: ${style.line}`),
  states: ['is-open', 'is-full: Peek drawn up to every page', 'is-current: the open page (aria-current="page")', 'a page with something new (dot)'],
  a11y: 'The open menu is a dialog (aria-modal) that keeps the Tab key inside it; Esc, the scrim and a handle close it and give the focus back to the button that opened it, which says aria-expanded. A link is a link, with aria-current on the open page. The search is labelled; Enter opens the first page it found.',
  props: {
    MobileNav: {
      style: "'tabs' | 'peek' | 'full' | 'arc' | 'address' (anything else is the tab bar)",
      pages: '[{ key, href, label, icon, primary, dot }]: primary asks for a place in the bar, dot marks something new',
      current: 'The key of the page that is open',
      open: 'Open or not, with onOpenChange; without it the menu keeps that itself',
      triggerIn: 'The element in the app’s bar its button goes in (Peek, Full screen)',
      foot: 'The app’s own, at the foot: who is signed in, a theme switch',
      onSearch: '(from) => …: its search was pressed',
      search: 'The open search, a <SearchPanel>, or null',
      searchFrom: 'A ref to the app’s own search button',
      returnFocus: 'Closing the search gives the focus back: true, unless a page was chosen in it',
      onSearchEnd: 'The menu let its search go by itself: take search away',
      label: 'The menu’s name for a screen reader',
      contained: 'Inside its positioned parent instead of the window',
    },
    'STYLES in mobile-nav.plan.ts': { '': '[{ key, label, line, space, corner }]: space is how many px of the bottom of the screen the closed menu keeps' },
  },
  playground: {
    controls: [
      { key: 'style', label: 'Style', choices: STYLES.map((style) => [style.key, style.label]) },
      { key: 'open', label: 'Open', on: true },
    ],
    render: ({ style, open }) => <Demo key={`${style} ${open}`} style={style} open={open} />,
  },
};
