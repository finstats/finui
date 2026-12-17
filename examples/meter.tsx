import { Card } from '@/components/ui/card';
import { Meter } from '@/components/ui/meter';

export function DiskSpace() {
  const used = 5.2;
  const size = 8;

  return (
    <Card title="Films" sub={`${used} of ${size} TB used`}>
      <Meter block value={used / size} label="Space used by films" />
    </Card>
  );
}
