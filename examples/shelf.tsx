import { Card } from '@/components/ui/card';
import { MediaCard } from '@/components/ui/media-card';
import { Poster } from '@/components/ui/poster';
import { ShelfArrows, ShelfRow, useShelf } from '@/components/ui/shelf';

const FILMS = ['Big Buck Bunny', 'Sintel', 'Tears of Steel', 'Cosmos Laundromat', 'Elephants Dream', 'Spring', 'Agent 327'];

export function RecentlyAdded() {
  const shelf = useShelf('Recently added');

  return (
    <Card title="Recently added" actions={!shelf.fits && <ShelfArrows shelf={shelf} />}>
      <ShelfRow shelf={shelf}>
        {FILMS.map((name) => (
          <MediaCard key={name} href="#" poster={<Poster name={name} size="md" />} name={name} />
        ))}
      </ShelfRow>
    </Card>
  );
}
