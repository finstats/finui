import { useState } from 'react';
import { Calendar } from '@/components/ui/calendar';

const PREMIERES = { '2026-10-09': 'Sintel, season 2', '2026-10-14': 'Tears of Steel' };

export function ReportPeriod() {
  const [period, setPeriod] = useState<{ from: string | null; to: string | null }>({ from: null, to: null });

  return (
    <div>
      <Calendar mode="range" month="2026-10-01" marks={PREMIERES} value={period} onChange={setPeriod} />
      <p>{period.to ? `A report from ${period.from} to ${period.to}` : 'Pick the first day, then the last.'}</p>
    </div>
  );
}
