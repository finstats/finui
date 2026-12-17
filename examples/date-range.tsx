import { useState } from 'react';
import { RangePicker, type DateSpan } from '@/components/ui/date-range';

const PRESETS = [
  { value: 7, label: '7d', title: 'The last 7 days' },
  { value: 30, label: '30d', title: 'The last 30 days' },
  { value: 365, label: '1y', title: 'The last year' },
  { value: 0, label: 'All', title: 'All time' },
];

export function WatchTimeRange() {
  const [range, setRange] = useState<number | DateSpan>(30);
  const [recent, setRecent] = useState<DateSpan[]>([]);

  function choose(next: number | DateSpan) {
    setRange(next);
    if (typeof next === 'object') setRecent([next, ...recent.filter((span) => span.from !== next.from || span.to !== next.to)]);
  }

  return (
    <RangePicker
      label="Time range"
      presets={PRESETS}
      customBefore={0}
      min="2024-03-01"
      recent={recent}
      value={range}
      onChange={choose}
    />
  );
}
