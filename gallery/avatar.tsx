import { Avatar } from '@/components/ui/avatar';
import type { Meta } from './meta';

export const meta: Meta = {
  name: 'avatar',
  purpose: 'Shows who: a person’s picture in a circle, or their initials.',
  use: 'Beside a person’s name, in a list, a table or a header, at the size of the text around it.',
  avoid: 'An avatar as the only name of a person: it is aria-hidden, and the name is written beside it.',
  variants: ['any size', 'picture', 'initials'],
  states: ['failed → initials'],
  a11y: 'aria-hidden: decoration beside the name.',
  props: {
    Avatar: {
      src: 'The picture’s address; without one, the initials',
      name: 'Gives the initials',
      size: 'Its width and height, in px',
    },
  },
  playground: {
    controls: [
      { key: 'size', label: 'Size', choices: [[28, 'Medium'], [20, 'Small'], [44, 'Large']] },
      { key: 'two', label: 'Two names' },
    ],
    render: ({ size, two }) => (
      <div className="fui-avatar__demo">
        <Avatar name={two ? 'bob builder' : 'alice'} size={size} />
      </div>
    ),
  },
};
