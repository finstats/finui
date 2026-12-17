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
        <Box id={id} label={label} anchor={button} side={side} align={align} onEscape={close} onPressOutside={() => setOpen(false)}>
          {typeof children === 'function' ? children(close) : children}
        </Box>,
        document.body,
      )}
    </>
  );
}

interface BoxProps {
  id: string;
  label: string;
  anchor: RefObject<HTMLElement | null>;
  side?: Side;
  align?: Align;
  onEscape: () => void;
  onPressOutside: () => void;
  children: ReactNode;
}

function Box({ id, label, anchor, side, align, onEscape, onPressOutside, children }: BoxProps) {
  const box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<{ left: number; top: number; side: Side } | null>(null);

  useLayer(true, { parts: [box], onEscape });

  useLayoutEffect(() => {
    const place = () => {
      if (!box.current || !anchor.current) return;
      const size = { w: box.current.offsetWidth, h: box.current.offsetHeight };
      const view = { w: document.documentElement.clientWidth, h: document.documentElement.clientHeight };
      setAt(beside(anchor.current.getBoundingClientRect(), size, view, { side, align }));
    };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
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
      if (!box.current?.contains(target) && !anchor.current?.contains(target)) onPressOutside();
    };
    document.addEventListener('pointerdown', press, true);
    return () => document.removeEventListener('pointerdown', press, true);
  });

  return (
    <div
      ref={box}
      id={id}
      className="fui-popover"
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
