import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Popover, PopoverCard } from '@/components/ui/popover';
import type { Meta } from './meta';

const WHO = <p>alice, bob and carol, together on Friday.</p>;

export const meta: Meta = {
  name: 'popover',
  purpose: 'Opens a small box beside what was pressed: more about it, a short form, a few choices.',
  use: 'Something to read or set that belongs to one control and would crowd the page: who is in a group, a quick filter, a note. side and align say where; it moves to the side with room.',
  avoid: 'A menu of actions (dropdown-menu). Anything that needs the whole attention (modal). A label for an icon (a tooltip, title).',
  variants: ['below, above, beside', 'lined up with the start, the middle or the end', 'with a title', 'with an arrow'],
  states: ['open', 'closed'],
  a11y: 'The button says aria-haspopup="dialog", aria-expanded and aria-controls; the box is role="dialog" named by its label; the focus goes into it, Esc closes it and gives the focus back.',
  props: {
    Popover: {
      trigger: 'The button it hangs from',
      label: 'Its name for a screen reader',
      side: "'bottom' | 'top' | 'right' | 'left'",
      align: "'start' | 'center' | 'end' | 'fit': fit is the start, or the end when there is room only that way",
      children: 'What is in it, or (close) => what is in it',
    },
    PopoverBox: {
      '': 'The box alone, for a component that opens one itself',
      anchor: 'What it opens beside',
      opener: 'What opens it, where that is only a part of the anchor',
      trap: 'Tab stays inside it, for one that holds a form',
    },
    PopoverCard: { side: 'The side it would be on', title: 'A line above', arrow: 'On by default. The box, held open in a page' },
  },
  playground: {
    controls: [
      { key: 'side', label: 'Side', choices: [['bottom', 'Below'], ['top', 'Above'], ['right', 'Beside']] },
      { key: 'title', label: 'A title', on: true },
      { key: 'arrow', label: 'An arrow', on: true },
    ],
    render: ({ side, title, arrow }) => (
      <div className={`fui-popover__demo is-${side}`}>
        <Popover trigger={<Button size="sm"><Icon name="users" size={13} />Who watched</Button>} label="Who watched" side={side}>{WHO}</Popover>
        <PopoverCard side={side} title={title ? 'Who watched' : null} arrow={arrow}>{WHO}</PopoverCard>
      </div>
    ),
  },
};
