import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';

export interface TopBarLink {
  key: string;
  href: string;
  label: ReactNode;
  /** What it says in words, when its label is an icon. */
  name?: string;
}

export interface TopBarProps {
  /** The site's name, after its mark (a picture) if it has one, leading home. */
  brand?: { name: ReactNode; mark?: ReactNode; href?: string };
  links?: TopBarLink[];
  /** The key of the section that is open. */
  current?: string | null;
  /** A control just before the links, such as a search. */
  lead?: ReactNode;
  /** What belongs to every page: a theme switch, an account. */
  actions?: ReactNode;
  /** An app's own bar: opaque, its links on the right and the open one lifted. */
  variant?: 'solid';
  /** The links' name for a screen reader. */
  label?: string;
  className?: string;
}

/**
 * A site's bar across the top of every page: its name, its sections, and on the right what belongs to every page. It
 * stays as the page scrolls. On a phone its links scroll sideways rather than wrap.
 */
export function TopBar({
  brand,
  links = [],
  current,
  lead,
  actions,
  variant,
  label = say('top_bar.label', 'Sections'),
  className,
}: TopBarProps) {
  return (
    <header className={cn('fui-top-bar', variant === 'solid' && 'fui-top-bar--solid', className)}>
      {brand && <a className="fui-top-bar__brand" href={brand.href || '/'}>{brand.mark}{brand.name}</a>}
      {lead && <div className="fui-top-bar__lead">{lead}</div>}
      <nav className="fui-top-bar__nav" aria-label={label}>
        {links.map((link) => (
          <a
            key={link.key}
            className={cn('fui-top-bar__link', link.key === current && 'is-active')}
            href={link.href}
            aria-label={link.name}
            title={link.name}
            data-key={link.key}
            aria-current={link.key === current ? 'page' : undefined}
          >
            {link.label}
          </a>
        ))}
      </nav>
      {actions && <div className="fui-top-bar__actions">{actions}</div>}
    </header>
  );
}
