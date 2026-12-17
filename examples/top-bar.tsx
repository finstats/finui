import { Button } from '@/components/ui/button';
import { TopBar } from '@/components/ui/top-bar';

export function SiteHeader() {
  return (
    <TopBar
      brand={{ name: 'Northwind', href: '#/' }}
      current="guide"
      links={[
        { key: 'guide', href: '#/guide', label: 'Guide' },
        { key: 'blog', href: '#/blog', label: 'Blog' },
        { key: 'about', href: '#/about', label: 'About' },
      ]}
      actions={<Button size="sm" variant="primary" href="#/sign-in">Sign in</Button>}
    />
  );
}
