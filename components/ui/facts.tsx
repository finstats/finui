import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';

/** A few things about one thing, label over value, in a grid: what a file is, where it lives, how big. */
export function Facts({ className, ...props }: HTMLAttributes<HTMLDListElement>) {
  return <dl {...props} className={cn('fui-facts', className)} />;
}

export interface FactProps {
  label: ReactNode;
  /** The whole row, for a long value: a file path squeezed into one cell breaks onto a line every few characters. */
  wide?: boolean;
  /** The value in the mono face: a number, an address. */
  mono?: boolean;
  /** The value; a dash when it is not known. */
  children?: ReactNode;
}

export function Fact({ label, wide, mono, children }: FactProps) {
  const unknown = children == null || children === false || children === '';
  return (
    <div className={cn('fui-facts__item', wide && 'fui-facts__item--wide')}>
      <dt>{label}</dt>
      <dd className={mono ? 'mono' : undefined}>{unknown ? '–' : children}</dd>
    </div>
  );
}
