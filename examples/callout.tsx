import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Callout } from '@/components/ui/callout';

export function ImportFinished() {
  const [open, setOpen] = useState(true);
  if (!open) return null;

  return (
    <Callout
      tone="good"
      title="The import finished"
      action={<Button size="sm" href="#/history">See them</Button>}
      onDismiss={() => setOpen(false)}
    >
      1,284 plays were added, none of them twice.
    </Callout>
  );
}
