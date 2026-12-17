import { CornerSwatch, StrokeSwatch, Swatch, TypeSwatch } from '@/components/ui/swatch';
import { first, type Axis, type Option } from '@/create/preset';

/** What an option looks like, small: two halves for a colour by day and by night, dots for a palette, a corner, a
 *  typeface, a stroke; nothing for a choice no swatch can show. */
export function OptionMark({ axis, option }: { axis: Axis; option: Option }) {
  switch (axis.kind) {
    case 'base':
      return <Swatch shape="halves" colours={option.ramp ? [option.ramp[1]!, option.ramp[9]!] : option.swatch!} />;
    case 'accent':
      return <Swatch shape="halves" colours={option.light ? [option.light, option.dark!] : option.swatch!} />;
    case 'charts':
      return <Swatch shape="dots" colours={option.series?.map(first) ?? option.swatch!} />;
    case 'font':
      // A font says itself: Aa in it. The headings' first option is the text's own font.
      return <TypeSwatch family={option.stack ?? `var(${axis.token === '--font-heading' ? '--sans' : axis.token})`} />;
  }
  if (axis.key === 'radius') return <CornerSwatch radius={option.tokens?.['--radius-control'] ?? '6px'} />;
  if (axis.key === 'icons') return <StrokeSwatch width={option.tokens?.['--icon-stroke'] ?? '1.75'} />;
  return null;
}
