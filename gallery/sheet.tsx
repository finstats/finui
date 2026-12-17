import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet } from '@/components/ui/sheet';
import type { Meta } from './meta';

interface EpisodesProps {
  open: boolean;
  onClose: () => void;
  long: boolean;
  atStart: boolean;
  into?: HTMLElement | null;
}

function Episodes({ long, atStart, ...sheet }: EpisodesProps) {
  const chosen = useRef<HTMLParagraphElement>(null);
  const at = long ? 20 : 1;
  return (
    <Sheet {...sheet} title="Low Orbit" start={atStart ? chosen : undefined}>
      {Array.from({ length: long ? 30 : 3 }, (_, i) => (
        <p key={i} ref={i === at ? chosen : undefined}>{`Episode ${i + 1}${i === at && atStart ? ', the one chosen' : ''}`}</p>
      ))}
    </Sheet>
  );
}

// Open in a phone's frame to look at, and a button that opens it over the page.
function Demo({ long, start }: { long: boolean; start: boolean }) {
  const [phone, setPhone] = useState<HTMLElement | null>(null);
  const [here, setHere] = useState(true);
  const [over, setOver] = useState(false);
  return (
    <div className="fui-sheet__demo">
      <div className="fui-sheet__demo-frame" ref={setPhone}>
        <Button size="sm" onClick={() => setHere(true)}>Open it here</Button>
        <Episodes open={here} onClose={() => setHere(false)} long={long} atStart={start} into={phone} />
      </div>
      <Button onClick={() => setOver(true)}>Open it over the page</Button>
      <Episodes open={over} onClose={() => setOver(false)} long={long} atStart={start} />
    </div>
  );
}

export const meta: Meta = {
  name: 'sheet',
  purpose: 'Slides a panel up from the bottom of a phone, where the thumb can drag it away again.',
  use: 'A list to choose from or a few details on a phone, over the page they belong to. start names the row to have in view when it opens. useSheetDrag and SheetHandle alone for a sheet an app draws itself.',
  avoid: 'A panel from a side, or one with actions at its foot (drawer). A question that needs an answer before anything else (modal).',
  variants: ['a phone: a handle to drag', 'a wider window: a head with the title and a ×, at most 560 px wide'],
  states: ['is-open', 'is-dragging: it follows the finger, without a transition', 'closing (slides away, already gone for the pointer)'],
  a11y: 'role="dialog" aria-modal="true", named by its title; Tab stays inside; Esc closes only the top one and stops there; the focus goes to the panel, and back to what opened it, without scrolling anything. The handle is a button, so Enter and Space close it too.',
  props: {
    Sheet: {
      open: 'Is it there',
      onClose: 'Its handle, its ×, Esc or a press outside asks it to close',
      title: 'Its name, and its heading on a wider window',
      start: 'A ref to the row to have in the middle when it opens',
      into: 'A positioned element to open in instead of the page (a phone’s frame); null while there is none yet',
    },
    useSheetDrag: {
      'sheet, { onTap, onDown, onUp }': 'Drags a sheet of the app’s own: onUp for one that can grow, onDown when it is let go to leave, onTap for a press. Answers { handle, className, style }',
    },
    SheetHandle: { '...handle': 'The bar it is dragged by, given what useSheetDrag answered' },
  },
  playground: {
    controls: [
      { key: 'long', label: 'A long body', on: true },
      { key: 'start', label: 'Open at the one chosen', on: true },
    ],
    render: ({ long, start }) => <Demo key={`${long} ${start}`} long={long} start={start} />,
  },
};
