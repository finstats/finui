import { useState } from 'react';
import { Icon } from '@/components/ui/icon';
import { SearchPanel } from '@/components/ui/search';

const FILMS = ['Big Buck Bunny', 'Sintel', 'Tears of Steel', 'Cosmos Laundromat', 'Spring'];

export function FilmSearch() {
  const [words, setWords] = useState('');
  const [picked, setPicked] = useState('nothing yet');

  const wanted = words.trim().toLowerCase();
  const rows = FILMS.filter((film) => film.toLowerCase().includes(wanted)).map((film) => ({
    label: film,
    thumb: <span className="fui-search__icon"><Icon name="film" size={15} /></span>,
  }));

  return (
    <div>
      <SearchPanel
        label="Find a film"
        placeholder="Find a film"
        value={words}
        onChange={setWords}
        groups={[{ title: 'Films', rows }]}
        note={`No film is called “${words.trim()}”.`}
        onPick={(row) => setPicked(row.label)}
        onEscape={() => setWords('')}
      />
      <p>Opened: {picked}</p>
    </div>
  );
}
