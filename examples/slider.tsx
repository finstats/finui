import { useState } from 'react';
import { Slider } from '@/components/ui/slider';

const FILMS = [
  { title: 'Big Buck Bunny', year: 2008 },
  { title: 'Sintel', year: 2010 },
  { title: 'Cosmos Laundromat', year: 2015 },
  { title: 'Spring', year: 2019 },
];

export function ReleaseYears() {
  const [years, setYears] = useState<[number, number]>([2009, 2016]);
  const [from, to] = years;
  const shown = FILMS.filter((film) => film.year >= from && film.year <= to);

  return (
    <div style={{ width: 'min(100%, 360px)' }}>
      <Slider label="Release years" min={2000} max={2030} marks={[2000, 2015, 2030]} value={years} onChange={setYears} />
      <p>{shown.map((film) => film.title).join(', ') || 'Nothing from those years'}</p>
    </div>
  );
}
