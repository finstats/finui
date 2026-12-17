import { Poster } from '@/components/ui/poster';
import { StreamCard } from '@/components/ui/stream-card';
import { Tile } from '@/components/ui/tile-stat';

export function PlayingNow() {
  return (
    <StreamCard
      title="Sintel"
      href="#/films/sintel"
      sub="2010"
      subIcon="film"
      who="alice"
      poster={<Poster name="Sintel" size="grid" />}
      tile={<Tile icon="tv" tone="accent" size={32} />}
      facts={[
        [['Player', 'Living room TV'], ['Stream', 'Direct play']],
        [['Bandwidth', '8.8 Mbps']],
      ]}
      eta="Ends at 21:40"
      time="6:12 / 14:48"
      progress={0.42}
    />
  );
}
