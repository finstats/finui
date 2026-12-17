// FinUI: pagination. Where a long list stands ("51–100 of 3,300", page 2 of 66) and the way to the page before and after.

import { num } from '../../lib/format';
import { say } from '../../lib/i18n';
import { Button } from './button';
import { Icon } from './icon';

export interface PaginationProps {
  /** The page shown, from 1. */
  page: number;
  perPage: number;
  /** How many there are on all the pages. */
  total: number;
  /** Only ever asked for a page that exists. */
  onPage: (page: number) => void;
}

/** Which part of a long list is shown, and the pages around it. */
export function Pagination({ page, perPage, total, onPage }: PaginationProps) {
  const pages = Math.max(1, Math.ceil(total / perPage));
  const from = num(total ? (page - 1) * perPage + 1 : 0);
  const to = num(Math.min(total, page * perPage));

  return (
    <nav className="fui-pagination" aria-label={say('pagination.label', 'Pagination')}>
      <span className="fui-pagination__info mono">
        {say('pagination.range', `${from}–${to} of ${num(total)}`, { from, to, total: num(total) })}
      </span>
      <div className="fui-pagination__buttons">
        <Step label={say('pagination.previous', 'Previous page')} icon="chevronLeft" atEdge={page <= 1} onPress={() => onPage(page - 1)} />
        <span className="fui-pagination__page mono">{`${page} / ${pages}`}</span>
        <Step label={say('pagination.next', 'Next page')} icon="chevronRight" atEdge={page >= pages} onPress={() => onPage(page + 1)} />
      </div>
    </nav>
  );
}

interface StepProps {
  label: string;
  icon: 'chevronLeft' | 'chevronRight';
  atEdge: boolean;
  onPress: () => void;
}

/** At the edge it stays focusable and says it leads nowhere, so a keyboard is not thrown off it by the last page. */
function Step({ label, icon, atEdge, onPress }: StepProps) {
  return (
    <Button variant="ghost" size="sm" aria-label={label} aria-disabled={atEdge || undefined} onClick={atEdge ? undefined : onPress}>
      <Icon name={icon} size={14} />
    </Button>
  );
}
