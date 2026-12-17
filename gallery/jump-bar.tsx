import { useState } from 'react';
import { JumpBar, type JumpGroup } from '@/components/ui/jump-bar';
import type { Meta } from './meta';

const VERSIONS: JumpGroup[] = [
  {
    title: 'Quieter evenings',
    items: [
      { key: '3.2.0', label: 'v3.2.0', note: '2 May 2031', mark: 'Running now' },
      { key: '3.1.1', label: 'v3.1.1', note: '11 April 2031' },
      { key: '3.1.0', label: 'v3.1.0', note: '28 March 2031' },
    ],
  },
  {
    title: 'A place for everything',
    items: [
      { key: '3.0.0', label: 'v3.0.0', note: '1 February 2031' },
      { key: '2.9.0', label: 'v2.9.0', note: '9 December 2030' },
    ],
  },
];

// In a phone's frame with its list open: what the switches change is in the list.
function Demo({ groups }: { groups: JumpGroup[] }) {
  const [phone, setPhone] = useState<HTMLElement | null>(null);
  return (
    <div className="fui-jump-bar__demo" ref={setPhone}>
      <JumpBar label="Versions" groups={groups} defaultValue="3.1.1" defaultOpen into={phone} />
    </div>
  );
}

export const meta: Meta = {
  name: 'jump-bar',
  purpose: 'Says where a long page is, and jumps to any other part of it, where a list beside the page does not fit.',
  use: 'Over a page of many parts in one order (versions, chapters, seasons), below the width where a list of them fits beside it. Change value as the page is scrolled, and go there when onChange asks.',
  avoid: 'Parts of a few words that fit a row (tabs, segmented). Pages that are not one after another (a menu).',
  variants: ['in groups, each with a title', 'one group, without a title', 'a mark on one of them'],
  states: ['at an end: that arrow is disabled', 'the list open, the part it is at marked (is-at, aria-current) and in view'],
  a11y: 'Three buttons: each arrow is named by newer and older, the middle one by label and where it is, with aria-haspopup="dialog". The list is the sheet’s dialog: Tab stays inside, Esc closes it, and the focus goes back to the bar.',
  props: {
    JumpBar: {
      label: 'What its parts are: “Versions”',
      groups: '[{ title, items: [{ key, label, note, mark }] }], in the page’s order',
      value: 'The key of the part the page is at; without it the bar keeps it itself, from defaultValue on',
      onChange: '(key) => …: an arrow or a row was pressed, go there',
      newer: 'The name of the arrow to the part before',
      older: 'The name of the arrow to the part after',
      defaultOpen: 'Its list is open from the start',
      into: 'What its list opens in instead of the page, as a Sheet’s',
    },
  },
  playground: {
    controls: [
      { key: 'groups', label: 'In groups', on: true },
      { key: 'mark', label: 'A mark', on: true },
    ],
    render: ({ groups, mark }) => {
      const shown = mark ? VERSIONS : VERSIONS.map((group) => ({ ...group, items: group.items.map((item) => ({ ...item, mark: null })) }));
      return <Demo key={`${groups} ${mark}`} groups={groups ? shown : [{ items: shown.flatMap((group) => group.items) }]} />;
    },
  },
};
