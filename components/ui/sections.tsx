import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import type { IconName } from '../../lib/icons';
import { Icon } from './icon';

/** How long a row stays marked, as setting-row.css has it. */
const HIT_MS = 2400;

export interface Section {
  /** The end of its address. */
  key: string;
  label: ReactNode;
  icon: IconName;
  /** The title it stands under, with the others that have it. */
  group?: string | null;
}

export interface SectionNavProps {
  /** The address of the page they are in: a section's is `${base}/${key}`. */
  base: string;
  sections: Section[];
  /** The key of the one that is open. */
  current?: string | null;
  /** The list's name for a screen reader. */
  label?: string;
  className?: string;
}

/** The sections in their groups, in the order the groups first appear. */
function inGroups(sections: Section[]) {
  const groups = new Map<string, Section[]>();
  for (const section of sections) {
    const name = section.group ?? '';
    groups.set(name, [...(groups.get(name) ?? []), section]);
  }
  return [...groups];
}

/** The list of a page's sections, the open one marked: it stays in sight beside them, or is a row of chips on a phone. */
export function SectionNav({ base, sections, current, label = say('sections.label', 'Sections'), className }: SectionNavProps) {
  return (
    <nav className={cn('fui-sections__nav', className)} aria-label={label}>
      {inGroups(sections).map(([name, group]) => (
        <div key={name} className="fui-sections__group">
          {name && <p className="fui-sections__group-title">{name}</p>}
          {group.map((section) => (
            <a
              key={section.key}
              className={cn('fui-sections__link', section.key === current && 'is-active')}
              href={`${base}/${section.key}`}
              aria-current={section.key === current ? 'page' : undefined}
            >
              <Icon name={section.icon} size={15} />
              <span>{section.label}</span>
            </a>
          ))}
        </div>
      ))}
    </nav>
  );
}

export interface SectionLayoutProps {
  /** The list: a <SectionNav>. */
  nav: ReactNode;
  /** The open section. Which one that is, the app decides: it knows the address. */
  children?: ReactNode;
  className?: string;
}

/** A page that shows one of its sections at a time, the list of them beside it. */
export function SectionLayout({ nav, children, className }: SectionLayoutProps) {
  return <div className={cn('fui-sections', className)}>{nav}{children}</div>;
}

/**
 * Scroll a row (or a card) into view and mark it for a moment, so the eye lands where a link pointed. `focus` gives its
 * first control the focus too. Answers whether there is one with that id.
 */
export function reveal(id: string, focus = false): boolean {
  const row = document.getElementById(id);
  if (!row) return false;
  row.scrollIntoView({ block: 'center' });
  row.classList.add('is-hit');
  setTimeout(() => row.classList.remove('is-hit'), HIT_MS);
  if (focus) row.querySelector<HTMLElement>('input, textarea, select, button, a[href]')?.focus({ preventScroll: true });
  return true;
}
