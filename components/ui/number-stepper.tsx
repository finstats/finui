import { useState, type KeyboardEvent } from 'react';
import { say } from '../../lib/i18n';
import { useControlled } from '../../lib/use-controlled';
import { Icon } from './icon';
import { clamp, parseNumber, stepBy } from './number-stepper.plan';

export interface NumberStepperProps {
  label: string;
  value?: number;
  /** The number to begin with, for a stepper that holds its own state. */
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Said after the number: "GB". */
  unit?: string;
}

/** An exact number, typed, arrowed or stepped down and up, and always kept inside its ends. */
export function NumberStepper({
  label, value, defaultValue = 0, onChange, min = -Infinity, max = Infinity, step = 1, unit,
}: NumberStepperProps) {
  const [held, setHeld] = useControlled(value, defaultValue, onChange);
  // What is being typed, until it is kept; null while the number itself is shown.
  const [draft, setDraft] = useState<string | null>(null);
  const current = clamp(held, { min, max });

  function set(next: number) {
    setDraft(null);
    if (next !== current) setHeld(next);
  }
  const move = (direction: number) => set(stepBy(current, direction, { min, max, step }));

  /** What was typed is kept when it is a number, put inside the ends; anything else puts the last good value back. */
  const keep = () => {
    if (draft !== null) set(clamp(parseNumber(draft) ?? current, { min, max }));
  };

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowUp') move(1);
    else if (event.key === 'ArrowDown') move(-1);
    else if (event.key === 'Enter') event.currentTarget.blur();
    else return;
    event.preventDefault();
  }

  return (
    <div className="fui-number-stepper">
      <button
        type="button"
        className="fui-number-stepper__button"
        aria-label={say('number_stepper.less', `Less: ${label}`, { label })}
        disabled={current <= min}
        onClick={() => move(-1)}
      >
        <Icon name="minus" size={14} />
      </button>
      <input
        className="fui-number-stepper__input"
        type="text"
        inputMode={step % 1 ? 'decimal' : 'numeric'}
        aria-label={unit ? say('number_stepper.in_unit', `${label}, in ${unit}`, { label, unit }) : label}
        autoComplete="off"
        value={draft ?? String(current)}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={keep}
        onKeyDown={onKeyDown}
      />
      {unit && <span className="fui-number-stepper__unit">{unit}</span>}
      <button
        type="button"
        className="fui-number-stepper__button"
        aria-label={say('number_stepper.more', `More: ${label}`, { label })}
        disabled={current >= max}
        onClick={() => move(1)}
      >
        <Icon name="plus" size={14} />
      </button>
    </div>
  );
}
