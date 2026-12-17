import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** What is true: "No plays in this range". */
  title: ReactNode;
  /** The way out, when there is one: a button, or several in `fui-empty__buttons`. */
  action?: ReactNode;
  /** Why there is nothing, or when there will be something. */
  children?: ReactNode;
}

/** What a view says when it has nothing to show, in place of a blank space somebody has to interpret. */
export function EmptyState({ title, action, className, children, ...props }: EmptyStateProps) {
  return (
    <div {...props} className={cn('fui-empty', className)}>
      <p className="fui-empty__title">{title}</p>
      {children && <p className="fui-empty__text">{children}</p>}
      {action}
    </div>
  );
}

export interface EmptyChartProps extends HTMLAttributes<HTMLDivElement> {
  /** The height of a small chart. */
  small?: boolean;
}

/** A line in the place of a chart that has no data. */
export function EmptyChart({ small, className, ...props }: EmptyChartProps) {
  return <div {...props} className={cn('fui-empty--chart', small && 'fui-empty--chart-sm', className)} />;
}
