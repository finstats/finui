// FinUI: stacked-bar. A whole and its parts as one bar, each part as long as its share and in its colour, and under it
// every part with its figure and its share. Small, in a table row, it is one picture said in words.

import type { FocusEvent, HTMLAttributes, PointerEvent } from 'react';
import { cn } from '../../lib/cn';
import { locale } from '../../lib/i18n';
import { tone } from './chart';
import { hideTip, showTip, TipRows } from './tooltip';

export interface StackedPart {
  label: string;
  value: number;
  /** The value as it is written: "30 plays". Without it, the number. */
  display?: string;
  /** Its colour; the series' colours in turn without one. */
  color?: string;
}

export interface StackedBarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** What the whole is, for a screen reader. */
  label: string;
  parts: readonly StackedPart[];
  /** sm: a thin bar for a table row, said in words, with no key. */
  size?: 'sm' | 'md';
}

const share = (x: number, digits: number) =>
  new Intl.NumberFormat(locale(), { style: 'percent', minimumFractionDigits: digits, maximumFractionDigits: digits }).format(x);

/** A whole and its parts as one bar. Nothing is drawn of a whole of nothing: say so instead. */
export function StackedBar({ label, parts, size = 'md', className, ...props }: StackedBarProps) {
  const total = parts.reduce((sum, part) => sum + Math.max(0, part.value || 0), 0);
  const all = parts.map((part, i) => ({
    ...part,
    color: part.color ?? tone(i),
    display: part.display ?? String(part.value),
    of: total > 0 ? Math.max(0, part.value || 0) / total : 0,
  }));
  const drawn = all.filter((part) => part.of > 0);
  const small = size === 'sm';

  return (
    <div {...props} className={cn('fui-stacked-bar', small && 'fui-stacked-bar--sm', className)}>
      <div
        className="fui-stacked-bar__bar"
        role={small ? 'img' : 'group'}
        aria-label={small ? `${label}: ${all.map((part) => `${part.label} ${share(part.of, 0)}`).join(', ')}` : label}
      >
        {drawn.map((part) => {
          const words = `${part.label}: ${part.display}, ${share(part.of, 1)}`;
          const show = (event: PointerEvent<HTMLElement> | FocusEvent<HTMLElement>) => showTip(
            event.currentTarget.getBoundingClientRect(),
            <TipRows title={part.label} rows={[{ color: part.color, value: part.display, label: share(part.of, 1) }]} />,
          );
          return small ? (
            <span key={part.label} className="fui-stacked-bar__part" style={{ flexGrow: part.of, background: part.color }} />
          ) : (
            <span
              key={part.label}
              className="fui-stacked-bar__part"
              tabIndex={0}
              style={{ flexGrow: part.of, background: part.color }}
              aria-label={words}
              onPointerEnter={show}
              onFocus={show}
              onPointerLeave={hideTip}
              onBlur={hideTip}
            />
          );
        })}
      </div>
      {!small && (
        <ul className="fui-stacked-bar__key">
          {all.map((part) => (
            <li key={part.label}>
              <span className="fui-stacked-bar__swatch" style={{ background: part.color }} />
              <span className="fui-stacked-bar__name">{part.label}</span>
              <span className="fui-stacked-bar__value">{part.display}</span>
              <span className="fui-stacked-bar__share">{share(part.of, 1)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
