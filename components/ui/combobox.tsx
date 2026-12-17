import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import type { IconName } from '../../lib/icons';
import { useControlled } from '../../lib/use-controlled';
import { useOutside } from '../../lib/use-outside';
import { Icon } from './icon';
import { beside } from './popover.plan';

export interface ComboboxOption {
  value: string;
  label: string;
}

export interface ComboboxProps {
  /** What can be chosen; while it is not known yet (a list still being fetched), leave it out. */
  options?: ComboboxOption[];
  /** The value chosen, several of them with commas between, as an address holds them; '' for all of them. */
  value?: string;
  /** The value to begin with, for a combobox that holds its own state. */
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** What is chosen: "User". The button's name to a screen reader. */
  label?: string;
  /** What the button says while nothing is chosen, and the choice that clears the rest. */
  allLabel?: string;
  /** What the button says while it has a value whose name is not known. */
  placeholder?: string;
  /** Several can be ticked, and the list stays open meanwhile. */
  multiple?: boolean;
  /** A field over the list narrows it as you type. */
  searchable?: boolean;
  /** The icon before the words; null for none. */
  iconName?: IconName | null;
}

const split = (value: string) => value.split(',').map((part) => part.trim()).filter(Boolean);

/** One choice (or several) out of a list too long to show: a button that names the choice, and a list that opens under it. */
export function Combobox({
  options = [], value, defaultValue = '', onChange, multiple = false, searchable = true, iconName = 'user',
  label = say('combobox.user', 'User'),
  allLabel = say('combobox.all_users', 'All users'),
  placeholder = say('combobox.all_users', 'All users'),
}: ComboboxProps) {
  const id = `cb${useId()}`;
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const activeOption = useRef<HTMLLIElement>(null);

  const [held, setHeld] = useControlled(value, defaultValue, onChange);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [at, setAt] = useState(0);
  const [left, setLeft] = useState<number>();

  const chosen = split(held);
  const isOn = (option: ComboboxOption) => (option.value ? chosen.includes(option.value) : !chosen.length);
  const wanted = query.trim().toLowerCase();
  const shown = wanted
    ? options.filter((option) => option.label.toLowerCase().includes(wanted))
    : [{ value: '', label: allLabel }, ...options];
  const active = Math.min(at, Math.max(0, shown.length - 1));
  const activeId = open && shown.length ? `${id}-${active}` : undefined;

  function close(refocus = false) {
    setOpen(false);
    setQuery('');
    if (refocus) button.current?.focus();
  }

  function toggle() {
    if (open) return close(true);
    setAt(0);
    setOpen(true);
  }

  function choose(option: ComboboxOption) {
    let next = [option.value];
    if (!option.value) next = []; // "All" is not one more thing to tick: it is nothing ticked.
    else if (multiple) next = isOn(option) ? chosen.filter((other) => other !== option.value) : [...chosen, option.value];

    // Ticking several means staying open; choosing one means you are done.
    if (!multiple) close(true);
    if (next.join() !== chosen.join()) setHeld(next.join());
  }

  function onKeyDown(event: KeyboardEvent) {
    const { key } = event;
    if (key === 'Tab') return close();
    if (key === 'ArrowDown') setAt(Math.min(shown.length - 1, active + 1));
    else if (key === 'ArrowUp') setAt(Math.max(0, active - 1));
    else if (key === 'Enter' || (key === ' ' && !searchable)) {
      if (shown[active]) choose(shown[active]);
    } else if (key === 'Escape') {
      // The list's own Escape: an app that steps back a page on it must not hear this one.
      event.stopPropagation();
      close(true);
    } else return;
    event.preventDefault();
  }

  useOutside(root, open, close);

  // Under the button's start, or as far to the left of it as keeps the list on the screen.
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const anchor = root.current!.getBoundingClientRect();
      const view = { w: document.documentElement.clientWidth, h: window.innerHeight };
      setLeft(beside(anchor, { w: pop.current!.offsetWidth, h: 0 }, view, { margin: 16 }).left - anchor.left);
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [open]);

  useLayoutEffect(() => {
    if (open) activeOption.current?.scrollIntoView({ block: 'nearest' });
  }, [open, active, query]);

  // After that: the focus given first would bring the list to the middle of the screen, and the page with it.
  useLayoutEffect(() => {
    if (open) (input.current ?? list.current)?.focus();
  }, [open]);

  return (
    <div ref={root} className={cn('fui-combobox', multiple && 'is-multi', !!chosen.length && 'has-value')}>
      <button
        ref={button}
        type="button"
        className="fui-combobox__button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        onClick={toggle}
      >
        {iconName && <Icon name={iconName} size={14} />}
        <span className="fui-combobox__label">{chosen.length ? nameOf(chosen, options) ?? placeholder : allLabel}</span>
        <Icon name="chevronDown" size={14} className="fui-combobox__caret" />
      </button>
      <div ref={pop} className="fui-combobox__pop" hidden={!open} style={{ left }}>
        {searchable && (
          <div className="fui-combobox__search">
            <Icon name="search" size={14} />
            <input
              ref={input}
              className="fui-combobox__input"
              type="text"
              placeholder={say('combobox.type_to_filter', 'Type to filter…')}
              autoComplete="off"
              spellCheck="false"
              role="combobox"
              aria-controls={id}
              aria-expanded="true"
              aria-autocomplete="list"
              aria-label={say('combobox.filter_aria', `Filter ${label.toLowerCase()}s`, { label: label.toLowerCase() })}
              aria-activedescendant={activeId}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setAt(0);
              }}
              onKeyDown={onKeyDown}
            />
          </div>
        )}
        <ul
          ref={list}
          className="fui-combobox__list"
          role="listbox"
          id={id}
          tabIndex={-1}
          aria-multiselectable={multiple || undefined}
          aria-activedescendant={searchable ? undefined : activeId}
          onKeyDown={onKeyDown}
        >
          {open && !shown.length && <li className="fui-combobox__empty">{say('combobox.no_results', 'No results')}</li>}
          {open && shown.map((option, i) => (
            <li
              key={option.value}
              ref={i === active ? activeOption : undefined}
              id={`${id}-${i}`}
              role="option"
              className={cn('fui-combobox__option', i === active && 'is-active')}
              aria-selected={isOn(option)}
              onPointerDown={(event) => {
                // Chosen on the way down, and the focus stays where the keys are.
                event.preventDefault();
                choose(option);
              }}
              onPointerMove={() => i !== active && setAt(i)}
            >
              <span>{option.label}</span>
              {isOn(option) && <Icon name="check" size={14} />}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** One is named; several are the first and a count, so the button never grows with the choice. */
function nameOf(chosen: string[], options: ComboboxOption[]): string | undefined {
  const [first, ...more] = chosen.flatMap((value) => options.find((option) => option.value === value)?.label || []);
  return first && more.length ? `${first} +${more.length}` : first;
}

export type MultiSelectProps = Omit<ComboboxProps, 'multiple' | 'searchable' | 'placeholder'> & { allLabel: string };

/** A known handful, ticked rather than chosen: media types, play methods. No search: for four options it is only noise. */
export function MultiSelect({ iconName = null, ...props }: MultiSelectProps) {
  return <Combobox {...props} iconName={iconName} placeholder={props.allLabel} multiple searchable={false} />;
}
