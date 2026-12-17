import { AvatarGroup } from '@/components/ui/avatar-group';
import { Card } from '@/components/ui/card';

const WATCHERS = [{ name: 'alice' }, { name: 'bob' }, { name: 'carol' }, { name: 'dave' }, { name: 'erin' }];

export function WatchedTogether() {
  return (
    <Card title="Film night" sub="Sintel, last Friday" actions={<AvatarGroup people={WATCHERS} max={4} />}>
      <p>{WATCHERS.length} people watched to the end.</p>
    </Card>
  );
}
