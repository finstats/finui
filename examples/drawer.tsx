import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Drawer } from '@/components/ui/drawer';

export function FilmDetails() {
  const [open, setOpen] = useState(false);
  const [kept, setKept] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Big Buck Bunny</Button>
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title="Big Buck Bunny"
        foot={<Button variant="primary" onClick={() => setKept(!kept)}>{kept ? 'On your list' : 'Add to your list'}</Button>}
      >
        <p>2008, 10 minutes. Seen by 5 people, last on Friday.</p>
      </Drawer>
    </>
  );
}
