import { StatTile, StatTiles } from '@/components/ui/stat-tile';

export function ThisWeek() {
  return (
    <StatTiles three>
      <StatTile label="Watch time" value="42h" current={42} previous={36} vsLabel="vs last week" />
      <StatTile label="Plays" value="128" current={128} previous={140} vsLabel="vs last week" />
      <StatTile label="People" value="5" hint="alice most of all" />
    </StatTiles>
  );
}
