import { useState } from 'react';
import { Picker } from '@/components/ui/picker';
import { Swatch } from '@/components/ui/swatch';

const ACCENTS = [
  { name: 'Sea', colour: 'var(--series-1)' },
  { name: 'Moss', colour: 'var(--series-2)' },
  { name: 'Ember', colour: 'var(--series-4)' },
];

export function AccentPicker() {
  const [kept, setKept] = useState(0);
  const [seen, setSeen] = useState(0);

  return (
    <div style={{ width: 'min(100%, 260px)' }}>
      <Picker
        label="Accent"
        options={ACCENTS.map(({ name, colour }) => ({ label: name, mark: <Swatch colours={[colour]} /> }))}
        value={kept}
        onChange={(index) => {
          setKept(index);
          setSeen(index);
        }}
        onPreview={setSeen}
      />
      <h3 style={{ color: ACCENTS[seen]?.colour }}>Big Buck Bunny</h3>
    </div>
  );
}
