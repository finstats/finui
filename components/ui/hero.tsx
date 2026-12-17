import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface HeroProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  title: ReactNode;
  /** A line or two under the title. */
  lede?: ReactNode;
  /** What to do next. */
  actions?: ReactNode;
  /** The thing itself, beside the words. */
  aside?: ReactNode;
  /** What goes under the actions: a picker, an install line. */
  children?: ReactNode;
}

/** The opening of a landing page. Once per page, at the top. */
export function Hero({ title, lede, actions, aside, className, children, ...props }: HeroProps) {
  return (
    <section {...props} className={cn('fui-hero', Boolean(aside) && 'fui-hero--aside', className)}>
      <div className="fui-hero__copy">
        <h1 className="fui-hero__title">{title}</h1>
        {lede && <p className="fui-hero__lede">{lede}</p>}
        {actions && <div className="fui-hero__actions">{actions}</div>}
        {children}
      </div>
      {aside && <div className="fui-hero__aside">{aside}</div>}
    </section>
  );
}
