import { useState } from 'react';
import { Pagination } from '@/components/ui/pagination';
import type { Meta } from './meta';

function Demo({ start, total }: { start: number; total: number }) {
  const [page, setPage] = useState(start);
  return <div><Pagination page={page} perPage={50} total={total} onPage={setPage} /></div>;
}

export const meta: Meta = {
  name: 'pagination',
  purpose: 'Says which part of a long list is shown, and moves to the part before or after.',
  use: 'Under a list the server pages (an activity log, an audit log). The list itself is sorted and filtered on the server.',
  avoid: 'A list that fits on one page. Infinite scrolling where somebody needs to come back to a place (a page number is a place).',
  variants: ['first page', 'middle', 'last page'],
  states: ['an edge button is aria-disabled: shown, not pressable'],
  a11y: 'A <nav aria-label="Pagination">; the buttons are named Previous page and Next page.',
  props: {
    Pagination: {
      page: 'The page shown, from 1',
      perPage: 'How many on a page',
      total: 'How many on all of them',
      onPage: '(page) => …: only ever asked for a page that exists',
    },
  },
  playground: {
    controls: [
      { key: 'page', label: 'Page', choices: [[2, 'In the middle'], [1, 'The first'], [66, 'The last']] },
      { key: 'few', label: 'Only a few' },
    ],
    render: ({ page, few }) => {
      const total = few ? 120 : 3300;
      const start = Math.min(page, Math.ceil(total / 50));
      return <Demo key={`${start} of ${total}`} start={start} total={total} />;
    },
  },
};
