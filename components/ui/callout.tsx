import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import { Button } from './button';
import { Icon } from './icon';

const TONE_ICON = { info: 'info', good: 'check', warning: 'alert', critical: 'alert' } as const;

export interface CalloutProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** What kind of thing it says: it picks the colour and the icon. */
  tone?: keyof typeof TONE_ICON;
  title?: ReactNode;
  /** What to do about it: a button or a link beside the words. */
  action?: ReactNode;
  /** Adds a way to put it away. */
  onDismiss?: () => void;
}

/** A note on the page that stays until it is dealt with. */
export function Callout({ tone = 'info', title, action, onDismiss, className, children, ...props }: CalloutProps) {
  const urgent = tone === 'critical' || tone === 'warning';

  return (
    <div role={urgent ? 'alert' : 'note'} {...props} className={cn('fui-callout', `fui-callout--${tone}`, className)}>
      <Icon name={TONE_ICON[tone]} className="fui-callout__icon" />
      <div className="fui-callout__words">
        {title && <p className="fui-callout__title">{title}</p>}
        {children && <div className="fui-callout__body">{children}</div>}
      </div>
      {action && <div className="fui-callout__action">{action}</div>}
      {onDismiss && (
        <Button
          variant="icon"
          className="fui-callout__close"
          aria-label={say('callout.dismiss', 'Dismiss')}
          onClick={() => onDismiss()}
        >
          <Icon name="x" size={14} />
        </Button>
      )}
    </div>
  );
}
