import { BarChart } from '@/components/ui/bar-chart';

// Its tooltip is the app's: draw <Tooltip /> (components/ui/tooltip) once, for every chart in it.
export function WatchTimeByDay() {
  return (
    <BarChart
      title="Watch time"
      sub="Each day this week"
      categories={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']}
      series={[
        { name: 'Films', values: [2, 0, 1.5, 0, 2.5, 4, 3] },
        { name: 'Episodes', values: [1, 2, 1, 3, 1.5, 2, 2.5] },
      ]}
      format={(hours) => `${hours}h`}
    />
  );
}
