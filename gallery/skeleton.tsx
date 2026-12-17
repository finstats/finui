import { Fragment } from 'react';
import { SkeletonBlock, SkeletonCard, SkeletonLine, SkeletonRows, SkeletonTable, SkeletonTiles } from '@/components/ui/skeleton';
import type { Meta } from './meta';

export const meta: Meta = {
  name: 'skeleton',
  purpose: 'Holds the place of what is loading, in its shape, so the page does not jump when it arrives.',
  use: 'As a view’s first paint when loading is slow. Shaped like what comes: rows for a list, a block for a chart, tiles for tiles.',
  avoid: 'A skeleton that flashes for a moment (wait before showing one). A skeleton for something that failed (error) or is empty (empty).',
  variants: ['line', 'block', 'rows', 'table', 'tiles', 'card with a block', 'card with rows'],
  states: ['breathes; holds still with reduced motion'],
  a11y: 'Decorative: the view around it says it is loading where that matters.',
  props: {
    SkeletonLine: { 'width, height': 'A line of text' },
    SkeletonBlock: { height: 'A chart or a picture' },
    SkeletonRows: { count: 'A list, at most five rows of it' },
    SkeletonTable: { count: 'A table, at most five rows of it' },
    SkeletonTiles: { count: 'A row of stat tiles' },
    SkeletonCard: {
      height: 'A card with a block of this height in it',
      rows: 'A card with a list of this many rows instead',
      title: 'false for a card without a heading',
    },
    Skeleton: { 'className, style': 'Any other shape: fui-skeleton--poster, or a size of your own' },
  },
  playground: {
    controls: [
      { key: 'shape', label: 'Shape', choices: [['lines', 'Lines'], ['rows', 'A list'], ['table', 'A table'], ['tiles', 'Tiles'], ['card', 'A card']] },
      { key: 'more', label: 'More of it' },
    ],
    render: ({ shape, more }) => {
      const count = more ? 5 : 2;
      if (shape === 'rows') return <SkeletonRows count={count} />;
      if (shape === 'table') return <SkeletonTable count={count} />;
      if (shape === 'tiles') return <SkeletonTiles count={more ? 4 : 2} />;
      if (shape === 'card') return <SkeletonCard rows={count} />;
      return (
        <div>
          <SkeletonLine width="40%" height={14} />
          <br />
          {Array.from({ length: count - 1 }, (_, i) => <Fragment key={i}><SkeletonLine width="70%" /><br /></Fragment>)}
          <SkeletonBlock height={more ? 140 : 90} />
        </div>
      );
    },
  },
};
