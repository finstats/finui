import { Timeline } from '@/components/ui/timeline';

const HOUR = 60 * 60 * 1000;

export function LastNight() {
  const now = Date.now();

  return (
    <Timeline
      events={[
        { at: now - HOUR, title: 'alice finished Sintel', detail: 'Living room TV', icon: 'check' },
        { at: now - 2 * HOUR, title: 'The backup failed', detail: 'The disk is full', icon: 'alert', tone: 'critical' },
        { at: now - 26 * HOUR, title: 'bob started Big Buck Bunny', icon: 'play' },
      ]}
    />
  );
}
