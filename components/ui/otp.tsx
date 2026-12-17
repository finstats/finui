import { Fragment, useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react';
import { flushSync } from 'react-dom';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import { spread } from './otp.plan';

export interface OtpProps {
  /** What the code is: the group's name, and each box's. */
  label?: string;
  length?: number;
  /** The last box was filled. */
  onComplete?: (code: string) => void;
  /** Takes letters too. */
  letters?: boolean;
  /** Splits the row in two. */
  grouped?: boolean;
}

/** A one-time code, a character a box: typing moves on, Backspace moves back, and a pasted code fills from where it went in. */
export function Otp({ label = say('otp.code', 'Code'), length = 6, onComplete, letters = false, grouped = false }: OtpProps) {
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const [boxes, setBoxes] = useState<string[]>(() => Array(length).fill(''));
  const focus = (i: number) => inputs.current[i]?.focus();

  /** `text` into `row` from box `at` on, and the focus to the first box still empty. */
  function put(row: string[], at: number, text: string) {
    const next = spread(row, at, text, length, letters ? /[0-9a-z]/i : /[0-9]/);
    // Drawn before the focus moves: a box selects what is in it as it gets the focus.
    flushSync(() => setBoxes(next));
    const empty = next.findIndex((box, i) => i >= at && !box);
    focus(empty < 0 ? length - 1 : empty);
    if (next.every(Boolean)) onComplete?.(next.join(''));
  }

  function onKeyDown(event: KeyboardEvent, i: number) {
    if (event.key === 'Backspace' && !boxes[i] && i > 0) {
      setBoxes(boxes.with(i - 1, ''));
      focus(i - 1);
    } else if (event.key === 'ArrowLeft' && i > 0) focus(i - 1);
    else if (event.key === 'ArrowRight' && i < length - 1) focus(i + 1);
    else return;
    event.preventDefault();
  }

  function onPaste(event: ClipboardEvent, i: number) {
    event.preventDefault();
    put(boxes, i, event.clipboardData.getData('text'));
  }

  return (
    <div className={cn('fui-otp', boxes.every(Boolean) && 'is-complete')} role="group" aria-label={label}>
      {boxes.map((box, i) => (
        <Fragment key={i}>
          {grouped && i === Math.floor(length / 2) && <span className="fui-otp__gap" aria-hidden="true">–</span>}
          <input
            ref={(input) => { inputs.current[i] = input; }}
            className="fui-otp__box"
            type="text"
            inputMode={letters ? 'text' : 'numeric'}
            maxLength={1}
            autoComplete={i ? 'off' : 'one-time-code'}
            aria-label={say('otp.box', `${label}, ${i + 1} of ${length}`, { label, n: i + 1, total: length })}
            spellCheck="false"
            value={box}
            onChange={(event) => put(boxes.with(i, ''), i, event.target.value)}
            onPaste={(event) => onPaste(event, i)}
            onKeyDown={(event) => onKeyDown(event, i)}
            onFocus={(event) => event.target.select()}
          />
        </Fragment>
      ))}
    </div>
  );
}
