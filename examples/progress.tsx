import { useEffect, useState } from 'react';
import { ProgressBar } from '@/components/ui/progress';

const FILES = 12;

export function CopyingFiles() {
  const [seconds, setSeconds] = useState(0);
  const copied = Math.min(FILES, seconds);

  useEffect(() => {
    if (copied === FILES) return;
    const timer = setTimeout(() => setSeconds(seconds + 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds, copied]);

  return (
    <ProgressBar
      label="Copying the backup"
      value={copied / FILES}
      elapsed={seconds}
      detail={`${copied} of ${FILES} files`}
      tone={copied === FILES ? 'good' : 'accent'}
    />
  );
}
