import { useState, type ChangeEvent, type InputHTMLAttributes, type ReactNode, type Ref, type TextareaHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';
import { Icon } from './icon';

/** What was wrong, in words, announced as it appears. */
export function InlineError({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p className="fui-field__error" id={id} role="alert">
      <Icon name="alert" size={14} />
      <span>{children}</span>
    </p>
  );
}

export interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: ReactNode;
  /** What to type, under the input. */
  help?: ReactNode;
  /** What was wrong with what was typed. Nothing, or an empty string, is no error. */
  error?: ReactNode;
  ref?: Ref<HTMLInputElement>;
}

/** A labelled input with its help and its error. Everything else goes to the <input>, so its onChange is a plain input's. */
export function FormField({ id, label, help, error, className, ...input }: FormFieldProps) {
  const describedBy = cn(!!error && `${id}-err`, !!help && `${id}-help`);

  return (
    <div className="fui-field">
      <label htmlFor={id} className="fui-field__label">{label}</label>
      <input
        name={id}
        type="text"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck="false"
        {...input}
        id={id}
        className={cn('fui-field__input', className)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
      />
      {help && <p className="fui-field__help" id={`${id}-help`}>{help}</p>}
      <div>{error && <InlineError id={`${id}-err`}>{error}</InlineError>}</div>
    </div>
  );
}

export interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  id: string;
  label: ReactNode;
  help?: ReactNode;
  ref?: Ref<HTMLTextAreaElement>;
}

/** Several lines, with a count under them when they have a `maxLength`. */
export function TextArea({
  id, label, help, rows = 4, maxLength, value, defaultValue = '', onChange, className, ...textarea
}: TextAreaProps) {
  const [typed, setTyped] = useState(String(defaultValue));
  const length = String(value ?? typed).length;
  const describedBy = cn(!!help && `${id}-help`, !!maxLength && `${id}-count`);

  function change(event: ChangeEvent<HTMLTextAreaElement>) {
    setTyped(event.target.value);
    onChange?.(event);
  }

  return (
    <div className="fui-field">
      <label htmlFor={id} className="fui-field__label">{label}</label>
      <textarea
        name={id}
        {...textarea}
        id={id}
        className={cn('fui-field__input fui-field__input--area', className)}
        rows={rows}
        maxLength={maxLength}
        aria-describedby={describedBy || undefined}
        value={value ?? typed}
        onChange={change}
      />
      {(help || maxLength) && (
        <div className="fui-field__foot">
          {help ? <p className="fui-field__help" id={`${id}-help`}>{help}</p> : <span />}
          {maxLength && (
            <span className="fui-field__count" id={`${id}-count`} aria-live="polite">{`${length} / ${maxLength}`}</span>
          )}
        </div>
      )}
    </div>
  );
}
