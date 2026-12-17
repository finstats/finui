import { useRef, useState } from 'react';
import { ContextMenu } from '@/components/ui/context-menu';

const FILMS = ['Big Buck Bunny', 'Sintel', 'Tears of Steel'];

export function FilmList() {
  const list = useRef<HTMLUListElement>(null);
  const [seen, setSeen] = useState<string[]>([]);

  return (
    <>
      <ul ref={list}>
        {FILMS.map((film) => <li key={film} data-film={film} tabIndex={0}>{film}{seen.includes(film) && ' (seen)'}</li>)}
      </ul>
      <ContextMenu
        within={list}
        resolve={(target) => {
          const row = target.closest<HTMLElement>('[data-film]');
          const film = row?.dataset.film;
          if (!film) return null;
          return {
            from: row,
            label: `Actions for ${film}`,
            items: [
              { label: 'Mark as seen', icon: 'check', disabled: seen.includes(film), onSelect: () => setSeen([...seen, film]) },
              { label: 'Copy the name', icon: 'copy', onSelect: () => navigator.clipboard.writeText(film) },
            ],
          };
        }}
      />
    </>
  );
}
