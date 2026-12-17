import { useState, type HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import { AnimatedIcon } from './animated-icon';
import { Button } from './button';
import { Icon } from './icon';

export interface ErrorStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'title'> {
  /** What went wrong: an Error's message is shown in its own words. */
  error: unknown;
  /** Adds Try again. */
  onRetry?: () => void;
}

/** What a view says when it could not load: that it failed, why, and a way to try again. */
export function ErrorState({ error, onRetry, className, ...props }: ErrorStateProps) {
  return (
    <div role="alert" {...props} className={cn('fui-error', className)}>
      <Icon name="alert" size={18} />
      <div>
        <p className="fui-error__title">{say('error.title', 'Couldn’t load this')}</p>
        <p className="fui-error__text">{error instanceof Error && error.message ? error.message : String(error)}</p>
      </div>
      {onRetry && <RetryButton error={error} onRetry={onRetry} />}
    </div>
  );
}

function RetryButton({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  // Pressed, the icon turns until the view is replaced by what it tried again for, or by another error.
  const [retried, setRetried] = useState<{ error: unknown } | null>(null);

  return (
    <Button
      size="sm"
      onClick={() => {
        setRetried({ error });
        onRetry();
      }}
    >
      <AnimatedIcon name="refresh" size={14} play="hover" busy={retried !== null && retried.error === error} />
      {say('error.retry', 'Try again')}
    </Button>
  );
}
