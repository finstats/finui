import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';
import { initials } from '../../lib/format';
import { Picture } from '../../lib/picture';

export interface PosterProps extends HTMLAttributes<HTMLSpanElement> {
  /** The picture's address; without one, or when it fails to load, the initials. */
  src?: string | null;
  name: string;
  /** xs and sm in tables, md and np in cards, lg on a title's own page, grid to fill a grid's cell. */
  size?: 'xs' | 'sm' | 'md' | 'np' | 'lg' | 'grid';
  /** A 16:9 picture. */
  still?: boolean;
}

/** A title's picture, or its initials. It is decoration: the title's name is written beside it. */
export function Poster({ src, name, size, still, className, ...props }: PosterProps) {
  return (
    <span
      aria-hidden="true"
      {...props}
      className={cn('fui-poster', size && `fui-poster--${size}`, still && 'fui-poster--still', className)}
    >
      <Picture src={src} fallback={<span className="fui-poster__fallback">{initials(name)}</span>} />
    </span>
  );
}
