import { Avatar } from '@/components/ui/avatar';
import { StatCard } from '@/components/ui/stat-card';

const PEOPLE = [
  { name: 'alice', plays: 41 },
  { name: 'bob', plays: 27 },
  { name: 'carol', plays: 12 },
];

export function MostActivePeople() {
  return (
    <StatCard
      title="Most active people"
      column="Plays"
      picture={<Avatar name={PEOPLE[0].name} size={72} />}
      rows={PEOPLE.map(({ name, plays }) => ({ name, value: plays, href: `#/people/${name}` }))}
    />
  );
}
