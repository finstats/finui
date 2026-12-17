import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Drawer, DrawerPanel, type DrawerSide } from '@/components/ui/drawer';
import type { Meta } from './meta';

function Demo({ side, foot }: { side: DrawerSide; foot: boolean }) {
  const [open, setOpen] = useState(false);
  const read = <Button variant="primary">Open the title</Button>;
  return (
    <div className={`fui-drawer__demo is-${side}`}>
      <Button size="sm" onClick={() => setOpen(true)}>Open it</Button>
      <DrawerPanel title="Big Buck Bunny" side={side} foot={foot && <><Button variant="ghost">Close</Button>{read}</>}>
        <p>2008 · 10 minutes</p>
        <p className="muted">Seen by 5 people, last on Friday.</p>
      </DrawerPanel>
      <Drawer open={open} onClose={() => setOpen(false)} title="Big Buck Bunny" side={side} foot={foot && read}>
        <p>2008 · 10 minutes · seen by 5 people</p>
      </Drawer>
    </div>
  );
}

export const meta: Meta = {
  name: 'drawer',
  purpose: 'Slides a panel in from an edge over the page, for something that needs room but not a page of its own.',
  use: 'The details of a row without leaving the list, a filter of many parts, a menu on a phone (from the left or the bottom). foot holds its actions, in sight while the body scrolls.',
  avoid: 'A question that needs an answer before anything else (modal). Something people come back to (a page with an address).',
  variants: ['from the right', 'from the left', 'from the bottom', 'with actions at its foot'],
  states: ['open', 'closing'],
  a11y: 'The modal’s dialog: aria-modal, named by its title, Tab kept inside, Esc closes it and gives the focus back to what opened it.',
  props: {
    Drawer: {
      open: 'Is it there',
      onClose: 'Its ×, Esc or a press outside asks it to close',
      title: 'Its heading',
      side: "'right' | 'left' | 'bottom'",
      foot: 'Its actions, at the bottom while the body scrolls',
      initialFocus: 'A ref to what gets the focus as it opens, instead of the ×',
    },
    DrawerPanel: { title: 'Its heading', side: 'The edge it would be at', foot: 'Its actions. The panel as it looks open, held in a page' },
  },
  playground: {
    controls: [
      { key: 'side', label: 'From', choices: [['right', 'The right'], ['left', 'The left'], ['bottom', 'The bottom']] },
      { key: 'foot', label: 'Actions at its foot', on: true },
    ],
    render: ({ side, foot }) => <Demo side={side} foot={foot} />,
  },
};
