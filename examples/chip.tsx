import { useState } from 'react';
import { ChipSet, RemovableChip } from '@/components/ui/chip';

export function FiltersInForce() {
  const [filters, setFilters] = useState(['Kind: Movies', 'Year: 2008', 'Watched by alice']);
  const remove = (filter: string) => setFilters(filters.filter((other) => other !== filter));

  if (!filters.length) return <p>Everything is shown.</p>;
  return (
    <ChipSet>
      {filters.map((filter) => (
        <RemovableChip key={filter} removeLabel={`Remove “${filter}”`} onRemove={() => remove(filter)}>
          {filter}
        </RemovableChip>
      ))}
    </ChipSet>
  );
}
