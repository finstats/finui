import { useState } from 'react';
import { DropdownMenu } from '@/components/ui/dropdown-menu';

export function PlaylistActions() {
  const [films, setFilms] = useState(3);

  return (
    <>
      <p>Friday evening: {films} films</p>
      <DropdownMenu
        label="Actions"
        items={[
          { label: 'Add a film', icon: 'plus', onSelect: () => setFilms(films + 1) },
          { label: 'Open in a new tab', icon: 'external', href: '#/playlist', newTab: true },
          { separator: true },
          { label: 'Empty it', icon: 'trash', danger: true, disabled: films === 0, onSelect: () => setFilms(0) },
        ]}
      />
    </>
  );
}
