import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import type { Meta } from './meta';

function Finding({ long }: { long: boolean }) {
  return (
    <div>
      <p>Low Orbit: episodes 4 and 5 are missing between 3 and 6.</p>
      {long && <p>Dismissing it hides it until the files change. The audit log keeps who did it and when, and it travels in a backup.</p>}
    </div>
  );
}

// Drawn in place to look at, and a button that opens it for real.
function Demo({ wide, long }: { wide: boolean; long: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="fui-modal__demo">
      <div className={wide ? 'fui-modal fui-modal--wide' : 'fui-modal'} role="group" aria-label="Dismiss finding">
        <div className="fui-modal__head"><h2 className="fui-modal__title">Dismiss finding</h2></div>
        <div className="fui-modal__body"><Finding long={long} /></div>
      </div>
      <Button onClick={() => setOpen(true)}>Open it</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Dismiss finding" wide={wide}><Finding long={long} /></Modal>
    </div>
  );
}

export const meta: Meta = {
  name: 'modal',
  purpose: 'Asks for one thing, or shows one thing closer, above the page.',
  use: 'A short form (a note, a choice) or a closer look (a play’s details). wide for a closer look. bare when the content draws its own heading. Keep it drawn and change open, so it fades out with what it said.',
  avoid: 'A modal for something a page could hold. A modal that opens another one without need. Hiding an error in one.',
  variants: ['plain', 'wide', 'bare'],
  states: ['open', 'closing (fades, already gone for the pointer)', 'stacked'],
  a11y: 'role="dialog" aria-modal="true", named by its title; Tab stays inside; Esc closes only the top one and stops there; focus returns to what opened it.',
  props: {
    Modal: {
      open: 'Is it there',
      onClose: 'Its ×, Esc or a press outside asks it to close',
      title: 'Its heading, or with bare its name for a screen reader',
      wide: 'Room for a closer look',
      bare: 'Without a heading, a × or padding',
      initialFocus: 'A ref to what gets the focus as it opens, instead of the ×',
      className: 'On the dialog',
    },
  },
  playground: {
    controls: [
      { key: 'wide', label: 'Wide' },
      { key: 'long', label: 'A long body' },
    ],
    render: ({ wide, long }) => <Demo wide={wide} long={long} />,
  },
};
