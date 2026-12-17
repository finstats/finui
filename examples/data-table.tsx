import { useState } from 'react';
import { DataTable } from '@/components/ui/data-table';

const FILMS = [
  { id: 1, title: 'Big Buck Bunny', year: 2008, plays: 1204, size: '4.1 GB' },
  { id: 2, title: 'Sintel', year: 2010, plays: 96, size: '850 MB' },
  { id: 3, title: 'Tears of Steel', year: 2012, plays: 15, size: '12 GB' },
  { id: 4, title: 'Cosmos Laundromat', year: 2015, plays: 41, size: '310 MB' },
];

export function FilmsTable({ withSize = true }: { withSize?: boolean }) {
  const [opened, setOpened] = useState('');

  return (
    <>
      <DataTable
        rows={FILMS}
        rowKey={(film) => film.id}
        columns={[
          { key: 'title', header: 'Title', rowHeader: true, cell: (film) => film.title },
          { key: 'year', header: 'Year', cell: (film) => film.year },
          { key: 'plays', header: 'Plays', align: 'right', cell: (film) => film.plays.toLocaleString('en') },
          // Sorted by what it says: 850 MB comes before 4.1 GB.
          withSize && { key: 'size', header: 'Size', align: 'right', cell: (film) => film.size },
        ]}
        filter
        label="Find a film"
        onRowClick={(film) => setOpened(film.title)}
      />
      <p aria-live="polite">{opened ? `Opened ${opened}.` : 'Press a film to open it.'}</p>
    </>
  );
}
