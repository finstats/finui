import { Badge, Status } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';

export function ServerCard() {
  return (
    <Card title={<>Home server <Badge live>2 streams</Badge></>} actions={<Status tone="good">Connected</Status>}>
      <p>alice is watching Sintel, bob Big Buck Bunny.</p>
    </Card>
  );
}
