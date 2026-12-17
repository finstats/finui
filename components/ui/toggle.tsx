import type { ButtonHTMLAttributes, Ref } from 'react';
import { cn } from '../../lib/cn';
import { useControlled } from '../../lib/use-controlled';

export interface ToggleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange' | 'onClick' | 'children'> {
  checked?: boolean;
  /** Starts on, for a switch that holds its own state. */
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  ref?: Ref<HTMLButtonElement>;
}

/** A switch for a setting that takes effect at once: no Save button follows it. Name it with aria-labelledby or aria-label. */
export function Toggle({ checked, defaultChecked = false, onChange, className, ...props }: ToggleProps) {
  const [on, setOn] = useControlled(checked, defaultChecked, onChange);

  return (
    <button
      type="button"
      {...props}
      className={cn('fui-toggle', className)}
      role="switch"
      aria-checked={on}
      onClick={() => setOn(!on)}
    >
      <span className="fui-toggle__knob" />
    </button>
  );
}
