import { Card } from '@/components/ui/card';
import { StackedBar } from '@/components/ui/stacked-bar';

export function HowPlaysWerePlayed() {
  return (
    <Card title="Playback methods" sub="Last 30 days">
      <StackedBar
        label="How plays were played"
        parts={[
          { label: 'Direct play', value: 214, display: '214 plays' },
          { label: 'Direct stream', value: 38, display: '38 plays' },
          { label: 'Transcode', value: 61, display: '61 plays' },
        ]}
      />
    </Card>
  );
}
