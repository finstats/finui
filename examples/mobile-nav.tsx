import { useState } from 'react';
import { MobileNav, type MobileNavPage } from '@/components/ui/mobile-nav';
import { SearchPanel } from '@/components/ui/search';

const PAGES: MobileNavPage[] = [
  { key: 'home', href: '#home', label: 'Dashboard', icon: 'home', primary: true },
  { key: 'activity', href: '#activity', label: 'Activity', icon: 'activity', primary: true },
  { key: 'libraries', href: '#libraries', label: 'Libraries', icon: 'library', primary: true },
  { key: 'users', href: '#users', label: 'Users', icon: 'users', primary: true },
  { key: 'settings', href: '#settings', label: 'Settings', icon: 'settings' },
];

export function PhoneMenu() {
  const [words, setWords] = useState<string | null>(null);   // null: no search
  const close = () => setWords(null);
  const rows = PAGES.filter((page) => page.label.toLowerCase().includes((words ?? '').toLowerCase()));

  return (
    <div className="fui-mobile-nav__demo">
      <MobileNav
        contained
        style="tabs"
        pages={PAGES}
        current="home"
        onSearch={() => setWords('')}
        onSearchEnd={close}
        search={words !== null && (
          <SearchPanel value={words} onChange={setWords} groups={[{ title: 'Pages', rows }]} onPick={close} onEscape={close} />
        )}
      />
    </div>
  );
}
