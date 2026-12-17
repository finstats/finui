import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import { Avatar } from './avatar';
import { fit } from './avatar-group.plan';

export interface Person {
  name: string;
  src?: string | null;
}

export interface AvatarGroupProps extends HTMLAttributes<HTMLSpanElement> {
  people: Person[];
  /** How many places there are; the last says +N when there are more people. */
  max?: number;
  /** The width and height of a face, in px. */
  size?: number;
}

/** Several people as a row of overlapping faces, named in words for those who cannot see them. */
export function AvatarGroup({ people, max = 4, size = 28, className, ...props }: AvatarGroupProps) {
  const { shown, more } = fit(people, max);

  return (
    <span
      role="img"
      aria-label={inWords(people.map((person) => person.name))}
      title={people.map((person) => person.name).join(', ')}
      {...props}
      className={cn('fui-avatar-group', className)}
    >
      {shown.map((person, i) => <Avatar key={i} src={person.src} name={person.name} size={size} />)}
      {more > 0 && (
        <span
          className="fui-avatar-group__more"
          aria-hidden="true"
          style={{ width: size, height: size, fontSize: Math.max(10, size * 0.36) }}
        >
          {`+${more}`}
        </span>
      )}
    </span>
  );
}

/** "alice, bob and 5 more"; three or fewer are all named. */
function inWords(names: string[]): string {
  if (names.length <= 3) return names.join(', ');
  const first = names.slice(0, 2).join(', ');
  const count = names.length - 2;
  return say('avatar_group.and_more', `${first} and ${count} more`, { names: first, count });
}
