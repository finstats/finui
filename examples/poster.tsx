import { Poster } from '@/components/ui/poster';
import { RankList } from '@/components/ui/rank-list';

const FILMS = [
  { name: 'Big Buck Bunny', watched: '12h 4m' },
  { name: 'Sintel', watched: '6h 50m' },
];

export function MostWatchedFilms() {
  return (
    <RankList
      rows={FILMS.map(({ name, watched }) => ({
        name,
        value: watched,
        thumb: <Poster name={name} size="sm" />,
      }))}
    />
  );
}
