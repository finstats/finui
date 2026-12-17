import { useState } from 'react';
import { Pagination } from '@/components/ui/pagination';

const TITLES = Array.from({ length: 23 }, (_, i) => `Episode ${i + 1}`);
const PER_PAGE = 5;

export function EpisodePages() {
  const [page, setPage] = useState(1);
  const shown = TITLES.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <div>
      <ul>{shown.map((title) => <li key={title}>{title}</li>)}</ul>
      <Pagination page={page} perPage={PER_PAGE} total={TITLES.length} onPage={setPage} />
    </div>
  );
}
