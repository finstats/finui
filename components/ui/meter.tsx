import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

export interface MeterProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** How far along, from 0 to 1. */
  value?: number;
  /** Under a running job. */
  wide?: boolean;
  /** The whole width: a disk. */
  block?: boolean;
  /** Nobody knows yet how far it is. */
  indeterminate?: boolean;
  /** Its name for a screen reader. Without one the bar is decoration beside the number it illustrates. */
  label?: string;
  /** Nearly full, or full: the bar in the status colour, its track washed in the same hue. */
  tone?: 'warning' | 'critical';
  /** Held where it is: the bar goes quiet. */
  paused?: boolean;
  /** Nudged once a second, as a play is: it glides over that second rather than jumping. */
  live?: boolean;
}

/** How far along something is, or how full, as a thin bar. */
export function Meter({ value = 0, wide, block, indeterminate, label, tone, paused, live, className, ...props }: MeterProps) {
  const percent = Math.max(0, Math.min(1, Number(value) || 0)) * 100;
  const range = label && !indeterminate && {
    'aria-valuemin': 0,
    'aria-valuemax': 100,
    'aria-valuenow': Math.round(percent),
  };

  return (
    <span
      role={label ? 'progressbar' : undefined}
      aria-label={label}
      {...range}
      {...props}
      className={cn(
        'fui-meter',
        wide && 'fui-meter--wide',
        block && 'fui-meter--block',
        tone && `fui-meter--${tone}`,
        live && 'fui-meter--live',
        indeterminate && 'is-indeterminate',
        paused && 'is-paused',
        className,
      )}
    >
      <span className="fui-meter__fill" style={{ width: `${indeterminate ? 30 : percent}%` }} />
    </span>
  );
}
