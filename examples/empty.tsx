import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty';
import { RankList } from '@/components/ui/rank-list';

export function Watchlist() {
  const [films, setFilms] = useState<string[]>([]);
  if (films.length) return <RankList rows={films.map((name) => ({ name, value: '2010' }))} />;

  return (
    <EmptyState
      title="Nothing on your list"
      action={<Button variant="primary" onClick={() => setFilms(['Sintel'])}>Add Sintel</Button>}
    >
      Films you mean to watch wait here, the newest first.
    </EmptyState>
  );
}
