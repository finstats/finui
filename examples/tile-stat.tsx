import { Avatar } from '@/components/ui/avatar';
import { Tile, TileStat, TileStats } from '@/components/ui/tile-stat';

export function WhatAndWho() {
  return (
    <TileStats>
      <TileStat picture={<Tile icon="tv" tone="accent" />} name="Living room TV" figure="223" unit="plays" />
      <TileStat picture={<Avatar name="alice" size={48} />} name="alice" figure="41" unit="hours" href="#/people/alice" />
    </TileStats>
  );
}
