import { Breadcrumb } from '@/components/ui/breadcrumb';
import type { Meta } from './meta';

const TRAIL = [
  { label: 'Home', href: '#' },
  { label: 'Libraries', href: '#' },
  { label: 'Shows', href: '#' },
  { label: 'Low Orbit', href: '#' },
  { label: 'Season 2', href: '#' },
  { label: 'Episode 5' },
];

export const meta: Meta = {
  name: 'breadcrumb',
  purpose: 'Says where a page sits: the places above it, each a link, and the page itself last.',
  use: 'Pages deep in a hierarchy: an episode in a season in a show in a library. max keeps a long trail to its first place and its last ones.',
  avoid: 'A flat site (the top-bar says where you are). The history of where somebody has been (that is the browser’s Back).',
  variants: ['short', 'long, shortened', 'shortened, then shown whole'],
  states: ['the page itself (aria-current="page")'],
  a11y: 'A <nav> named Breadcrumb holding an ordered list; the page itself says aria-current="page"; the ellipsis is a button named "Show every place".',
  props: { Breadcrumb: { items: '[{ label, href }], the last the page itself', max: 'How many places a long trail keeps: 4' } },
  playground: {
    controls: [
      { key: 'long', label: 'A long trail', on: true },
      { key: 'short', label: 'Shortened', on: true },
    ],
    render: ({ long, short }) => (
      <Breadcrumb key={`${long} ${short}`} items={long ? TRAIL : [TRAIL[0]!, TRAIL[1]!, { label: 'Shows' }]} max={short ? 4 : 99} />
    ),
  },
};
