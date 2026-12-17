import { useState } from 'react';
import { Button } from '@/components/ui/button';

export function SaveChangesButton() {
  const [saved, setSaved] = useState(false);

  return (
    <Button variant="primary" size="lg" onClick={() => setSaved(true)}>
      {saved ? 'Saved' : 'Save changes'}
    </Button>
  );
}
