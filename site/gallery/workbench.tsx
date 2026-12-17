import { useMemo, useState, type KeyboardEvent, type ReactNode } from 'react';
import { COMPONENTS } from 'finui:components';
import { PageHeader } from '@/components/ui/page-header';
import { SectionNav } from '@/components/ui/sections';
import { cn } from '@/lib/cn';
import { BLOCKS } from '@/blocks';
import { nameOf } from './names';

const CATEGORY = { primitive: 'Primitives', pattern: 'Patterns', chart: 'Charts' };

/** What stands beside a workbench: every page of its kind. */
export const LISTS = {
  components: {
    label: 'Components',
    pages: COMPONENTS.map((c) => ({ key: c.name, label: nameOf(c.name), icon: 'layers' as const, group: CATEGORY[c.category] })),
  },
  blocks: {
    label: 'Blocks',
    pages: BLOCKS.map((b) => ({ key: `block-${b.key}`, label: b.name, icon: b.icon, group: 'Blocks' })),
  },
};

// A list longer than this has a field that narrows it.
const SHORT = 12;

/** The list of a kind, and when it is long a field that narrows it: what is typed is looked for in each name, Enter
 *  opens the first that is left, Esc gives the whole list back. */
function SideList({ list: { label, pages }, current }: { list: (typeof LISTS)[keyof typeof LISTS]; current: string }) {
  const [typed, setTyped] = useState('');
  const left = useMemo(() => {
    const words = typed.trim().toLowerCase();
    return pages.filter((p) => p.label.toLowerCase().includes(words) || p.key.includes(words));
  }, [pages, typed]);

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter' && left[0]) {
      event.preventDefault();
      location.hash = `/${left[0].key}`;
    }
    if (event.key === 'Escape' && typed) {
      event.preventDefault();
      event.stopPropagation();
      setTyped('');
    }
  }

  return (
    <aside className={cn('wb-side', pages.length >= SHORT && 'is-long')}>
      {pages.length >= SHORT && (
        <div className="wb-find">
          <input
            className="fui-field__input"
            type="search"
            placeholder="Find…"
            aria-label={`Find in ${label.toLowerCase()}`}
            autoComplete="off"
            spellCheck="false"
            value={typed}
            onChange={(e) => setTyped(e.currentTarget.value)}
            onKeyDown={onKeyDown}
          />
        </div>
      )}
      <SectionNav base="#" sections={left} current={current} label={label} />
    </aside>
  );
}

interface WorkbenchProps {
  list: keyof typeof LISTS;
  /** The page that is open: a key of the list. */
  current: string;
  title: ReactNode;
  purpose: string;
  /** Beside the title: where the example is drawn, what can be copied. */
  tools: ReactNode;
  children: ReactNode;
}

/** A workbench: the list of its kind, then the example as large as the screen allows with its switches beside it. */
export function Workbench({ list, current, title, purpose, tools, children }: WorkbenchProps) {
  return (
    <div className="wb">
      <SideList list={LISTS[list]} current={current} />
      <div className="wb-main">
        <PageHeader title={title} sub={purpose} right={<div className="wb-tools">{tools}</div>} />
        {children}
      </div>
    </div>
  );
}
