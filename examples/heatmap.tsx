import { Heatmap } from '@/components/ui/heatmap';

const PLAYS = [
  [0, 1, 2, 6],
  [0, 0, 3, 5],
  [1, 2, 5, 9],
  [2, 4, 6, 8],
];

// Its tooltip is the app's: draw <Tooltip /> (components/ui/tooltip) once, for every chart in it.
export function WhenPeopleWatch() {
  return (
    <Heatmap
      title="When people watch"
      sub="Plays from each hour on"
      rows={['Thu', 'Fri', 'Sat', 'Sun']}
      cols={['00', '06', '12', '18']}
      values={PLAYS}
      format={(plays) => `${plays} plays`}
    />
  );
}
