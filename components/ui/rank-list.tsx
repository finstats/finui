import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface RankRow {
  name: ReactNode;
  /** The figure it was ranked by; a node draws itself. */
  value: ReactNode;
  /** A smaller figure under the value. */
  note?: ReactNode;
  /** A line under the name. Without one the name sits in the middle of the row, beside its picture. */
  sub?: ReactNode;
  /** A picture: a <Poster>, an <Avatar>. */
  thumb?: ReactNode;
  href?: string | null;
}

export interface RankListProps extends Omit<HTMLAttributes<HTMLOListElement>, 'children'> {
  /** In order, the most first. */
  rows: RankRow[];
}

/** The most of something, in order: a number, a picture, a name, and on the right the figure it was ranked by. */
export function RankList({ rows, className, ...props }: RankListProps) {
  return (
    <ol {...props} className={cn('fui-rank-list', className)}>
      {rows.map(({ name, value, note, sub, thumb, href }, i) => (
        <li key={i} className="fui-rank-list__row">
          <span className="fui-rank-list__rank mono">{i + 1}</span>
          {thumb}
          <div className="fui-rank-list__main">
            {href
              ? <a href={href} className="fui-rank-list__name">{name}</a>
              : <span className="fui-rank-list__name">{name}</span>}
            {sub && <div className="fui-rank-list__sub">{sub}</div>}
          </div>
          <div className="fui-rank-list__nums">
            {typeof value === 'string' ? <span className="mono fui-rank-list__watch">{value}</span> : value}
            <span className="mono fui-rank-list__plays">{note}</span>
          </div>
        </li>
      ))}
    </ol>
  );
}
