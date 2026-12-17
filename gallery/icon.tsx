import { Icon } from '@/components/ui/icon';
import { iconNames } from '@/lib/icons';
import type { Meta } from './meta';

export const meta: Meta = {
  name: 'icon',
  purpose: 'Draws one of FinUI’s icons, inline, in the colour of the text around it.',
  use: 'Before the words of a button, a link or a heading, at about their size. Alone in a button that has an aria-label.',
  avoid: 'An icon as the only thing that says something: it is hidden from screen readers. One that moves (animated-icon).',
  variants: ['any of the icons', 'any size'],
  states: [],
  a11y: 'aria-hidden="true": the text beside it, or its control’s aria-label, carries the name.',
  props: {
    Icon: {
      name: 'Which icon; TypeScript lists them',
      size: 'Its width and height, in px; 16 unless told',
      '...props': 'Everything an <svg> takes: className, style, strokeWidth',
    },
    'iconSvg(name, size)': { '→ string': 'The icon as markup for a file of its own (lib/icons)' },
  },
  playground: {
    controls: [
      { key: 'name', label: 'Icon', choices: iconNames().map((name) => [name, name]) },
      { key: 'size', label: 'Size', choices: [[16, 'Small'], [24, 'Medium'], [48, 'Large']] },
    ],
    render: ({ name, size }) => <Icon name={name} size={size} />,
  },
};
