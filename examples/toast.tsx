import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { toast, Toaster } from '@/components/ui/toast';

export function RemoveWithUndo() {
  const [listed, setListed] = useState(true);

  const remove = () => {
    setListed(false);
    toast({ text: 'Sintel is off your list.', tone: 'good', action: 'Undo', onAction: () => setListed(true) });
  };

  return (
    <>
      <Button disabled={!listed} onClick={remove}>{listed ? 'Remove Sintel' : 'Removed'}</Button>
      {/* Once in an app, wherever its frame is. */}
      <Toaster />
    </>
  );
}
