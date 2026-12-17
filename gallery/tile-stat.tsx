import { Tile, TileStat, TileStats } from '@/components/ui/tile-stat';
import type { Meta } from './meta';

export const meta: Meta = {
  name: 'tile-stat',
  purpose: 'Shows one thing as a coloured tile or a picture, its name, and a figure in large numbers beside it.',
  use: 'How much each app or person was used, a grid of them; the tile alone marks a kind of app in a list.',
  avoid: 'A ranking that needs its order read (rank-list). A figure that needs its trend (stat-tile).',
  variants: ['with a tile', 'with an avatar', 'a tile alone', 'in a grid'],
  states: [],
  a11y: 'The tile is decoration beside its name unless it is given a label; the figure is text.',
  props: {
    Tile: {
      icon: 'Any icon',
      tone: "'accent' | 'good' | 'critical' | 'series-2' | 'series-4' | 'neutral'",
      size: 'Its width and height, in px',
      label: 'Its name for a screen reader, for a tile that stands alone',
    },
    TileStat: {
      picture: 'A <Tile>, an <Avatar>',
      name: 'What it is',
      figure: 'The number, large',
      unit: 'The small word after it',
      href: 'Makes the name a link',
    },
    TileStats: { children: 'Several, in a grid that wraps' },
  },
  playground: {
    controls: [{ key: 'unit', label: 'A unit after the figure', on: true }],
    render: ({ unit }) => {
      const plays = unit && 'plays';
      return (
        <TileStats>
          <TileStat picture={<Tile icon="globe" tone="accent" />} name="Web browser" figure="1,745" unit={plays} />
          <TileStat picture={<Tile icon="smartphone" tone="good" />} name="Phone" figure="572" unit={plays} />
          <TileStat picture={<Tile icon="tv" tone="series-4" />} name="Living room TV" figure="223" unit={plays} />
          <TileStat picture={<Tile icon="music" tone="critical" />} name="Music player" figure="17" unit={plays} />
        </TileStats>
      );
    },
  },
};
