import { Button } from '@/components/ui/button';
import { TopBar } from '@/components/ui/top-bar';
import type { Meta } from './meta';

const LINKS = [
  { key: 'guide', href: '#', label: 'Guide' },
  { key: 'blog', href: '#', label: 'Blog' },
  { key: 'about', href: '#', label: 'About' },
];

export const meta: Meta = {
  name: 'top-bar',
  purpose: 'Carries a site’s name and its sections across the top of every page, the one you are in marked.',
  use: 'A website or a small app of a few sections: its name links home, each section is a link, and actions holds what every page needs (a theme switch, sign in).',
  avoid: 'An app of many pages (desktop-nav and mobile-nav). Actions that belong to one page.',
  variants: ['with actions', 'a section marked', 'on a phone (the links scroll)', 'solid: an app’s own bar, the links on the right'],
  states: ['the open section (aria-current="page")'],
  a11y: 'A <header> holding a <nav> of links; the open one says aria-current="page".',
  props: {
    TopBar: {
      brand: '{ name, mark, href }: mark is a picture before the name',
      links: '[{ key, href, label, name }]: name says in words what an icon for a label means',
      current: 'The key of the section that is open',
      lead: 'A control just before the links, such as a search',
      actions: 'What every page needs, on the right',
      variant: "'solid': an app's own bar, opaque, the links on the right",
      label: 'The links’ name for a screen reader',
    },
  },
  playground: {
    controls: [
      { key: 'current', label: 'Open section', choices: [['guide', 'Guide'], ['blog', 'Blog'], ['none', 'None']] },
      { key: 'actions', label: 'Actions' },
      { key: 'solid', label: 'Solid' },
    ],
    render: ({ current, actions, solid }) => (
      <div className="fui-top-bar__demo">
        <TopBar
          brand={{ name: 'Northwind', href: '#' }}
          links={LINKS}
          current={current}
          variant={solid ? 'solid' : undefined}
          actions={actions && <Button size="sm" variant="primary" href="#">Sign in</Button>}
        />
      </div>
    ),
  },
};
