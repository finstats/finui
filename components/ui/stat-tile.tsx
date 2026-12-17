import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { locale, say } from '../../lib/i18n';
import { Icon } from './icon';

export interface StatTileProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'children'> {
  label: ReactNode;
  value: ReactNode;
  /** The exact value, shown when the rounded one is pointed at. */
  title?: string;
  /** This period's figure and the one before it: together they say how it moved. */
  current?: number | null;
  previous?: number | null;
  /** What it is compared with: "vs last week". */
  vsLabel?: ReactNode;
  /** A small chart beside the value. */
  spark?: ReactNode;
  /** A word under the value when there is no change to show. */
  hint?: ReactNode;
}

/** One number that matters, with its label and how it moved since the period before. */
export function StatTile({ label, value, title, current, previous, vsLabel, spark, hint, className, ...props }: StatTileProps) {
  return (
    <div {...props} className={cn('fui-stat-tile', className)}>
      <div className="fui-stat-tile__label">{label}</div>
      <div className="fui-stat-tile__row">
        <div className="fui-stat-tile__value" title={title}>{value}</div>
        {spark && <div className="fui-stat-tile__spark">{spark}</div>}
      </div>
      <div className="fui-stat-tile__foot">
        {previous != null && <Delta current={current ?? 0} previous={previous} />}
        {/* A space keeps the foot's line, so a tile with nothing to say is as tall as its neighbours. */}
        <span className="fui-stat-tile__vs">{previous != null ? vsLabel : hint || ' '}</span>
      </div>
    </div>
  );
}

type Direction = 'up' | 'down' | 'flat';
const ARROW = { up: 'trendUp', down: 'trendDown', flat: 'minus' } as const;

/** How far `current` is from `previous`, in words: "+12%", "No change", "New". */
function change(current: number, previous: number): [Direction, string] {
  if (!previous && current) return ['up', say('stat_tile.new', 'New')];

  const ratio = previous ? (current - previous) / previous : 0;
  if (Math.abs(ratio) < 0.005) return ['flat', say('stat_tile.no_change', 'No change')];

  const digits = Math.abs(ratio) < 0.1 ? 1 : 0;
  const percent = new Intl.NumberFormat(locale(), {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
    useGrouping: false,
  }).format(Math.abs(ratio) * 100);
  const delta = `${ratio > 0 ? '+' : '−'}${percent}`;
  return [ratio > 0 ? 'up' : 'down', say('stat_tile.delta', `${delta}%`, { delta })];
}

function Delta({ current, previous }: { current: number; previous: number }) {
  const [direction, words] = change(current, previous);
  return (
    <span className={`fui-stat-tile__delta fui-stat-tile__delta--${direction}`}>
      <Icon name={ARROW[direction]} size={13} />
      {words}
    </span>
  );
}

export interface StatTileButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'value'> {
  label: ReactNode;
  value: ReactNode;
  /** A line under the value. */
  hint?: ReactNode;
  /** It is the one whose list is shown. */
  pressed?: boolean;
  /** Its value is drawn faint: there is nothing behind it. */
  quiet?: boolean;
}

/** A tile that also picks what is shown below it. */
export function StatTileButton({ label, value, hint, pressed = false, quiet, className, ...props }: StatTileButtonProps) {
  return (
    <button
      type="button"
      {...props}
      aria-pressed={pressed}
      className={cn('fui-stat-tile fui-stat-tile--pressable', quiet && 'is-quiet', className)}
    >
      <span className="fui-stat-tile__label">{label}</span>
      <span className="fui-stat-tile__value">{value}</span>
      {hint && <span className="fui-stat-tile__foot"><span className="fui-stat-tile__vs">{hint}</span></span>}
    </button>
  );
}

export interface StatTilesProps extends HTMLAttributes<HTMLDivElement> {
  /** Three of them, a little wider. */
  three?: boolean;
  /** Smaller and without a ground: figures that support rather than lead. */
  quiet?: boolean;
}

/** A row of tiles that comes out even: never one left alone under the others. */
export function StatTiles({ three, quiet, className, ...props }: StatTilesProps) {
  return (
    <div
      {...props}
      className={cn(
        'fui-stat-tile__grid',
        three && 'fui-stat-tile__grid--three',
        quiet && 'fui-stat-tile__grid--quiet',
        className,
      )}
    />
  );
}
