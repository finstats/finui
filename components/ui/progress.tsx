import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import { remaining, timeLeft } from './progress.plan';

/** A share as whole percent; null stays null, for "nobody knows". */
const percentOf = (value: number | null) => (value == null ? null : Math.round(Math.min(1, Math.max(0, value)) * 100));

/** The value for a screen reader, left out while there is none, as the role asks. */
const rangeOf = (percent: number | null) =>
  percent == null ? null : { 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': percent };

export interface ProgressBarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  label: string;
  /** From 0 to 1; null says it is working, with no share known. */
  value?: number | null;
  /** Seconds so far: from them comes the time left. */
  elapsed?: number | null;
  /** What is counted: "8 of 12 files". */
  detail?: ReactNode;
  /** What colour the bar has: how it is going. */
  tone?: 'accent' | 'good' | 'critical';
}

/** How far along something happening now is: a bar, the share in words, and the time left once there is a rate. */
export function ProgressBar({ label, value = null, elapsed, detail, tone = 'accent', className, ...props }: ProgressBarProps) {
  const percent = percentOf(value);
  const known = percent != null;
  const share = known ? say('progress.percent', `${percent}%`, { pct: percent }) : say('progress.working', 'Working…');
  const left = value != null && elapsed != null ? timeLeft(remaining({ fraction: value, elapsed })) : null;

  return (
    <div {...props} className={cn('fui-progress', !known && 'is-working', `fui-progress--${tone}`, className)}>
      <div className="fui-progress__head">
        <span className="fui-progress__label">{label}</span>
        <span className="fui-progress__share">{share}</span>
      </div>
      <div
        className="fui-progress__track"
        role="progressbar"
        aria-label={label}
        {...rangeOf(percent)}
        aria-valuetext={known ? [share, left].filter(Boolean).join(', ') : say('progress.working_valuetext', 'working')}
      >
        <span className="fui-progress__fill" style={known ? { width: `${percent}%` } : undefined} />
      </div>
      {(detail || left) && (
        <div className="fui-progress__foot">
          <span>{detail}</span>
          {left && <span>{left}</span>}
        </div>
      )}
    </div>
  );
}

const RADIUS = 16;
const AROUND = 2 * Math.PI * RADIUS;
/** With no share known, an arc of this much turns. */
const WORKING_SHARE = 0.3;

export interface ProgressRingProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  label: string;
  /** From 0 to 1; null says it is working, with no share known. */
  value?: number | null;
  /** Its width and height, in px. */
  size?: number;
}

/** The same share as a ring, for a small place: a card's corner, a button. */
export function ProgressRing({ label, value = null, size = 40, className, ...props }: ProgressRingProps) {
  const percent = percentOf(value);
  const drawn = value == null ? WORKING_SHARE : Math.min(1, Math.max(0, value));

  return (
    <span
      role="progressbar"
      aria-label={label}
      {...rangeOf(percent)}
      {...props}
      className={cn('fui-progress__ring', percent == null && 'is-working', className)}
    >
      <svg className="fui-progress__ring-svg" viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
        <circle className="fui-progress__ring-track" cx="20" cy="20" r={RADIUS} />
        <circle
          className="fui-progress__arc"
          cx="20"
          cy="20"
          r={RADIUS}
          strokeDasharray={AROUND.toFixed(2)}
          strokeDashoffset={(AROUND * (1 - drawn)).toFixed(2)}
        />
      </svg>
      {percent != null && <span className="fui-progress__ring-text">{percent}</span>}
    </span>
  );
}
