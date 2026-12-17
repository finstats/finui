import { useRef, type KeyboardEvent } from 'react';
import { arrowStep } from '../../lib/arrow-step';
import { cn } from '../../lib/cn';
import { useControlled } from '../../lib/use-controlled';

export interface SegmentedOption<Value extends string | number> {
  value: Value;
  label: string;
  title?: string;
}

export interface SegmentedProps<Value extends string | number> {
  options: SegmentedOption<Value>[];
  value?: Value;
  /** The one chosen to begin with, for a control that holds its own state. */
  defaultValue?: Value;
  onChange?: (value: Value) => void;
  /** What the choice is of: the group's name to a screen reader. */
  label: string;
  /** Small, to sit beside a card's title. */
  size?: 'sm' | 'md';
  className?: string;
}

/** A few choices side by side (a measure, a range, a sort) of which one is on. The arrows move between them, as in a radio group. */
export function Segmented<Value extends string | number>({
  options, value, defaultValue, onChange, label, size = 'md', className,
}: SegmentedProps<Value>) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const [chosen, setChosen] = useControlled<Value, undefined>(value, defaultValue, onChange);
  const at = options.findIndex((option) => option.value === chosen);

  const choose = (next: Value) => {
    if (next !== chosen) setChosen(next);
  };

  function onKeyDown(event: KeyboardEvent) {
    const step = arrowStep(event.key);
    if (!step) return;
    event.preventDefault();
    const next = (at + step + options.length) % options.length;
    choose(options[next]!.value);
    buttons.current[next]?.focus();
  }

  return (
    <div
      className={cn('fui-segmented', size === 'sm' && 'fui-segmented--sm', className)}
      role="radiogroup"
      aria-label={label}
      onKeyDown={onKeyDown}
    >
      {options.map((option, i) => (
        <button
          key={option.value}
          ref={(button) => { buttons.current[i] = button; }}
          type="button"
          className="fui-segmented__option"
          role="radio"
          title={option.title}
          aria-checked={i === at}
          // One of them is in the tab order: the chosen one, or the first while none is.
          tabIndex={i === Math.max(0, at) ? 0 : -1}
          onClick={() => choose(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
