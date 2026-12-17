import { useEffect, useState } from 'react';
import { Kbd } from '@/components/ui/kbd';

export function PressToSearch() {
  const [presses, setPresses] = useState(0);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.shiftKey && event.key === 'S') setPresses((before) => before + 1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return <p><Kbd shortcut="Shift+S" /> {presses ? `pressed ${presses} times` : 'opens search'}</p>;
}
