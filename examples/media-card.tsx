import { MediaCard, MediaGrid } from '@/components/ui/media-card';
import { Poster } from '@/components/ui/poster';

const FILMS = [
  { id: 1, name: 'Big Buck Bunny', year: 2008 },
  { id: 2, name: 'Sintel', year: 2010 },
  { id: 3, name: 'Tears of Steel', year: 2012 },
];

export function FilmLibrary() {
  return (
    <MediaGrid>
      {FILMS.map(({ id, name, year }) => (
        <MediaCard
          key={id}
          href={`#/films/${id}`}
          poster={<Poster name={name} size="grid" />}
          name={name}
          sub={year}
        />
      ))}
    </MediaGrid>
  );
}
