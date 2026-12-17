import {
  cloneElement,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import { useLayer } from '../../lib/use-overlay';
import { beside, type Align, type Side } from './popover.plan';

/** What a popover needs to give the button it hangs from. */
interface TriggerProps {
  ref?: Ref<HTMLButtonElement>;
  onClick?: () => void;
  'aria-haspopup'?: 'dialog';
  'aria-expanded'?: boolean;
  'aria-controls'?: string;
}

export interface PopoverProps {
  /** The button it hangs from: a <Button>, or anything that passes its props on to a button. */
  trigger: ReactElement<TriggerProps>;
  /** Its name for a screen reader. */
  label: string;
  /** Where it opens. It moves to the other side when there is no room on this one. */
  side?: Side;
  /** Which edge of the trigger it lines up with. */
  align?: Align;
  /** What is in it; a function gets what closes it. */
  children: ReactNode | ((close: () => void) => ReactNode);
}

/**
 * A small box beside what opened it: more about a thing, a short form, a few choices. It closes on Esc, a press
 * elsewhere or its button again.
 */
export function Popover({ trigger, label, side, align, children }: PopoverProps) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const id = `fui-popover-${useId()}`;

  const close = () => {
    setOpen(false);
    button.current?.focus();
  };

  return (
    <>
      {cloneElement(trigger, {
        ref: button,
        onClick: open ? close : () => setOpen(true),
        'aria-haspopup': 'dialog',
        'aria-expanded': open,
        'aria-controls': id,
      })}
      {open && createPortal(
        <PopoverBox
          id={id}
          label={label}
          anchor={button}
          side={side}
          align={align}
          onEscape={close}
          onPressOutside={() => setOpen(false)}
        >
          {typeof children === 'function' ? children(close) : children}
        </PopoverBox>,
        document.body,
      )}
    </>
  );
}

export interface PopoverBoxProps {
  /** What its opener names in aria-controls. */
  id: string;
  /** Its name for a screen reader. */
  label: string;
  /** What it opens beside. */
  anchor: RefObject<HTMLElement | null>;
  /** What opens it and closes it again, where that is only a part of the anchor: a press on it is not one outside. */
  opener?: RefObject<HTMLElement | null>;
  /** Where it opens. It moves to the other side when there is no room on this one. */
  side?: Side;
  /** Which edge of the anchor it lines up with; 'fit' is the start, or the end when it has room only that way. */
  align?: Align;
  /** Esc was pressed: close it, and give the focus back. */
  onEscape: () => void;
  /** Something else was pressed: close it. */
  onPressOutside: () => void;
  /** Tab stays inside it, for one that holds a form. */
  trap?: boolean;
  className?: string;
  children: ReactNode;
}

/** The box alone, for a component that opens one itself: draw it in the page's body for as long as it is open. */
export function PopoverBox({
  id, label, anchor, opener = anchor, side, align, onEscape, onPressOutside, trap, className, children,
}: PopoverBoxProps) {
  const box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<{ left: number; top: number; side: Side } | null>(null);

  useLayer(true, { parts: [box], onEscape, trap });

  useLayoutEffect(() => {
    const place = () => {
      if (!box.current || !anchor.current) return;
      const size = { w: box.current.offsetWidth, h: box.current.offsetHeight };
      const view = { w: document.documentElement.clientWidth, h: document.documentElement.clientHeight };
      setAt(beside(anchor.current.getBoundingClientRect(), size, view, { side, align }));
    };
    place();
    // What is in it may come later, and grow it past the window's edge.
    const grown = new ResizeObserver(place);
    if (box.current) grown.observe(box.current);
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      grown.disconnect();
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [anchor, side, align]);

  useLayoutEffect(() => {
    const first = box.current?.querySelector<HTMLElement>('input, button, a[href], [tabindex="0"]');
    (first ?? box.current)?.focus({ preventScroll: true });
  }, []);

  useLayoutEffect(() => {
    const press = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!box.current?.contains(target) && !opener.current?.contains(target)) onPressOutside();
    };
    document.addEventListener('pointerdown', press, true);
    return () => document.removeEventListener('pointerdown', press, true);
  });

  return (
    <div
      ref={box}
      id={id}
      className={cn('fui-popover', className)}
      role="dialog"
      aria-label={label}
      tabIndex={-1}
      data-side={at?.side}
      style={at ? { left: at.left, top: at.top } : undefined}
    >
      {children}
    </div>
  );
}

export interface PopoverCardProps {
  side?: Side;
  title?: string | null;
  /** An arrow on the side it points from. */
  arrow?: boolean;
  children?: ReactNode;
}

/** The box as it looks open, held in place in a page. */
export function PopoverCard({ side = 'bottom', title, arrow = true, children }: PopoverCardProps) {
  return (
    <div
      className={cn('fui-popover', 'fui-popover--held', arrow && 'fui-popover--arrow')}
      data-side={side}
      role="group"
      aria-label={title || say('popover.held', 'A popover, held open')}
    >
      {title && <p className="fui-popover__title">{title}</p>}
      {children}
    </div>
  );
}
