import { DonutChart } from '@/components/ui/donut-chart';

// Its tooltip is the app's: draw <Tooltip /> (components/ui/tooltip) once, for every chart in it.
export function StorageByKind() {
  return (
    <DonutChart
      title="Storage"
      sub="What each kind takes"
      parts={[
        { name: 'Shows', value: 7.6 },
        { name: 'Films', value: 6.1 },
        { name: 'Music', value: 0.3 },
      ]}
      format={(terabytes) => `${terabytes} TB`}
      total={{ value: '14 TB', label: 'of 20 TB' }}
    />
  );
}
