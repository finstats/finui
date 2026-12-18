import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';
import type { IconName } from '../../lib/icons';
import { Icon } from './icon';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  dot?: boolean;
  /** Happening now: its dot breathes. */
  live?: boolean;
  paused?: boolean;
  /** A count beside a heading. */
  count?: boolean;
  /** The dot in a colour of one's own, such as a series' (`var(--series-2)`): the badge is then the key of a chart. */
  dotColor?: string;
}

/** A small label beside something: a state, or a count. It says; it is never pressed. */
export function Badge({ dot, live, paused, count, dotColor, className, children, ...props }: BadgeProps) {
  return (
    <span
      {...props}
      className={cn(
        count ? 'fui-badge--count' : 'fui-badge',
        live && 'fui-badge--live',
        paused && 'fui-badge--paused',
        className,
      )}
    >
      {(dot || live || paused) && <span className="fui-badge__dot" style={dotColor ? { background: dotColor } : undefined} />}
      {children}
    </span>
  );
}

const TONE_ICON = { good: 'check', warning: 'alert', critical: 'alert', info: 'info' } as const;

export interface StatusProps extends HTMLAttributes<HTMLSpanElement> {
  /** How it went: it picks the colour and the icon. */
  tone?: keyof typeof TONE_ICON;
  /** Another icon than the tone's own. */
  icon?: IconName;
  /** A sentence rather than a label: it wraps. */
  line?: boolean;
  outlined?: boolean;
}

/** How something went: an icon and a few words, coloured by tone. */
export function Status({ tone = 'info', icon, line, outlined, className, children, ...props }: StatusProps) {
  return (
    <span
      {...props}
      className={cn(
        'fui-badge--status',
        `fui-badge--${tone}`,
        line && 'fui-badge--line',
        outlined && 'fui-badge--outlined',
        className,
      )}
    >
      <Icon name={icon ?? TONE_ICON[tone]} size={13} />
      {children}
    </span>
  );
}
