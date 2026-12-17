import { useState } from 'react';
import { Segmented } from '@/components/ui/segmented';

const MEASURES = [
  { value: 'time', label: 'Watch time' },
  { value: 'plays', label: 'Plays' },
];
const TOTALS: Record<string, string> = { time: '41 hours this week', plays: '63 plays this week' };

export function WeekInNumbers() {
  const [measure, setMeasure] = useState('time');

  return (
    <div>
      <Segmented label="Measure" options={MEASURES} value={measure} onChange={setMeasure} />
      <p>{TOTALS[measure]}</p>
    </div>
  );
}
