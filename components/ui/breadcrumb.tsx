import { useState, type ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import { collapse } from './breadcrumb.plan';
import { Icon } from './icon';

export interface BreadcrumbItem {
  label: ReactNode;
  href?: string;
}

export interface BreadcrumbProps {
  /** The places above the page, and last the page itself, which is not a link. */
  items: BreadcrumbItem[];
  /** How many a long trail keeps: its first place and its last ones. The rest wait behind an ellipsis. */
  max?: number;
  className?: string;
}

/** Where a page sits: the places above it as links, and the page itself. */
export function Breadcrumb({ items, max = 4, className }: BreadcrumbProps) {
  const [whole, setWhole] = useState(false);
  const trail = whole ? items : collapse(items, max);

  return (
    <nav className={cn('fui-breadcrumb', className)} aria-label={say('breadcrumb.label', 'Breadcrumb')}>
      <ol className="fui-breadcrumb__list">
        {trail.map((item, i) => {
          const last = i === trail.length - 1;
          return (
            <li key={i} className="fui-breadcrumb__item">
              {item ? <Place {...item} last={last} /> : <More onClick={() => setWhole(true)} />}
              {!last && <Icon name="chevronRight" size={12} className="fui-breadcrumb__sep" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function Place({ label, href, last }: BreadcrumbItem & { last: boolean }) {
  if (href && !last) return <a className="fui-breadcrumb__link" href={href}>{label}</a>;
  return <span className="fui-breadcrumb__here" aria-current={last ? 'page' : undefined}>{label}</span>;
}

function More({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="fui-breadcrumb__more" aria-label={say('breadcrumb.show_all', 'Show every place')} onClick={onClick}>
      …
    </button>
  );
}
