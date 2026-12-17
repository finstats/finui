import { useLayoutEffect, useState, type CSSProperties, type MouseEvent } from 'react';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import { stillMotion } from '../../lib/use-overlay';
import { Icon } from './icon';
import { rest, shown, type Corner } from './to-top.plan';

export interface ToTopProps {
  label?: string;
  /** How far down the page must be before it shows, in px. */
  after?: number;
  /** What keeps a part of the bottom-right corner, so it rests clear of it: the menus' cornerOf(), a status bar's height. */
  kept?: (Corner | null | undefined)[];
  /** The page has been sent up: where the focus should go, say. */
  onTop?: () => void;
  className?: string;
}

/** Nothing should move: reduced motion, or a preset's Motion: Off (an --ease of 0s). */
const still = (el: Element) => stillMotion() || parseFloat(getComputedStyle(el).getPropertyValue('--ease')) === 0;

/**
 * A round button in the bottom-right corner that takes a long page back to its top. It shows once the page has scrolled
 * away from there. Fixed to the window, so an app puts one in its frame and keeps it.
 */
export function ToTop({ label = say('to_top.label', 'Scroll to top'), after = 400, kept, onTop, className }: ToTopProps) {
  const [far, setFar] = useState(false);

  useLayoutEffect(() => {
    const look = () => setFar(shown(window.scrollY, after));
    look();
    window.addEventListener('scroll', look, { passive: true });
    return () => window.removeEventListener('scroll', look);
  }, [after]);

  const toTop = (event: MouseEvent<HTMLButtonElement>) => {
    window.scrollTo({ top: 0, behavior: still(event.currentTarget) ? 'auto' : 'smooth' });
    onTop?.();
  };

  const at = rest(kept);
  const place = { '--fui-to-top-bottom': `${at.bottom}px`, '--fui-to-top-right': `${at.right}px` } as CSSProperties;
  return (
    <button
      type="button"
      className={cn('fui-to-top', far && 'is-shown', className)}
      style={place}
      aria-label={label}
      title={label}
      onClick={toTop}
    >
      <Icon name="arrowUp" />
    </button>
  );
}
