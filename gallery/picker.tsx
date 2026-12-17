import { useState } from 'react';
import { Picker } from '@/components/ui/picker';
import { Swatch } from '@/components/ui/swatch';
import type { Meta, Options } from './meta';

const LOOKS = [
  { label: 'Washi', blurb: 'Paper by day, Obsidian by night.', colours: ['var(--bg-2)', 'var(--accent)', 'var(--series-1)'] },
  { label: 'Canopy', blurb: 'Greens, rounded and soft.', colours: ['var(--series-2)', 'var(--series-3)', 'var(--series-4)'] },
  { label: 'Ledger', blurb: 'Ruled lines and square corners.', colours: ['var(--text)', 'var(--series-4)', 'var(--series-1)'] },
];

function Demo({ marks, blurbs, lock, custom }: Options) {
  const [locked, setLocked] = useState(false);

  return (
    <div className="fui-picker__demo">
      <Picker
        key={String(custom)}
        label="Style"
        defaultValue={custom ? -1 : 0}
        options={LOOKS.map(({ label, blurb, colours }) => ({
          key: label.toLowerCase(),
          label,
          blurb: blurbs ? blurb : undefined,
          mark: marks && <Swatch colours={colours} shape="bars" />,
        }))}
        lock={lock ? { label: 'Lock the style', on: locked, onToggle: setLocked } : undefined}
      />
    </div>
  );
}

export const meta: Meta = {
  name: 'picker',
  purpose: 'Picks one option out of a short list, each shown as what it looks like, and lets each be seen before it is kept.',
  use: 'Choosing a look: a palette, a radius, a font, a style. onPreview shows an option while it is pointed at or arrowed to; leaving the list without choosing puts the old one back.',
  avoid: 'A long list to search (combobox), or plain words with nothing to show (segmented, or a native select).',
  variants: ['with swatches', 'with a line under each name', 'with a lock', 'Custom (none of them)'],
  states: ['open (upwards when there is no room below)', 'an option active', 'locked'],
  a11y: 'A button with aria-haspopup="listbox" opens a listbox; aria-activedescendant follows the arrows, Home and End; Enter or Space keeps one, Esc puts the old one back and returns the focus. The lock is a toggle button with aria-pressed.',
  props: {
    Picker: {
      label: 'What is picked: "Style"',
      options: '[{ key, label, blurb, mark }]; mark shows what choosing it looks like (a <Swatch>)',
      value: 'The index of the option chosen; -1 for none of them',
      onChange: '(index) => …',
      defaultValue: 'The option chosen to begin with, for a picker that holds its own state',
      onPreview: '(index) => …: an option is being looked at, or, the list closed, the one that was there',
      lock: '{ on, onToggle(on), label, title }: a button beside it that holds the choice',
      custom: 'What it says when none is chosen',
      'data-*': 'For its buttons',
    },
  },
  playground: {
    controls: [
      { key: 'marks', label: 'Swatches', on: true },
      { key: 'blurbs', label: 'A line under each name' },
      { key: 'lock', label: 'A lock' },
      { key: 'custom', label: 'None of them chosen' },
    ],
    render: (options) => <Demo {...options} />,
  },
};
