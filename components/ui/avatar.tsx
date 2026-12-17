import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';
import { initials } from '../../lib/format';
import { Picture } from '../../lib/picture';

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  /** The picture's address; without one, or when it fails to load, the initials. */
  src?: string | null;
  name: string;
  /** Its width and height, in px. */
  size?: number;
}

/** A person's picture in a circle, or their initials. It is decoration: their name is written beside it. */
export function Avatar({ src, name, size = 28, className, style, ...props }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      {...props}
      className={cn('fui-avatar', className)}
      style={{ width: size, height: size, fontSize: Math.max(10, size * 0.38), ...style }}
    >
      <Picture src={src} fallback={initials(name)} />
    </span>
  );
}
