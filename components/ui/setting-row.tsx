import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface SettingRowProps extends HTMLAttributes<HTMLDivElement> {
  /** The row's id; its label is `<id>-label` and its help `<id>-help`, for the control to point at. */
  id: string;
  label: ReactNode;
  /** At most a line. */
  help?: ReactNode;
  /** The id of the control, when it is one a <label> can name. A switch points at the label itself (aria-labelledby). */
  labelFor?: string;
  /** What was wrong, under the row. */
  error?: ReactNode;
  /** The control. */
  children: ReactNode;
}

/** One setting on one line: what it is on the left, its control on the right. On a phone the two stack. */
export function SettingRow({ id, label, help, labelFor, error, className, children, ...props }: SettingRowProps) {
  const name = { id: `${id}-label`, className: 'fui-setting-row__label', children: label };

  return (
    <>
      <div {...props} id={id} className={cn('fui-setting-row', className)}>
        <div>
          {labelFor ? <label {...name} htmlFor={labelFor} /> : <div {...name} />}
          {help && <p className="fui-field__help" id={`${id}-help`}>{help}</p>}
        </div>
        <div className="fui-setting-row__control">{children}</div>
      </div>
      {error}
    </>
  );
}
