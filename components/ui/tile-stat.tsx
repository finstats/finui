import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';
import type { IconName } from '../../lib/icons';
import { Icon } from './icon';

export interface TileProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  icon: IconName;
  /** What it says of the figure, in colour: good, a warning, something wrong. */
  tone?: 'accent' | 'good' | 'critical' | 'series-2' | 'series-4' | 'neutral';
  /** Its width and height, in px. */
  size?: number;
  /** Its name for a screen reader, for a tile that stands alone. */
  label?: string;
}

/** A coloured square with an icon on it: it marks a kind of thing at a glance. */
export function Tile({ icon, tone = 'neutral', size = 48, label, className, style, ...props }: TileProps) {
  return (
    <span
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      {...props}
      className={cn('fui-tile-stat__tile', `fui-tile-stat__tile--${tone}`, className)}
      style={{ width: size, height: size, ...style }}
    >
      <Icon name={icon} size={Math.round(size * 0.55)} />
    </span>
  );
}

export interface TileStatProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** A <Tile>, an <Avatar>. */
  picture: ReactNode;
  name: ReactNode;
  /** The number, large. */
  figure: ReactNode;
  /** The small word after it: "plays". */
  unit?: ReactNode;
  /** Makes the name a link. */
  href?: string | null;
}

/** One thing as a tile or a picture, with its name and a figure in large numbers beside it. */
export function TileStat({ picture, name, figure, unit, href, className, ...props }: TileStatProps) {
  return (
    <div {...props} className={cn('fui-tile-stat', className)}>
      {picture}
      <div className="fui-tile-stat__text">
        {href ? <a className="fui-tile-stat__name" href={href}>{name}</a> : <span className="fui-tile-stat__name">{name}</span>}
        <span className="fui-tile-stat__figure">
          {figure}
          {unit && <span className="fui-tile-stat__unit">{unit}</span>}
        </span>
      </div>
    </div>
  );
}

/** A grid of them that wraps. */
export function TileStats({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={cn('fui-tile-stat__grid', className)} />;
}
