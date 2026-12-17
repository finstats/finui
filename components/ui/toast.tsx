import { useEffect, useState, type HTMLAttributes, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { say } from '../../lib/i18n';
import { createStore } from '../../lib/store';
import { Button } from './button';
import { Icon } from './icon';
import { lifetime, shown } from './toast.plan';

export type ToastTone = 'info' | 'good' | 'warning' | 'critical';

const TONE_ICON = { info: 'info', good: 'check', warning: 'alert', critical: 'alert' } as const;

export interface ToastOptions {
  /** What happened, in a sentence short enough to read in passing. */
  text: string;
  /** It picks the icon and the colour; critical is also announced at once. */
  tone?: ToastTone;
  /** The one thing to do about it, in a word: Undo. Doing it takes the toast away. */
  action?: string | null;
  /** Called when the action is pressed. */
  onAction?: () => void;
  /** It waits to be closed. */
  sticky?: boolean;
}

interface Toast extends ToastOptions {
  id: number;
  /** Waits while it is read or reached for. */
  hold: () => void;
  run: () => void;
  dismiss: () => void;
}

const toasts = createStore<Toast[]>([]);
let made = 0;

/** Say something at the edge of the window, from anywhere. Answers what takes it away again. Drawn by the app's <Toaster />. */
export function toast(options: ToastOptions): () => void {
  let left = lifetime(options), since = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const hold = () => {
    if (timer === undefined) return;
    clearTimeout(timer);
    timer = undefined;
    left -= Date.now() - since;
  };
  const dismiss = () => {
    hold();
    toasts.set(toasts.get().filter((other) => other !== it));
  };
  const run = () => {
    if (timer !== undefined || !Number.isFinite(left)) return;
    since = Date.now();
    timer = setTimeout(dismiss, left);
  };

  const it: Toast = { ...options, id: ++made, hold, run, dismiss };
  toasts.set([...toasts.get(), it]);
  run();
  return dismiss;
}

/** Where toasts are drawn: an app has one, anywhere in it. A few are shown at once, the newest first. */
export function Toaster() {
  const all = toasts.use();
  // A page drawn on a server has no document to draw into, and its first drawing in the browser must be the same.
  const [inBrowser, setInBrowser] = useState(false);
  useEffect(() => setInBrowser(true), []);

  if (!inBrowser) return null;
  return createPortal(
    <div className="fui-toast__region" aria-live="polite">
      {shown(all).map(({ id, text, tone, action, onAction, hold, run, dismiss }) => (
        <ToastCard
          key={id}
          text={text}
          tone={tone}
          action={action}
          onAction={() => {
            onAction?.();
            dismiss();
          }}
          onClose={dismiss}
          onPointerEnter={hold}
          onPointerLeave={run}
          onFocus={hold}
          onBlur={run}
        />
      ))}
    </div>,
    document.body,
  );
}

export interface ToastCardProps extends HTMLAttributes<HTMLDivElement> {
  text: ReactNode;
  tone?: ToastTone;
  action?: string | null;
  onAction?: () => void;
  onClose?: () => void;
}

/** One toast as it looks, in the stack or held in a page. */
export function ToastCard({ text, tone = 'info', action, onAction, onClose, ...props }: ToastCardProps) {
  return (
    <div {...props} className={`fui-toast fui-toast--${tone}`} role={tone === 'critical' ? 'alert' : 'status'}>
      <Icon name={TONE_ICON[tone]} className="fui-toast__icon" />
      <span className="fui-toast__text">{text}</span>
      {action && <Button size="sm" variant="ghost" className="fui-toast__action" onClick={onAction}>{action}</Button>}
      <Button variant="icon" className="fui-toast__close" aria-label={say('toast.dismiss', 'Dismiss')} onClick={onClose}>
        <Icon name="x" size={14} />
      </Button>
    </div>
  );
}
