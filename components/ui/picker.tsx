import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import { useControlled } from '../../lib/use-controlled';
import { useOutside } from '../../lib/use-outside';
import { Icon } from './icon';

export interface PickerOption {
  key?: string;
  label: string;
  /** A line under its name in the list. */
  blurb?: string;
  /** What choosing it looks like: a <Swatch>. */
  mark?: ReactNode;
}

export interface PickerLock {
  on: boolean;
  onToggle: (on: boolean) => void;
  /** What it does, for a screen reader: "Lock the style". */
  label?: string;
  title?: string;
}

export interface PickerProps {
  label: string;
  options: PickerOption[];
  /** The index of the option chosen; -1 for none of them. */
  value?: number;
  /** The option chosen to begin with, for a picker that holds its own state. */
  defaultValue?: number;
  onChange?: (index: number) => void;
  /** An option is being looked at; closing without choosing gives the index of the one that was there. */
  onPreview?: (index: number) => void;
  /** A button beside it that holds the choice where it is. */
  lock?: PickerLock;
  /** What the button says when none of the options is chosen. */
  custom?: string;
  /** Data attributes, for the buttons. */
  [data: `data-${string}`]: string;
}

/** One option out of a short list, each shown as what it looks like, and each seen before it is kept. */
export function Picker({
  label, options, value, defaultValue = 0, onChange, onPreview, lock, custom = say('picker.custom', 'Custom'), ...data
}: PickerProps) {
  const id = `fui-picker-${useId()}`;
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const activeOption = useRef<HTMLLIElement>(null);

  const [current, setCurrent] = useControlled(value, defaultValue, onChange);
  const [open, setOpen] = useState(false);
  const [upwards, setUpwards] = useState(false);
  const [active, setActive] = useState(0);
  // What was chosen when the list opened: a preview may have changed the value meanwhile.
  const [before, setBefore] = useState(current);
  const chosen = options[current] as PickerOption | undefined;

  function openList() {
    setBefore(current);
    setActive(Math.max(0, current));
    setOpen(true);
  }

  function close(refocus: boolean) {
    setOpen(false);
    if (refocus) button.current?.focus();
  }

  function choose(index: number) {
    close(true);
    setCurrent(index);
  }

  function cancel(refocus: boolean) {
    close(refocus);
    onPreview?.(before);
  }

  function look(index: number) {
    setActive(index);
    onPreview?.(index);
  }

  function onKeyDown(event: KeyboardEvent) {
    const last = options.length - 1;
    switch (event.key) {
      case 'ArrowDown': look(Math.min(last, active + 1)); break;
      case 'ArrowUp': look(Math.max(0, active - 1)); break;
      case 'Home': look(0); break;
      case 'End': look(last); break;
      case 'Enter': case ' ': choose(active); break;
      case 'Escape':
        event.stopPropagation();
        cancel(true);
        break;
      case 'Tab': return cancel(false);
      default: return;
    }
    event.preventDefault();
  }

  useOutside(root, open, () => cancel(false));

  // Upwards when there is no room below: a list at the foot of a panel was cut off there.
  useLayoutEffect(() => {
    if (!open) return;
    const room = roomOf(root.current!);
    const box = button.current!.getBoundingClientRect();
    const height = list.current!.offsetHeight;
    const gap = 4;
    setUpwards(box.bottom + gap + height > room.bottom && box.top - room.top > height);
    list.current!.focus();
  }, [open]);

  useLayoutEffect(() => {
    if (open) activeOption.current?.scrollIntoView({ block: 'nearest' });
  }, [open, active]);

  return (
    <div ref={root} className={cn('fui-picker', open && 'is-open', upwards && 'is-up', lock?.on && 'is-locked')}>
      <button
        {...data}
        ref={button}
        type="button"
        className="fui-picker__button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => (open ? cancel(true) : openList())}
      >
        <span className="fui-picker__text">
          <span className="fui-picker__label">{label}</span>
          <span className="fui-picker__value">{chosen ? chosen.label : custom}</span>
        </span>
        <span className="fui-picker__mark" aria-hidden="true">{chosen?.mark}</span>
      </button>
      {lock && (
        <button
          {...data}
          type="button"
          className="fui-picker__lock"
          aria-pressed={lock.on}
          aria-label={lock.label ?? say('picker.lock', `Lock ${label.toLowerCase()}`, { label: label.toLowerCase() })}
          title={lock.title}
          onClick={() => lock.onToggle(!lock.on)}
        >
          <Icon name={lock.on ? 'lock' : 'unlock'} size={14} />
        </button>
      )}
      <ul
        ref={list}
        className="fui-picker__list"
        role="listbox"
        id={id}
        tabIndex={-1}
        hidden={!open}
        aria-label={label}
        aria-activedescendant={`${id}-${active}`}
        onKeyDown={onKeyDown}
      >
        {options.map((option, i) => (
          <li
            key={option.key ?? option.label}
            ref={i === active ? activeOption : undefined}
            role="option"
            id={`${id}-${i}`}
            data-option={option.key}
            className={cn('fui-picker__option', i === active && 'is-active')}
            aria-selected={i === current}
            onPointerDown={(event) => {
              event.preventDefault();
              choose(i);
            }}
            onPointerMove={() => i !== active && look(i)}
          >
            {option.mark && <span className="fui-picker__mark" aria-hidden="true">{option.mark}</span>}
            {option.blurb ? (
              <span className="fui-picker__about">
                <span className="fui-picker__name">{option.label}</span>
                <span className="fui-picker__blurb">{option.blurb}</span>
              </span>
            ) : (
              <span className="trunc">{option.label}</span>
            )}
            {i === current && <Icon name="check" size={14} className="fui-picker__check" />}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The room a list has to open into: the nearest ancestor that scrolls, or the window. */
function roomOf(element: HTMLElement): { top: number; bottom: number } {
  for (let parent = element.parentElement; parent; parent = parent.parentElement) {
    if (['auto', 'scroll'].includes(getComputedStyle(parent).overflowY)) return parent.getBoundingClientRect();
  }
  return { top: 0, bottom: window.innerHeight };
}
