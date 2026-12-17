import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import { Icon } from './icon';
import { reachable, stateOf } from './steps.plan';

export interface Step {
  label: ReactNode;
  /** A line under the label. */
  detail?: ReactNode;
}

export interface StepsProps extends Omit<HTMLAttributes<HTMLOListElement>, 'children'> {
  steps: Step[];
  /** The index of the step now. */
  current?: number;
  /** The indexes of those finished. */
  done?: number[];
  /** Makes the steps that can be gone to buttons: back to any done, forward to the next once this one is done. */
  onGo?: (step: number) => void;
  /** Down the side rather than across. */
  vertical?: boolean;
}

/** The way through a wizard: the steps done ticked, the one now marked, the rest to come. */
export function Steps({ steps, current = 0, done = [], onGo, vertical, className, ...props }: StepsProps) {
  return (
    <ol
      aria-label={say('steps.label', 'Steps')}
      {...props}
      className={cn('fui-steps', vertical && 'fui-steps--vertical', className)}
    >
      {steps.map(({ label, detail }, i) => {
        const state = stateOf(i, current, done);
        const pressable = onGo && i !== current && reachable(i, current, done);
        const content = (
          <>
            <span className="fui-steps__mark" aria-hidden="true">
              {state === 'done' ? <Icon name="check" size={13} /> : i + 1}
            </span>
            <span className="fui-steps__words">
              <span className="fui-steps__label">{label}</span>
              {detail && <span className="fui-steps__detail">{detail}</span>}
            </span>
          </>
        );

        return (
          <li key={i} className={`fui-steps__step is-${state}`} aria-current={state === 'current' ? 'step' : undefined}>
            {pressable
              ? <button type="button" className="fui-steps__go" onClick={() => onGo(i)}>{content}</button>
              : <span className="fui-steps__go">{content}</span>}
          </li>
        );
      })}
    </ol>
  );
}
