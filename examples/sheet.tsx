import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet } from '@/components/ui/sheet';

const SEASONS = Array.from({ length: 12 }, (_, i) => `Season ${i + 1}`);

export function SeasonChooser() {
  const [open, setOpen] = useState(false);
  const [season, setSeason] = useState('Season 8');
  const chosen = useRef<HTMLDivElement>(null);

  const choose = (name: string) => {
    setSeason(name);
    setOpen(false);
  };

  return (
    <>
      <Button onClick={() => setOpen(true)}>{season}</Button>
      <Sheet open={open} onClose={() => setOpen(false)} title="Seasons" start={chosen}>
        {SEASONS.map((name) => (
          <div key={name} ref={name === season ? chosen : undefined}>
            <Button block variant={name === season ? 'primary' : 'ghost'} onClick={() => choose(name)}>{name}</Button>
          </div>
        ))}
      </Sheet>
    </>
  );
}
