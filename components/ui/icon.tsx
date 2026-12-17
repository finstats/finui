import type { SVGProps } from 'react';
import { cn } from '../../lib/cn';
import { iconPaths, type IconName } from '../../lib/icons';

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
  name: IconName;
  /** Its width and height, in px. */
  size?: number;
}

/** An inline icon in the text's colour. It is hidden from screen readers: what stands beside it, or its control's aria-label, is the name. */
export function Icon({ name, size = 16, className, children, ...props }: IconProps) {
  // FinUI's own static path data (lib/icons.ts), never anything an app passes in; children are its shapes drawn one by one (<AnimatedIcon>).
  const drawing = children ? { children } : { dangerouslySetInnerHTML: { __html: iconPaths(name) } };

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn('icon', className)}
      data-icon={name}
      {...props}
      {...drawing}
    />
  );
}
