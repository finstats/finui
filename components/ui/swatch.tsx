import { cn } from '../../lib/cn';
import type { IconName } from '../../lib/icons';
import { Icon } from './icon';

export interface SwatchProps {
  /** Any CSS colours. */
  colours: string[];
  /** Overlapping, a day and a night half, dots or bars. */
  shape?: 'stack' | 'halves' | 'dots' | 'bars';
  /** Its name, for a swatch that stands alone. Beside a name it would only repeat it, so it is hidden. */
  label?: string;
  className?: string;
}

/** A look's colours, small, beside its name. */
export function Swatch({ colours, shape = 'stack', label, className }: SwatchProps) {
  return (
    <span
      className={cn('fui-swatch', `fui-swatch--${shape}`, className)}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {colours.map((colour, i) => <span key={i} style={{ background: colour }} />)}
    </span>
  );
}

/** A corner rounded as `radius` rounds it. */
export function CornerSwatch({ radius }: { radius: string }) {
  return <span className="fui-swatch fui-swatch--corner" style={{ borderTopLeftRadius: radius }} aria-hidden="true" />;
}

/** Aa in a typeface. */
export function TypeSwatch({ family }: { family: string }) {
  return <span className="fui-swatch fui-swatch--type" style={{ fontFamily: family }} aria-hidden="true">Aa</span>;
}

/** An icon drawn at a stroke width. */
export function StrokeSwatch({ width, name = 'sparkle' }: { width: string | number; name?: IconName }) {
  return <Icon name={name} className="fui-swatch fui-swatch--stroke" style={{ strokeWidth: width }} />;
}
