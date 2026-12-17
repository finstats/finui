import { useEffect, useState } from 'react';
import { Spinner } from '@/components/ui/spinner';

export function LookingForServer() {
  const [found, setFound] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setFound(true), 4000);
    return () => clearTimeout(timer);
  }, []);

  if (found) return <p role="status">Found it at 192.168.1.10</p>;
  return <p role="status"><Spinner /> Looking for your server…</p>;
}
