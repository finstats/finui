import { useLayoutEffect, useId, useRef, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import { useFocusReturn, useLayer, usePresence, useScrollLock } from '../../lib/use-overlay';
import { Button } from './button';
import { Icon } from './icon';

/** How long it fades, as modal.css has it. */
const FADE_MS = 140;

interface Content {
  /** Its heading, or with `bare` its name for a screen reader, which is text. */
  title: ReactNode;
  children?: ReactNode;
  /** Room for a closer look. */
  wide?: boolean;
  /** Without a heading, a × or padding: the content draws its own. */
  bare?: boolean;
  /** What gets the focus as it opens, instead of the ×. */
  initialFocus?: RefObject<HTMLElement | null>;
  className?: string;
}

export interface ModalProps extends Content {
  open: boolean;
  /** Its ×, Esc or a press outside asks it to close. */
  onClose: () => void;
}

/**
 * A dialog over the page for one task: confirm, edit, look closer. The focus stays inside it and goes back to what
 * opened it. Keep it drawn and change `open`, so it can fade out with what it said.
 */
export function Modal({ open, onClose, ...content }: ModalProps) {
  const { shown, leaving } = usePresence(open ? content : null, FADE_MS);
  return shown && createPortal(<Dialog {...shown} leaving={leaving} onClose={onClose} />, document.body);
}

interface DialogProps extends Content {
  leaving: boolean;
  onClose: () => void;
}

function Dialog({ title, children, wide, bare, initialFocus, className, leaving, onClose }: DialogProps) {
  const titleId = `fui-modal-${useId()}`;
  const dialog = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const open = !leaving;

  useScrollLock(open, 'no-scroll');
  useLayer(open, { parts: [dialog], onEscape: onClose, trap: true });
  useFocusReturn(open, dialog);

  useLayoutEffect(() => {
    if (dialog.current?.contains(document.activeElement)) return;
    (initialFocus?.current ?? close.current ?? dialog.current)?.focus();
  }, []);

  return (
    <div
      className={cn('fui-modal__overlay', leaving && 'is-closing')}
      onPointerDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        ref={dialog}
        className={cn('fui-modal', wide && 'fui-modal--wide', className)}
        role="dialog"
        aria-modal="true"
        aria-labelledby={bare ? undefined : titleId}
        aria-label={bare && typeof title === 'string' ? title : undefined}
        tabIndex={bare ? -1 : undefined}
      >
        {!bare && (
          <div className="fui-modal__head">
            <h2 className="fui-modal__title" id={titleId}>{title}</h2>
            <Button ref={close} variant="icon" className="fui-modal__close" aria-label={say('modal.close', 'Close')} onClick={onClose}>
              <Icon name="x" />
            </Button>
          </div>
        )}
        <div className={bare ? undefined : 'fui-modal__body'}>{children}</div>
      </div>
    </div>
  );
}
