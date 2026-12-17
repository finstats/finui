import {
  useLayoutEffect, useRef, useState,
  type ButtonHTMLAttributes, type PointerEvent, type ReactNode, type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import { stillMotion, useFocusReturn, useLayer, usePresence, useScrollLock } from '../../lib/use-overlay';
import { Button } from './button';
import { Icon } from './icon';
import { letGo, speed, startAt, type Move } from './sheet.plan';

/** How long it slides, as sheet.css has it. */
const SLIDE_MS = 300;
/** A finger that moved less than this has pressed, not dragged. */
const TAP_PX = 5;

export interface SheetDragOptions {
  /** Pressed, or Enter or Space on the handle. */
  onTap: () => void;
  /** Let go to leave: a flick down, or a drag past half the sheet's height. */
  onDown: () => void;
  /** Dragged up, for a sheet that can grow. Without it the sheet gives a little and goes back. */
  onUp?: () => void;
}

/**
 * Drags a sheet by its handle: spread `handle` on a <SheetHandle>, and give the sheet `className` and `style`. Every sheet
 * is dragged by the same rules (sheet.plan.ts), an app's own as well.
 */
export function useSheetDrag(sheet: RefObject<HTMLElement | null>, { onTap, onDown, onUp }: SheetDragOptions) {
  const [offset, setOffset] = useState<number | null>(null);
  const finger = useRef<{ from: number; dragged: boolean; moves: Move[] } | null>(null);

  const start = (event: PointerEvent<HTMLButtonElement>) => {
    finger.current = { from: event.clientY, dragged: false, moves: [{ y: event.clientY, t: event.timeStamp }] };
    event.currentTarget.setPointerCapture(event.pointerId);
    setOffset(0);
  };

  const move = (event: PointerEvent) => {
    if (!finger.current) return;
    const dy = event.clientY - finger.current.from;
    finger.current.dragged ||= Math.abs(dy) >= TAP_PX;
    finger.current.moves.push({ y: event.clientY, t: event.timeStamp });
    setOffset(dy < 0 && !onUp ? dy / 4 : dy);
  };

  const release = (event: PointerEvent) => {
    if (!finger.current) return;
    const { from, dragged, moves } = finger.current;
    const dy = event.clientY - from;
    finger.current = null;
    setOffset(null);
    if (!dragged) onTap();
    else if (dy < -50 && onUp) onUp();
    else if (letGo(dy, sheet.current?.offsetHeight ?? 0, speed(moves, event.timeStamp)) === 'away') onDown();
  };

  return {
    className: offset !== null && 'is-dragging',
    style: offset === null ? undefined : { translate: `0 ${offset}px` },
    handle: {
      onPointerDown: start,
      onPointerMove: move,
      onPointerUp: release,
      // The browser took the touch: nobody let go.
      onPointerCancel: () => {
        finger.current = null;
        setOffset(null);
      },
      // A click no pointer made is the keyboard's; a pointer's own ended in `release`.
      onClick: (event: { detail: number }) => {
        if (event.detail === 0) onTap();
      },
    },
  };
}

/** The bar a sheet is dragged by. */
export function SheetHandle(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className="fui-sheet__grab" aria-label={say('sheet.close', 'Close')} {...props}>
      <span className="fui-sheet__grab-bar" />
    </button>
  );
}

interface Content {
  title: string;
  children?: ReactNode;
  /** The row to have in the middle when it opens. */
  start?: RefObject<HTMLElement | null>;
  /** On the panel. */
  className?: string;
}

export interface SheetProps extends Content {
  open: boolean;
  /** Its handle, its ×, Esc or a press outside asks it to close. */
  onClose: () => void;
  /**
   * A positioned element to open in instead of the page (a phone's frame): a phone whatever the window's width, hearing
   * only the keys pressed inside it. Null while there is none yet. One drawn open in a frame stands there at once and
   * leaves the focus where it is.
   */
  into?: HTMLElement | null;
}

/**
 * A panel that slides up from the bottom of a phone, with a handle to drag it away by. On a wider window the same sheet
 * has a head, with its title and a ×.
 */
export function Sheet({ open, onClose, into, ...content }: SheetProps) {
  const { shown, leaving } = usePresence(open ? content : null, stillMotion() ? 0 : SLIDE_MS);
  const [standing, setStanding] = useState(open && into !== undefined);

  useLayoutEffect(() => {
    if (!open) setStanding(false);
  }, [open]);

  if (!shown || into === null) return null;
  return createPortal(
    <Panel {...shown} frame={into} standing={standing} leaving={leaving} onClose={onClose} />,
    into ?? document.body,
  );
}

interface PanelProps extends Content {
  frame?: HTMLElement;
  /** Open from the first moment, without sliding in. */
  standing: boolean;
  leaving: boolean;
  onClose: () => void;
}

function Panel({ title, children, start, className, frame, standing, leaving, onClose }: PanelProps) {
  const sheet = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [up, setUp] = useState(standing);
  const drag = useSheetDrag(sheet, { onTap: onClose, onDown: onClose });
  const open = !leaving;

  useScrollLock(open && !frame, 'fui-sheet--locked');
  useLayer(open, { parts: [sheet], onEscape: onClose, trap: true }, frame);
  useFocusReturn(open, sheet);

  useLayoutEffect(() => {
    const row = start?.current?.getBoundingClientRect();
    if (row && body.current) {
      const top = row.top - body.current.getBoundingClientRect().top + body.current.scrollTop;
      body.current.scrollTop = startAt({ top, height: row.height }, body.current.clientHeight);
    }
    if (standing) return;

    sheet.current?.focus({ preventScroll: true });
    // Laid out once below the edge, so that the next frame slides it from there.
    sheet.current?.getBoundingClientRect();
    const frameId = requestAnimationFrame(() => setUp(true));
    return () => cancelAnimationFrame(frameId);
  }, []);

  return (
    <div className={cn('fui-sheet__layer', frame && 'fui-sheet__layer--contained', up && open && 'is-open')}>
      <div className="fui-sheet__scrim" onClick={onClose} />
      <div
        ref={sheet}
        className={cn('fui-sheet', className, drag.className)}
        style={drag.style}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
      >
        <SheetHandle {...drag.handle} />
        <div className="fui-sheet__head">
          <h2 className="fui-sheet__title">{title}</h2>
          <Button variant="icon" aria-label={say('sheet.close', 'Close')} onClick={onClose}><Icon name="x" /></Button>
        </div>
        <div ref={body} className="fui-sheet__body">{children}</div>
      </div>
    </div>
  );
}
