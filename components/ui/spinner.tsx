import { cn } from '../../lib/cn';

export interface SpinnerProps {
  /** Its width and height, in px. */
  size?: number;
  className?: string;
}

/** A small turning ring for something that will take a moment. What is busy says so in words beside it. */
export function Spinner({ size = 14, className }: SpinnerProps) {
  return <span className={cn('fui-spinner', className)} style={{ width: size, height: size }} aria-hidden="true" />;
}
