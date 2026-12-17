import { useRef } from 'react';
import { ToTop } from '@/components/ui/to-top';

const STATUS_BAR = { bottom: 26 };

export function LongPage() {
  const page = useRef<HTMLElement>(null);

  return (
    <>
      <main ref={page} tabIndex={-1}>
        {Array.from({ length: 60 }, (_, i) => <p key={i}>Episode {i + 1}</p>)}
      </main>
      <ToTop kept={[STATUS_BAR]} onTop={() => page.current?.focus({ preventScroll: true })} />
    </>
  );
}
