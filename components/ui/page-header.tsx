import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface PageHeaderProps extends Omit<HTMLAttributes<HTMLElement>, 'title' | 'children'> {
  title: ReactNode;
  /** A line under it: what the page shows. */
  sub?: ReactNode;
  /** What belongs on its right and describes the whole page: chips, a picture. */
  right?: ReactNode;
}

/** A page's name, its one <h1>. */
export function PageHeader({ className, ...props }: PageHeaderProps) {
  return <Header {...props} heading="h1" className={cn('fui-page-header', className)} />;
}

/** The same one level down: a part of the page, under its <h1>. */
export function SectionHeader({ className, ...props }: PageHeaderProps) {
  return <Header {...props} heading="h2" className={cn('fui-page-header fui-page-header--section', className)} />;
}

function Header({ heading: Heading, title, sub, right, ...props }: PageHeaderProps & { heading: 'h1' | 'h2' }) {
  return (
    <header {...props}>
      <div>
        <Heading className="fui-page-header__title">{title}</Heading>
        {sub && <p className="fui-page-header__sub">{sub}</p>}
      </div>
      {right && <div className="fui-page-header__right">{right}</div>}
    </header>
  );
}
