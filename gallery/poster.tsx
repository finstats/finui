import { Poster } from '@/components/ui/poster';
import type { Meta } from './meta';

export const meta: Meta = {
  name: 'poster',
  purpose: 'Shows a title’s picture, or its initials when it has none.',
  use: 'Beside a title’s name, at the size the row allows: xs and sm in tables, md and np in cards, lg on a title’s page, grid in a grid, still for a 16:9 picture.',
  avoid: 'A poster as the only name of a title: it is aria-hidden, and the name is written beside it.',
  variants: ['xs', 'sm', 'md', 'np', 'lg', 'grid', 'still', 'placeholder'],
  states: ['loading (lazily)', 'failed → initials'],
  a11y: 'aria-hidden with an empty alt: decoration beside the name.',
  props: {
    Poster: {
      src: 'The picture’s address; without one, the initials',
      name: 'Gives the initials',
      size: "'xs' | 'sm' | 'md' | 'np' | 'lg' | 'grid'",
      still: 'A 16:9 picture',
      ring: 'Ringed in the accent while the link, button or other focusable around it is pointed at or focused',
    },
  },
  playground: {
    controls: [
      { key: 'size', label: 'Size', choices: [['md', 'Medium'], ['sm', 'Small'], ['lg', 'Large'], ['still', 'A still']] },
      { key: 'long', label: 'A long name' },
    ],
    render: ({ size, long }) => (
      <div className="fui-poster__demo">
        <Poster
          name={long ? 'The Adventures of Big Buck Bunny' : 'Sintel'}
          size={size === 'still' ? undefined : size}
          still={size === 'still'}
        />
      </div>
    ),
  },
};
