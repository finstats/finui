import { ThemeSwitch } from '@/components/ui/theme-switch';
import { TopBar } from '@/components/ui/top-bar';
import { at, FINMOTION, GITHUB } from './addresses';
import type { ThemeChoice } from './theme';

const LINKS = [
  { key: 'components', href: at('#/components'), label: 'Components' },
  { key: 'blocks', href: at('#/blocks'), label: 'Blocks' },
  { key: 'foundation', href: at('#/foundation'), label: 'Foundation' },
  { key: 'create', href: at('create/'), label: 'Create' },
  { key: 'finmotion', href: FINMOTION, label: 'FinMotion' },
  { key: 'github', href: GITHUB, label: 'GitHub' },
];

/** FinUI's mark without its tile, one file per theme: the stylesheet shows the one that fits. */
function Logo({ theme }: { theme: 'light' | 'dark' }) {
  return <img className={`site-logo site-logo--${theme}`} src={at(`mark-${theme}.svg`)} width={22} height={22} alt="" />;
}

interface SiteBarProps {
  /** The section that is open: a link's key. */
  current: string | null;
  theme: ThemeChoice;
  onTheme: (choice: ThemeChoice) => void;
}

/** The bar the gallery and FinUI create share. */
export function SiteBar({ current, theme, onTheme }: SiteBarProps) {
  return (
    <TopBar
      brand={{ name: <><Logo theme="light" /><Logo theme="dark" />FinUI</>, href: at('#/') }}
      label="FinUI"
      links={LINKS}
      current={current}
      actions={<ThemeSwitch value={theme} onChange={onTheme} />}
    />
  );
}
