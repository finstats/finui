import { Avatar } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import { RankList } from '@/components/ui/rank-list';

const PEOPLE = [
  { name: 'alice', hours: 20, plays: 40 },
  { name: 'bob', hours: 14, plays: 29 },
  { name: 'carol', hours: 8, plays: 18 },
];

export function WhoWatchedMost() {
  return (
    <Card title="Who watched" sub="By watch time">
      <RankList
        rows={PEOPLE.map(({ name, hours, plays }) => ({
          name,
          href: `#/people/${name}`,
          thumb: <Avatar name={name} size={36} />,
          value: `${hours}h`,
          note: `${plays} plays`,
        }))}
      />
    </Card>
  );
}
