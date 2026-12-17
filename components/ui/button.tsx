import {
  Children, isValidElement,
  type AnchorHTMLAttributes, type ButtonHTMLAttributes, type LabelHTMLAttributes, type ReactElement, type ReactNode, type Ref,
} from 'react';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import { AnimatedIcon } from './animated-icon';
import { Icon, type IconProps } from './icon';
import { Spinner } from './spinner';

interface Look {
  /** Primary for the one thing a view is for, ghost for the quiet ones, danger for what cannot be undone, icon for an icon alone. */
  variant?: 'default' | 'primary' | 'ghost' | 'danger' | 'icon';
  /** Small in a row or beside a title, large for the one thing a page is for. */
  size?: 'sm' | 'md' | 'lg';
  /** Red words on a default or a ghost button. */
  tone?: 'danger';
  /** The whole width of its container. */
  block?: boolean;
  disabled?: boolean;
  /** Something it started is under way: it cannot be pressed again, and says so (`true` says "Working…"). */
  busy?: boolean | string;
  children?: ReactNode;
}

type AsButton = Look & Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof Look> & { href?: undefined; as?: 'button'; ref?: Ref<HTMLButtonElement> };
type AsLink = Look & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof Look> & { href: string; as?: undefined; ref?: Ref<HTMLAnchorElement> };
type AsLabel = Look & Omit<LabelHTMLAttributes<HTMLLabelElement>, keyof Look> & { href?: undefined; as: 'label'; ref?: Ref<HTMLLabelElement> };

/** A button; with `href` a link that looks like one; with `as="label"` the label of a file picker. */
export type ButtonProps = AsButton | AsLink | AsLabel;

export function Button(given: ButtonProps) {
  const { variant = 'default', size = 'md', tone, block, disabled, busy, className, children, ...props } = given;
  const classes = cn(
    'fui-button',
    variant !== 'default' && `fui-button--${variant}`,
    size !== 'md' && `fui-button--${size}`,
    tone === 'danger' && 'fui-button--danger-text',
    block && 'fui-button--block',
    disabled && props.as === 'label' && 'fui-button--disabled',
    className,
  );

  if (props.href !== undefined) return <a {...props} className={classes}>{children}</a>;
  if (props.as === 'label') {
    const { as: _, ...label } = props;
    return <label {...label} className={classes}>{children}</label>;
  }

  const { as: _, ...button } = props;
  return (
    <button type="button" {...button} disabled={disabled || !!busy} aria-busy={busy ? true : undefined} className={classes}>
      {'busy' in given ? whileBusy(busy, children) : children}
    </button>
  );
}

const isRefresh = (child: ReactNode): child is ReactElement<IconProps & { name: 'refresh' }> =>
  isValidElement<IconProps>(child) && (child.type === Icon || child.type === AnimatedIcon) && child.props.name === 'refresh';

/**
 * A button's content, and what stands there instead while it is busy: a spinner and the words for it. A refresh icon is
 * its own spinner. It keeps turning beside the words, and is the same icon before and after, so it can end its turn.
 */
function whileBusy(busy: boolean | string | undefined, children: ReactNode): ReactNode {
  const words = <span key="words">{busy === true ? say('button.working', 'Working…') : busy}</span>;
  const parts = Children.toArray(children);
  const refresh = parts.find(isRefresh);
  if (!refresh) return busy ? <><Spinner />{words}</> : children;

  const turning = <AnimatedIcon play="hover" {...refresh.props} key="refresh" busy={!!busy} />;
  return busy ? [turning, words] : parts.map((part) => (part === refresh ? turning : part));
}
