import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export function LastBackupCard() {
  return (
    <Card
      title="Last backup"
      sub="Every night at 03:00"
      actions={<Button size="sm">Back up now</Button>}
    >
      <p>Finished last night in 12 seconds. The seven newest are kept.</p>
    </Card>
  );
}
