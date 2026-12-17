import { useRef, type ButtonHTMLAttributes, type HTMLAttributes, type KeyboardEvent, type ReactNode, type Ref } from 'react';
import { arrowStep } from '../../lib/arrow-step';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import { useControlled } from '../../lib/use-controlled';
import { Icon } from './icon';

export interface ChipProps extends HTMLAttributes<HTMLSpanElement> {
  /** A value written as code: an identifier, a codec. */
  mono?: boolean;
  /** Several people or things as one: "Watched together". */
  group?: boolean;
}

/** One value in a small rounded frame: a genre, a codec. */
export function Chip({ mono, group, className, ...props }: ChipProps) {
  return <span {...props} className={cn('fui-chip', group && 'fui-chip--group', mono && 'mono', className)} />;
}

export interface ChipButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  mono?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

/** A chip that does something, like showing only its kind. */
export function ChipButton({ mono, className, ...props }: ChipButtonProps) {
  return <button type="button" {...props} className={cn('fui-chip', 'fui-chip--button', mono && 'mono', className)} />;
}

export interface ChipToggleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange' | 'onClick'> {
  pressed?: boolean;
  /** Starts on, for a chip that holds its own state. */
  defaultPressed?: boolean;
  onChange?: (pressed: boolean) => void;
  mono?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

/** A chip that is on or off, whatever the others are. */
export function ChipToggle({ pressed, defaultPressed = false, onChange, mono, className, ...props }: ChipToggleProps) {
  const [on, setOn] = useControlled(pressed, defaultPressed, onChange);

  return (
    <button
      type="button"
      {...props}
      className={cn('fui-chip', 'fui-chip--toggle', mono && 'mono', className)}
      aria-pressed={on}
      onClick={() => setOn(!on)}
    />
  );
}

export interface ChipOption<Value extends string | number> {
  value: Value;
  label: string;
  /** What goes before its words: a swatch. */
  lead?: ReactNode;
}

export interface ChipChoiceProps<Value extends string | number> {
  /** What the choice is of: the group's name to a screen reader. */
  label: string;
  options: ChipOption<Value>[];
  value?: Value;
  /** The one chosen to begin with, for a row that holds its own state; the first when left out. */
  defaultValue?: Value;
  onChange?: (value: Value) => void;
}

/** One of several, as a row of chips: a radio group the arrows move along. */
export function ChipChoice<Value extends string | number>({ label, options, value, defaultValue, onChange }: ChipChoiceProps<Value>) {
  const chips = useRef<(HTMLButtonElement | null)[]>([]);
  const [chosen, setChosen] = useControlled<Value, undefined>(value, defaultValue, onChange);
  const at = Math.max(0, options.findIndex((option) => option.value === chosen));

  function onKeyDown(event: KeyboardEvent) {
    const step = arrowStep(event.key);
    if (!step) return;
    event.preventDefault();
    const next = (at + step + options.length) % options.length;
    setChosen(options[next]!.value);
    chips.current[next]?.focus();
  }

  return (
    <div className="fui-chip__set fui-chip__choice" role="radiogroup" aria-label={label} onKeyDown={onKeyDown}>
      {options.map((option, i) => (
        <button
          key={option.value}
          ref={(chip) => { chips.current[i] = chip; }}
          type="button"
          className="fui-chip fui-chip--choice"
          role="radio"
          aria-checked={i === at}
          tabIndex={i === at ? 0 : -1}
          data-value={option.value}
          onClick={() => setChosen(option.value)}
        >
          {option.lead}
          <span>{option.label}</span>
        </button>
      ))}
    </div>
  );
}

export interface RemovableChipProps {
  /** The value: "Kind: Movies". */
  children: ReactNode;
  onRemove: () => void;
  /** What the × says it does, for a screen reader. */
  removeLabel?: string;
}

/** A filter in force, with its own way out. */
export function RemovableChip({ children, onRemove, removeLabel = say('chip.remove', 'Remove') }: RemovableChipProps) {
  return (
    <span className="fui-chip fui-chip--removable">
      {children}
      <button type="button" className="fui-chip__x" aria-label={removeLabel} onClick={onRemove}>
        <Icon name="x" size={12} />
      </button>
    </span>
  );
}

/** Chips in a row that wraps. */
export function ChipSet({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={cn('fui-chip__set', className)} />;
}
