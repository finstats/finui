import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { SkeletonCard } from '@/components/ui/skeleton';

export function NotesCard() {
  const [loading, setLoading] = useState(true);
  if (loading) {
    return (
      <>
        <SkeletonCard height={64} />
        <Button variant="ghost" onClick={() => setLoading(false)}>Let it arrive</Button>
      </>
    );
  }

  return <Card title="Notes"><p>Friday: Sintel, then Tears of Steel.</p></Card>;
}
