import { BarList } from '@/components/ui/bar-list';

const MOST_WATCHED = [
  { name: 'Big Buck Bunny', value: 412, href: '#bunny', note: 'Film' },
  { name: 'Sintel', value: 238, href: '#sintel', note: 'Film' },
  { name: 'Caminandes', value: 190, href: '#caminandes', note: 'Show' },
  { name: 'Spring', value: 96 },
  { name: 'Elephants Dream', value: 41 },
  { name: 'Cosmos Laundromat', value: 22 },
];

export function MostWatched() {
  return <BarList items={MOST_WATCHED} max={5} format={(plays) => `${plays} plays`} />;
}
