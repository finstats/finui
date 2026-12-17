import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { StatTile, StatTiles, type StatTilesProps } from './stat-tile';

/** The shape of something that is coming, in grey, at the size its class or its style gives it. */
export function Skeleton({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return <span {...props} className={cn('fui-skeleton', className)} />;
}

/** A line of text. */
export function SkeletonLine({ width = '60%', height = 12 }: { width?: string | number; height?: number }) {
  return <Skeleton style={{ width, height }} />;
}

/** A chart, or a picture. */
export function SkeletonBlock({ height = 120 }: { height?: number }) {
  return <div className="fui-skeleton fui-skeleton--block" style={{ height }} />;
}

export interface SkeletonTilesProps extends StatTilesProps {
  count?: number;
  /** `false` when the tiles to come have no line under the number. */
  hint?: boolean;
}

/**
 * A row of stat tiles. Each is the tile it becomes, with a bar where each text will be, so the row keeps its height when
 * the numbers come. Give it the look of the row it stands in for: `three`, `quiet`, a class.
 */
export function SkeletonTiles({ count = 4, hint = true, ...row }: SkeletonTilesProps) {
  const label = <SkeletonLine width="45%" height={10} />;
  const value = <SkeletonLine width={110} height={20} />;

  return (
    <StatTiles {...row}>
      {times(count, (i) =>
        hint ? (
          <StatTile key={i} label={label} value={value} hint={<SkeletonLine width={80} height={9} />} />
        ) : (
          <div key={i} className="fui-stat-tile">
            <div className="fui-stat-tile__label">{label}</div>
            <div className="fui-stat-tile__value">{value}</div>
          </div>
        ),
      )}
    </StatTiles>
  );
}

// Five rows say "a list" as well as fifty do.
const MOST_ROWS = 5;

/** A list: a picture and two lines, some rows of it (at most five). */
export function SkeletonRows({ count = 5 }: { count?: number }) {
  return (
    <div className="fui-skeleton__rows">
      {times(Math.min(count, MOST_ROWS), (i) => (
        <div key={i} className="fui-skeleton__row">
          <Skeleton className="fui-skeleton--thumb" />
          <div className="fui-skeleton__lines">
            <SkeletonLine width="55%" />
            <SkeletonLine width="30%" height={10} />
          </div>
        </div>
      ))}
    </div>
  );
}

/** A table, some rows of it (at most five). */
export function SkeletonTable({ count = 5 }: { count?: number }) {
  return (
    <div className="fui-skeleton__rows">
      {times(Math.min(count, MOST_ROWS), (i) => (
        <div key={i} className="fui-skeleton__row">
          <SkeletonLine width="18%" />
          <SkeletonLine width="34%" />
          <SkeletonLine width="12%" />
          <SkeletonLine width="14%" />
        </div>
      ))}
    </div>
  );
}

export interface SkeletonCardProps {
  /** The height of the block in it: a chart. */
  height?: number;
  /** A list of this many rows in place of the block. */
  rows?: number;
  /** `false` for a card without a heading. */
  title?: boolean;
}

/** A card with a chart in it, or a list. */
export function SkeletonCard({ height = 240, rows, title = true }: SkeletonCardProps) {
  return (
    <section className="fui-card">
      {title && <div className="fui-card__head"><SkeletonLine width="28%" height={14} /></div>}
      <div className="fui-card__body">
        {rows === undefined ? <SkeletonBlock height={height} /> : <SkeletonRows count={rows} />}
      </div>
    </section>
  );
}

const times = (count: number, draw: (i: number) => ReactNode) => Array.from({ length: count }, (_, i) => draw(i));
