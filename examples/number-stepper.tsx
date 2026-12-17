import { useState } from 'react';
import { NumberStepper } from '@/components/ui/number-stepper';

const BACKUP_GB = 1.5;

export function BackupsKept() {
  const [copies, setCopies] = useState(5);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <NumberStepper label="Backups kept" min={1} max={30} unit="copies" value={copies} onChange={setCopies} />
      <span>About {copies * BACKUP_GB} GB on disk</span>
    </div>
  );
}
