import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

export interface ThemeFrameProps extends HTMLAttributes<HTMLDivElement> {
  /** The theme it is in; without one, the page's own. */
  scheme?: 'light' | 'dark' | null;
  /** At a phone's width. */
  phone?: boolean;
}

/**
 * What it holds, drawn in one theme whatever the page around it is in. light-dark() follows the colour scheme of the
 * element that uses it, so a frame's scheme is all it takes.
 */
export function ThemeFrame({ scheme, phone, className, ...props }: ThemeFrameProps) {
  const classes = cn('fui-theme-frame', scheme && `fui-theme-frame--${scheme}`, phone && 'fui-theme-frame--phone', className);
  return <div {...props} className={classes} />;
}
