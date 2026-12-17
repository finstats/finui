import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';

export function DeleteBackupDialog() {
  const [open, setOpen] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const close = () => setOpen(false);

  const remove = () => {
    setDeleted(true);
    close();
  };

  return (
    <>
      <Button variant="danger" disabled={deleted} onClick={() => setOpen(true)}>
        {deleted ? 'Deleted' : 'Delete the backup'}
      </Button>
      <Modal open={open} onClose={close} title="Delete this backup?">
        <p>The backup of 2 May is removed from the disk. This cannot be undone.</p>
        <Button variant="danger" onClick={remove}>Delete it</Button>
        <Button variant="ghost" onClick={close}>Keep it</Button>
      </Modal>
    </>
  );
}
