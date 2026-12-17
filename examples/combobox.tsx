import { useEffect, useState } from 'react';
import { Combobox, type ComboboxOption } from '@/components/ui/combobox';

/** Stands in for a request to your server. */
async function fetchPeople(): Promise<ComboboxOption[]> {
  return ['alice', 'bob', 'carol', 'dave'].map((name) => ({ value: name, label: name }));
}

export function WatchedBy() {
  const [people, setPeople] = useState<ComboboxOption[]>();
  const [chosen, setChosen] = useState('');

  useEffect(() => {
    fetchPeople().then(setPeople);
  }, []);

  return (
    <div>
      <Combobox label="User" allLabel="Everyone" options={people} value={chosen} onChange={setChosen} multiple />
      <p>Showing what {chosen ? chosen.split(',').join(' and ') : 'everyone'} watched.</p>
    </div>
  );
}
