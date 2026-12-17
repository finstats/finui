import { LineChart } from '@/components/ui/line-chart';

// Its tooltip is the app's: draw <Tooltip /> (components/ui/tooltip) once, for every chart in it.
export function StreamsThisWeek() {
  return (
    <LineChart
      title="Streams at once"
      sub="The busiest moment of each day"
      labels={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']}
      series={[{ name: 'Streams', values: [2, 3, 2, 4, 6, 7, 5] }]}
      limit={{ value: 5, label: 'What the server can take' }}
    />
  );
}
