import { useState } from 'react';
import { ThemeSwitch, type Theme } from '@/components/ui/theme-switch';

const SCHEMES = { light: 'light', device: 'light dark', dark: 'dark' } as const;

export function ThemedCard() {
  const [theme, setTheme] = useState<Theme>('device');

  // On the whole page, set colorScheme on document.documentElement instead.
  return (
    <div style={{ colorScheme: SCHEMES[theme], padding: 16, background: 'var(--bg-2)', color: 'var(--text)' }}>
      <ThemeSwitch value={theme} onChange={setTheme} />
      <p>Every colour follows the theme.</p>
    </div>
  );
}
