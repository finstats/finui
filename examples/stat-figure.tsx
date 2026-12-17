import { durationMeasure, StatFigure, StatFigures } from '@/components/ui/stat-figure';

export function WatchedSoFar() {
  return (
    <StatFigures>
      <StatFigure label="Today" measures={[[['3', 'plays']], durationMeasure(5_400)]} />
      <StatFigure label="Last 7 days" measures={[[['21', 'plays']], durationMeasure(33_240)]} />
    </StatFigures>
  );
}
