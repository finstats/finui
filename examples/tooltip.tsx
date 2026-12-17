import type { SyntheticEvent } from 'react';
import { hideTip, showTip, TipRows, Tooltip } from '@/components/ui/tooltip';

const DAYS = [
  { day: 'Friday', films: '2h 10m', episodes: '48m' },
  { day: 'Saturday', films: '4h 02m', episodes: '1h 30m' },
];

export function WeekendHours() {
  const show = (event: SyntheticEvent, { day, films, episodes }: (typeof DAYS)[number]) => {
    const rows = [
      { color: 'var(--series-1)', value: films, label: 'Films' },
      { color: 'var(--series-2)', value: episodes, label: 'Episodes' },
    ];
    showTip(event.currentTarget.getBoundingClientRect(), <TipRows title={day} rows={rows} />);
  };

  return (
    <>
      {DAYS.map((day) => (
        <button
          key={day.day}
          type="button"
          onPointerEnter={(event) => show(event, day)}
          onPointerLeave={hideTip}
          onFocus={(event) => show(event, day)}
          onBlur={hideTip}
        >
          {day.day}
        </button>
      ))}
      {/* Once in an app, wherever its frame is. */}
      <Tooltip />
    </>
  );
}
