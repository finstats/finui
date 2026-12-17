import { PageHeader, SectionHeader } from '@/components/ui/page-header';
import type { Meta } from './meta';

export const meta: Meta = {
  name: 'page-header',
  purpose: 'Names the page and says in a line what it shows.',
  use: 'At the top of every page: an <h1> title, a sub line, and on the right what describes the whole page (chips, artwork).',
  avoid: 'Buttons that act on one card (they belong to that card). A second <h1>.',
  variants: ['title', 'with a sub line', 'with something on the right', 'a section (SectionHeader, an <h2>)'],
  states: [],
  a11y: 'The page’s one <h1>; SectionHeader is an <h2> under it.',
  props: {
    PageHeader: { title: 'The page’s name', sub: 'A line under it', right: 'What describes the whole page: chips, a picture' },
    SectionHeader: { 'title, sub, right': 'The same for a part of the page' },
  },
  playground: {
    controls: [
      { key: 'sub', label: 'A line under it', on: true },
      { key: 'right', label: 'Something on the right' },
      { key: 'section', label: 'A section of the page' },
    ],
    render: ({ sub, right, section }) => {
      const Header = section ? SectionHeader : PageHeader;
      return (
        <Header
          title="Libraries"
          sub={sub && 'What’s on the server and how much of it gets watched'}
          right={right && <span className="fui-page-header__demo-chip">Update available</span>}
        />
      );
    },
  },
};
