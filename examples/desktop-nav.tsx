import { useState } from 'react';
import { DesktopNav, type DesktopNavPage } from '@/components/ui/desktop-nav';
import { SearchPanel } from '@/components/ui/search';

const PAGES: DesktopNavPage[] = [
  { key: 'home', href: '#home', label: 'Dashboard', icon: 'home', group: 'You', primary: true },
  { key: 'activity', href: '#activity', label: 'Activity', icon: 'activity', group: 'Watching', primary: true },
  { key: 'libraries', href: '#libraries', label: 'Libraries', icon: 'library', group: 'Library' },
  { key: 'settings', href: '#settings', label: 'Settings', icon: 'settings', group: 'Server' },
];

export function PinnedSidebar() {
  const [pins, setPins] = useState<string[] | null>(null);   // null: the primary pages
  const [words, setWords] = useState<string | null>(null);   // null: no search
  const close = () => setWords(null);
  const rows = PAGES.filter((page) => page.label.toLowerCase().includes((words ?? '').toLowerCase()));

  return (
    <div className="fui-desktop-nav__demo">
      <DesktopNav
        contained
        style="pinned"
        pages={PAGES}
        current="home"
        brand={{ name: 'Example', href: '#' }}
        me={{ name: 'alice', role: 'Viewer', href: '#me' }}
        pins={pins}
        onPins={setPins}
        onSearch={() => setWords('')}
        search={words !== null && (
          <SearchPanel value={words} onChange={setWords} groups={[{ title: 'Pages', rows }]} onPick={close} onEscape={close} />
        )}
      />
    </div>
  );
}
