import { useState } from 'react';
import { TagInput } from '@/components/ui/tag-input';

export function GenreFilter() {
  const [genres, setGenres] = useState(['Drama', 'Animation']);

  return (
    <div>
      <TagInput label="Genres" placeholder="Add a genre…" max={5} value={genres} onChange={setGenres} />
      <p>{genres.length ? `Only ${genres.join(', ')}` : 'Every genre'}</p>
    </div>
  );
}
