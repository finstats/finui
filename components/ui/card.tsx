import { useState, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import { Button } from './button';
import { Icon } from './icon';

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  title?: ReactNode;
  /** A line under the title. */
  sub?: ReactNode;
  /** What stands on the right of the title. */
  actions?: ReactNode;
  /** The body reaches the card's edges: for a table or a list that draws its own. */
  flush?: boolean;
  /** Makes the whole card a link: an entry of an index, a way into what it names. */
  href?: string;
  ref?: Ref<HTMLElement>;
}

/** A surface that holds one thing (a chart, a list, a form), with a heading, a line under it and actions on the right. */
export function Card({ title, sub, actions, flush, href, className, children, ref, ...props }: CardProps) {
  const classes = cn('fui-card', href && 'fui-card--link', flush && 'fui-card--flush', className);
  const content = (
    <>
      {(title || actions) && (
        <div className="fui-card__head">
          <div>
            {title && <h2 className="fui-card__title">{title}</h2>}
            {sub && <p className="fui-card__sub">{sub}</p>}
          </div>
          {actions && <div className="fui-card__actions">{actions}</div>}
        </div>
      )}
      <div className="fui-card__body">{children}</div>
    </>
  );

  if (href) return <a {...props} ref={ref as Ref<HTMLAnchorElement>} href={href} className={classes}>{content}</a>;
  return <section {...props} ref={ref} className={classes}>{content}</section>;
}

export interface ChartCardProps extends Omit<CardProps, 'actions' | 'href' | 'children'> {
  /** What stands before the switch between the two: a choice of measure, a legend. */
  controls?: ReactNode;
  chart: ReactNode;
  /** The same data as a table; without one there is nothing to switch to. */
  table?: ReactNode;
}

/** A card whose body flips between a chart and a table of the same data. */
export function ChartCard({ controls, chart, table, className, ...props }: ChartCardProps) {
  const [asTable, setAsTable] = useState(false);

  const actions = (
    <>
      {controls}
      {table && (
        <Button variant="ghost" size="sm" aria-pressed={asTable} onClick={() => setAsTable(!asTable)}>
          <Icon name={asTable ? 'chart' : 'table'} size={14} />
          <span>{asTable ? say('card.chart', 'Chart') : say('card.table', 'Table')}</span>
        </Button>
      )}
    </>
  );

  return (
    <Card {...props} className={cn('chart-card', className)} actions={actions}>
      <div>{asTable ? table : chart}</div>
    </Card>
  );
}
