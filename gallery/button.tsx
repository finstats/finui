import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import type { Meta } from './meta';

const SAYS = { default: 'Read again', primary: 'Make a key', ghost: 'Cancel', danger: 'Delete the backup' } as const;

export const meta: Meta = {
  name: 'button',
  purpose: 'A control that does something when pressed, or a link that looks like one.',
  use: 'Primary for the one action a view is for, and at most one of it. Default for the rest, ghost where buttons stand in a row or beside content, danger only for what cannot be undone. A link that leads somewhere is a link (href), even when it looks like a button.',
  avoid: 'A button that only navigates (use href). A row of primary buttons. An icon button without aria-label: the icon is hidden from screen readers, so the label is its only name.',
  variants: ['default', 'primary', 'ghost', 'danger', 'icon', 'size sm', 'size lg', 'tone danger', 'block'],
  states: ['hover', 'focus-visible', 'disabled (a native button)', 'aria-disabled (ghost and icon: shown, not pressable)', 'busy'],
  a11y: 'A native <button> (type="button" unless given) or <a>, so Enter and Space work and it is in the tab order. The focus ring is base.css’ :focus-visible. An icon button carries aria-label.',
  props: {
    Button: {
      variant: "'default' | 'primary' | 'ghost' | 'danger' | 'icon'",
      size: "'sm' | 'md' | 'lg'",
      tone: "'danger': red words on a default or ghost button",
      block: 'The whole width of its container',
      busy: 'Something it started is under way: true, or the words to say meanwhile',
      href: 'Makes it a link',
      as: "'label': a file picker's label",
      '...props': 'Everything a <button>, an <a> or a <label> takes: type, onClick, aria-*, title, className',
    },
  },
  playground: {
    controls: [
      { key: 'variant', label: 'Variant', choices: [['default', 'Default'], ['primary', 'Primary'], ['ghost', 'Ghost'], ['danger', 'Danger'], ['icon', 'Icon']] },
      { key: 'size', label: 'Size', choices: [['md', 'Regular'], ['sm', 'Small'], ['lg', 'Large']] },
      { key: 'withIcon', label: 'With an icon' },
      { key: 'block', label: 'The whole width' },
      { key: 'link', label: 'A link' },
      { key: 'busy', label: 'Busy' },
    ],
    render: ({ variant, size, withIcon, block, link, busy }) => {
      const look = { variant, size, block, ...(link ? { href: '#/button' } : { busy: busy && 'Saving…' }) };
      if (variant === 'icon') return <Button {...look} aria-label="Search"><Icon name="search" size={size === 'sm' ? 15 : 18} /></Button>;
      return (
        <Button {...look}>
          {withIcon && <Icon name={variant === 'danger' ? 'trash' : 'plus'} size={size === 'sm' ? 13 : 14} />}
          {SAYS[variant as keyof typeof SAYS]}
        </Button>
      );
    },
  },
};
