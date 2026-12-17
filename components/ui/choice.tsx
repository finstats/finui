import { useId, useLayoutEffect, useRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { useControlled } from '../../lib/use-controlled';
import { Icon } from './icon';

interface ItemProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  type: 'checkbox' | 'radio';
  label: ReactNode;
  help?: ReactNode;
  checked: boolean;
  mixed?: boolean;
  onChange: (checked: boolean) => void;
}

/** The native input does the work (keys, forms, screen readers); the box beside it is drawn. */
function Item({ type, label, help, checked, mixed = false, disabled, onChange, className, ...input }: ItemProps) {
  const id = `fui-choice-${useId()}`;
  const box = useRef<HTMLInputElement>(null);

  // A state no attribute says. A press clears it, as it does in any checkbox.
  useLayoutEffect(() => {
    box.current!.indeterminate = mixed;
  }, [mixed]);

  return (
    <label className={cn('fui-choice', `fui-choice--${type}`, checked && 'is-checked', disabled && 'is-disabled', className)}>
      <input
        id={id}
        {...input}
        ref={box}
        className="fui-choice__input"
        type={type}
        checked={checked}
        disabled={disabled}
        aria-describedby={help ? `${id}-help` : undefined}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className="fui-choice__box" aria-hidden="true">
        {type === 'checkbox' && (
          <>
            <Icon name="check" size={12} className="fui-choice__tick" />
            <Icon name="minus" size={12} className="fui-choice__dash" />
          </>
        )}
      </span>
      <span className="fui-choice__text">
        <span className="fui-choice__label">{label}</span>
        {help && <span className="fui-choice__help" id={`${id}-help`}>{help}</span>}
      </span>
    </label>
  );
}

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> {
  label: ReactNode;
  help?: ReactNode;
  checked?: boolean;
  /** Starts ticked, for a checkbox that holds its own state. */
  defaultChecked?: boolean;
  /** Some of what it stands for is on: a "select all". */
  mixed?: boolean;
  onChange?: (checked: boolean) => void;
}

/** One thing on or off, saved with a form. A switch that acts at once is a Toggle. */
export function Checkbox({ checked, defaultChecked = false, onChange, ...props }: CheckboxProps) {
  const [ticked, setTicked] = useControlled(checked, defaultChecked, onChange);
  return <Item {...props} type="checkbox" checked={ticked} onChange={setTicked} />;
}

export interface ChoiceOption<Value extends string> {
  value: Value;
  label: ReactNode;
  help?: ReactNode;
  disabled?: boolean;
}

interface GroupProps<Value extends string> {
  /** The words that name the group. */
  label: string;
  options: ChoiceOption<Value>[];
  /** Side by side, rather than under each other. */
  inline?: boolean;
  /** The inputs' name; give two groups with the same label a name each. */
  name?: string;
}

interface OneOf<Value extends string> extends GroupProps<Value> {
  kind?: 'radio';
  /** The one chosen: any text, so a plain string from your state will do. */
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: Value) => void;
}

interface SeveralOf<Value extends string> extends GroupProps<Value> {
  kind: 'checkbox';
  /** Those chosen. */
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: Value[]) => void;
}

/** One of a list (`kind="radio"`, the value a string), or several of it (`kind="checkbox"`, the value an array). */
export type ChoiceGroupProps<Value extends string> = OneOf<Value> | SeveralOf<Value>;

/** Every option of a short list in sight, under the words that name them. */
export function ChoiceGroup<Value extends string>(props: ChoiceGroupProps<Value>) {
  return props.kind === 'checkbox' ? <Several {...props} /> : <One {...props} />;
}

function One<Value extends string>({ value, defaultValue = null, onChange, ...group }: OneOf<Value>) {
  const [chosen, setChosen] = useControlled<Value, null>(value as Value | null | undefined, defaultValue as Value | null, onChange);
  return <Group {...group} type="radio" isOn={(option) => option === chosen} onPick={setChosen} />;
}

function Several<Value extends string>({ value, defaultValue = [], onChange, ...group }: SeveralOf<Value>) {
  const [chosen, setChosen] = useControlled(value as Value[] | undefined, defaultValue as Value[], onChange);
  const pick = (option: Value, on: boolean) => setChosen(on ? [...chosen, option] : chosen.filter((other) => other !== option));
  return <Group {...group} type="checkbox" isOn={(option) => chosen.includes(option)} onPick={pick} />;
}

interface GroupInnerProps<Value extends string> extends GroupProps<Value> {
  type: 'checkbox' | 'radio';
  isOn: (value: Value) => boolean;
  onPick: (value: Value, on: boolean) => void;
}

function Group<Value extends string>({ type, label, options, inline, name = nameAfter(label), isOn, onPick }: GroupInnerProps<Value>) {
  return (
    <fieldset className="fui-choice__group">
      <legend className="fui-choice__legend">{label}</legend>
      <div className={cn('fui-choice__options', inline && 'fui-choice__options--inline')}>
        {options.map(({ value, label, help, disabled }) => (
          <Item
            key={value}
            type={type}
            name={name}
            value={value}
            label={label}
            help={help}
            disabled={disabled}
            checked={isOn(value)}
            onChange={(on) => onPick(value, on)}
          />
        ))}
      </div>
    </fieldset>
  );
}

const nameAfter = (label: string) => `fui-choice-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
