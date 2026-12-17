import { Sparkline } from '@/components/ui/sparkline';

const PLAYS = [12, 18, 15, 22, 19, 25, 21, 28, 24, 31, 27, 34];

export function PlaysThisWeek() {
  return (
    <p>
      <strong>{PLAYS[PLAYS.length - 1]}</strong> plays this week{' '}
      <Sparkline values={PLAYS} label={`Plays each week, from ${PLAYS[0]} to ${PLAYS[PLAYS.length - 1]}`} />
    </p>
  );
}
