import { useState } from 'react';
import { ErrorState } from '@/components/ui/error';

const REASON = new Error('The server did not answer within 30 seconds.');

export function LibraryCount() {
  const [error, setError] = useState<Error | null>(REASON);
  const load = () => setTimeout(() => setError(null), 1500);

  if (error) return <ErrorState error={error} onRetry={load} />;
  return <p>1,204 films and 86 shows.</p>;
}
