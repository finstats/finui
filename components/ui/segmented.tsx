import { useImperativeHandle, useLayoutEffect, useRef, useState, type HTMLAttributes, type KeyboardEvent, type MouseEvent, type ReactNode, type Ref } from 'react';
import { arrowStep } from '../../lib/arrow-step';
import { cn } from '../../lib/cn';
import { useControlled } from '../../lib/use-controlled';

export interface SegmentedOption<Value extends string | number> {
  value: Value;
  label: string;
  title?: string;
  /** Before its words: an icon. */
  icon?: ReactNode;
  /** One that opens something to choose in, instead of being chosen as it stands. */
  opens?: SegmentedOpening;
}

export interface SegmentedOpening {
  /** It was pressed, with the pointer, Enter or Space, chosen or not. An arrow only stops at it. */
  onOpen: (button: HTMLButtonElement) => void;
  /** What it opens is open. */
  open: boolean;
  /** The id of what it opens. */
  id?: string;
}

export interface SegmentedProps<Value extends string | number> {
  options: SegmentedOption<Value>[];
  value?: Value;
  /** The one chosen to begin with, for a control that holds its own state. */
  defaultValue?: Value;
  onChange?: (value: Value) => void;
  /** What the choice is of: the group's name to a screen reader. */
  label: string;
  /** Small, to sit beside a card's title. */
  size?: 'sm' | 'md';
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

/** A few choices side by side (a measure, a range, a sort) of which one is on. The arrows move between them, as in a radio group. */
export function Segmented<Value extends string | number>({
  options, value, defaultValue, onChange, label, size = 'md', className, ref,
}: SegmentedProps<Value>) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const [chosen, setChosen] = useControlled<Value, undefined>(value, defaultValue, onChange);
  const at = options.findIndex((option) => option.value === chosen);
  // An arrow can have stopped at one that opens something, which chooses nothing: the next goes on from there.
  const [stop, setStop] = useState<number | null>(null);

  // In a row too long for its room, the chosen one is in view, whole when it fits. Only the row scrolls, never the page.
  const row = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => row.current!);
  useLayoutEffect(() => {
    if (!row.current || !buttons.current[at]) return;
    const room = row.current.getBoundingClientRect();
    const { left, right } = buttons.current[at].getBoundingClientRect();
    if (left < room.left) row.current.scrollLeft += left - room.left;
    else if (right > room.right) row.current.scrollLeft += right - room.right;
  }, [at, options[at]?.label]);

  const choose = ({ value: next, opens }: SegmentedOption<Value>) => {
    if (!opens && next !== chosen) setChosen(next);
  };

  function onKeyDown(event: KeyboardEvent) {
    const step = arrowStep(event.key);
    if (!step) return;
    event.preventDefault();
    const next = ((stop ?? at) + step + options.length) % options.length;
    choose(options[next]!);
    buttons.current[next]?.focus();
  }

  return (
    <div
      ref={row}
      className={cn('fui-segmented', size === 'sm' && 'fui-segmented--sm', className)}
      role="radiogroup"
      aria-label={label}
      onKeyDown={onKeyDown}
    >
      {options.map((option, i) => (
        <button
          key={option.value}
          ref={(button) => { buttons.current[i] = button; }}
          type="button"
          className={cn('fui-segmented__option', !!option.icon && 'fui-segmented__option--icon')}
          role="radio"
          title={option.title}
          aria-checked={i === at}
          // One of them is in the tab order: the chosen one, or the first while none is.
          tabIndex={i === (stop ?? Math.max(0, at)) ? 0 : -1}
          onClick={() => choose(option)}
          {...(option.opens && opening(option.opens, (here) => setStop(here ? i : null)))}
        >
          {option.icon}
          {option.icon ? <span className="fui-segmented__label">{option.label}</span> : option.label}
        </button>
      ))}
    </div>
  );
}

/** What an option that opens something has besides: it says so, and the arrows go on from it while it has the focus. */
const opening = ({ onOpen, open, id }: SegmentedOpening, onStop: (here: boolean) => void) => ({
  'aria-haspopup': 'dialog' as const,
  'aria-expanded': open,
  'aria-controls': open ? id : undefined,
  onFocus: () => onStop(true),
  onBlur: () => onStop(false),
  onClick: (event: MouseEvent<HTMLButtonElement>) => {
    // Some browsers leave the focus where it was when a button is pressed, and it is this one that gets it back.
    event.currentTarget.focus({ preventScroll: true });
    onOpen(event.currentTarget);
  },
});

export interface SegmentedLink {
  href: string;
  label: ReactNode;
  /** The page one is on. */
  current?: boolean;
}

export interface SegmentedNavProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** Their name for a screen reader. */
  label: string;
  links: readonly SegmentedLink[];
  size?: 'sm' | 'md';
}

/** The same row as links: each is a page of its own, and the one this is marked current. */
export function SegmentedNav({ label, links, size = 'md', className, ...props }: SegmentedNavProps) {
  return (
    <nav {...props} className={cn('fui-segmented', size === 'sm' && 'fui-segmented--sm', className)} aria-label={label}>
      {links.map((link) => (
        <a key={link.href} className="fui-segmented__option" href={link.href} aria-current={link.current ? 'page' : undefined}>
          {link.label}
        </a>
      ))}
    </nav>
  );
}
