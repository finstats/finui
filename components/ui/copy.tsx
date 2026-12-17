import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import type { IconName } from '../../lib/icons';
import { Icon } from './icon';

export interface CopyButtonProps {
  /** What is copied. */
  text: string;
  /** Names the button: "Copy address". */
  label?: string;
}

type Outcome = 'copied' | 'failed' | null;

const markOf = (outcome: Outcome): IconName => {
  if (outcome === 'copied') return 'check';
  return outcome === 'failed' ? 'x' : 'copy';
};

const noteOf = (outcome: Outcome) => {
  if (outcome === 'copied') return say('copy.copied', 'Copied');
  return outcome === 'failed' ? say('copy.failed', 'Copy failed. Select the text instead') : '';
};

/** Puts a value on the clipboard and says, for two seconds, that it did. */
export function CopyButton({ text, label = say('copy.copy', 'Copy') }: CopyButtonProps) {
  const [outcome, setOutcome] = useState<Outcome>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy(event: MouseEvent) {
    event.stopPropagation(); // the row it stands in may open something of its own
    try {
      await navigator.clipboard.writeText(text);
      setOutcome('copied');
    } catch {
      setOutcome('failed');
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOutcome(null), 2000);
  }

  const mark = markOf(outcome);
  return (
    <span className="fui-copy">
      <button
        type="button"
        className={cn('fui-copy__button', outcome === 'copied' && 'is-ok')}
        aria-label={label}
        title={label}
        onClick={copy}
      >
        {/* Another mark is another icon, not this one changed: what watches for it (FinMotion) sees it arrive. */}
        <Icon key={mark} name={mark} size={13} />
      </button>
      <span className="fui-copy__note" aria-live="polite">{noteOf(outcome)}</span>
    </span>
  );
}
