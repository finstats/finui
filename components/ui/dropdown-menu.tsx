import { useRef, useState, type KeyboardEvent } from 'react';
import { cn } from '../../lib/cn';
import type { IconName } from '../../lib/icons';
import { Button, type ButtonProps } from './button';
import { Menu, type MenuRequest } from './context-menu';
import { Icon } from './icon';

export interface DropdownMenuProps extends Pick<ButtonProps, 'variant' | 'size'> {
  /** What the menu is for: the words on its button, or its name with `iconOnly`. */
  label: string;
  /** As the context menu takes them; a function is asked each time it opens. */
  items: MenuRequest['items'] | (() => MenuRequest['items']);
  icon?: IconName | null;
  /** An icon button, without words. */
  iconOnly?: boolean;
  /** On its button. */
  className?: string;
}

/** A button that opens a menu of actions under it: the context menu's, with its keys, its type-ahead and its way back. */
export function DropdownMenu({ label, items, icon, iconOnly, variant = 'default', size, className }: DropdownMenuProps) {
  const [menu, setMenu] = useState<MenuRequest | null>(null);
  const button = useRef<HTMLButtonElement>(null);

  const open = () => {
    if (menu || !button.current) return;
    const { left, bottom } = button.current.getBoundingClientRect();
    setMenu({
      items: typeof items === 'function' ? items() : items,
      at: { x: Math.round(left), y: Math.round(bottom + 4) },
      from: button.current,
      label,
    });
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowDown') return;
    event.preventDefault();
    open();
  };

  return (
    <>
      <Button
        ref={button}
        variant={iconOnly ? 'icon' : variant}
        size={size}
        className={cn('fui-dropdown-menu', className)}
        aria-haspopup="menu"
        aria-expanded={!!menu}
        aria-label={iconOnly ? label : undefined}
        onClick={open}
        onKeyDown={onKeyDown}
      >
        {icon && <Icon name={icon} size={14} />}
        {!iconOnly && <span>{label}</span>}
        {!iconOnly && <Icon name="chevronDown" size={13} className="fui-dropdown-menu__caret" />}
      </Button>
      <Menu menu={menu} onClose={() => setMenu(null)} />
    </>
  );
}
