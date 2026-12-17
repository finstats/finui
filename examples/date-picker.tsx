import { useState } from 'react';
import { DatePicker } from '@/components/ui/date-picker';

export function FirstBackup() {
  const [day, setDay] = useState<string | null>(null);

  return (
    <div>
      <DatePicker label="First backup" min="2026-10-01" max="2027-12-31" value={day} onChange={setDay} />
      <p>{day ? `The first backup is made on ${day}, at 03:00.` : 'Backups are off until you choose a day.'}</p>
    </div>
  );
}
