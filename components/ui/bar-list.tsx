// FinUI: bar-list. A ranked list where each row's length is its amount: the name and the value in words, a thin bar under
// them from the same start, longest first. Rows may lead somewhere.

import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import { compact } from './chart.plan';

export interface BarListItem {
  name: string;
  value: number;
  /** Where the row leads. */
  href?: string;
  /** A quiet word beside the name. */
  note?: ReactNode;
}

export interface BarListProps {
  /** In any order: the largest comes first. */
  items: readonly BarListItem[];
  /** How a value is written. */
  format?: (value: number) => ReactNode;
  /** The most rows; past it, the smallest are summed into "And N more". */
  max?: number;
}

/** Things ranked by an amount, each with a bar as long as its share of the largest. */
export function BarList({ items, format = compact, max = 8 }: BarListProps) {
  const sorted = [...items].sort((a, b) => b.value - a.value);
  const shown = sorted.length > max ? sorted.slice(0, max - 1) : sorted;
  const rest = sorted.slice(shown.length);
  const restSum = rest.reduce((sum, item) => sum + item.value, 0);
  const largest = Math.max(1, restSum, ...shown.map((item) => item.value));

  return (
    <ol className="fui-bar-list">
      {shown.map((item, i) => <Row key={i} {...item} share={item.value / largest} format={format} />)}
      {rest.length > 0 && (
        <Row
          name={say('bar_list.and_more', `And ${rest.length} more`, { count: rest.length })}
          value={restSum}
          share={restSum / largest}
          format={format}
          isRest
        />
      )}
    </ol>
  );
}

interface RowProps extends BarListItem {
  /** Its bar's length, 0 to 1. */
  share: number;
  format: (value: number) => ReactNode;
  /** The sum of the ones there was no room for. */
  isRest?: boolean;
}

function Row({ name, value, href, note, share, format, isRest }: RowProps) {
  return (
    <li className={cn('fui-bar-list__row', isRest && 'is-other')}>
      <div className="fui-bar-list__line">
        {href ? <a className="fui-bar-list__name" href={href}>{name}</a> : <span className="fui-bar-list__name">{name}</span>}
        {note && <span className="fui-bar-list__note">{note}</span>}
        <span className="fui-bar-list__value">{format(value)}</span>
      </div>
      <span className="fui-bar-list__track" aria-hidden="true">
        <span className="fui-bar-list__fill" style={{ width: `${Math.max(1, share * 100)}%` }} />
      </span>
    </li>
  );
}
