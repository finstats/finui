import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { Picture } from '../../lib/picture';

export interface StatCardRow {
  name: ReactNode;
  value: ReactNode;
  /** A word or two under the name. */
  sub?: ReactNode;
  href?: string | null;
}

export interface StatCardProps extends Omit<HTMLAttributes<HTMLElement>, 'title' | 'children'> {
  title: ReactNode;
  /** What the rows are ranked by: Plays, Users. */
  column?: ReactNode;
  rows: StatCardRow[];
  /** `false` drops the numbers, for a list of facts rather than a ranking. */
  ranked?: boolean;
  /** What leads it, on the left: a poster, an avatar, a tile. */
  picture?: ReactNode;
  /** The address of a picture drawn dimmed behind the whole card. */
  art?: string | null;
}

/** One statistic as a card: a picture of what leads it, its name and measure, and the rows, the first one large. */
export function StatCard({ title, column, rows, ranked = true, picture, art, className, ...props }: StatCardProps) {
  const List = ranked ? 'ol' : 'ul';

  return (
    <section {...props} className={cn('fui-stat-card', className)}>
      <Picture className="fui-stat-card__art" src={art} />
      {picture && <div className="fui-stat-card__picture">{picture}</div>}
      <div className="fui-stat-card__body">
        <div className="fui-stat-card__head">
          <h3 className="fui-stat-card__title">{title}</h3>
          {column && <span className="fui-stat-card__column">{column}</span>}
        </div>
        <List className="fui-stat-card__rows">
          {rows.map((row, i) => (
            <li key={i} className="fui-stat-card__row">
              {ranked && <span className="fui-stat-card__rank">{i + 1}</span>}
              <span className="fui-stat-card__name">
                {row.href ? <a href={row.href}>{row.name}</a> : row.name}
                {row.sub && <span className="fui-stat-card__sub">{row.sub}</span>}
              </span>
              <span className="fui-stat-card__value">{row.value}</span>
            </li>
          ))}
        </List>
      </div>
    </section>
  );
}

/** A grid of stat cards, as many to a row as the width allows. */
export function StatCards({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={cn('fui-stat-card__grid', className)} />;
}
