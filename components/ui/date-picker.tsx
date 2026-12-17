import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { locale, say } from '../../lib/i18n';
import { useControlled } from '../../lib/use-controlled';
import { useOutside } from '../../lib/use-outside';
import { Calendar } from './calendar';
import { allowed } from './calendar.dates';
import { parseDay } from './date-picker.plan';
import { InlineError } from './field';
import { Icon } from './icon';

export interface DatePickerProps {
  label: string;
  /** Days are 'YYYY-MM-DD'; null for none. */
  value?: string | null;
  /** The day to begin with, for a picker that holds its own state. */
  defaultValue?: string | null;
  onChange?: (day: string | null) => void;
  /** The first and the last day that can be chosen. */
  min?: string | null;
  max?: string | null;
  /** How the field writes the day chosen ('2026-10-05'), in place of its own short form: "5 Oct 2026". */
  format?: (day: string) => string;
  /** Asked first what a typed day is; null leaves it to the picker, which reads the ways people usually write one. It, or
   *  the picker, must be able to read what `format` writes. */
  parse?: (text: string) => string | null;
  /** Starts with the calendar shown. */
  defaultOpen?: boolean;
  /** Made from the label when left out; two pickers of one label on a page take an id each. */
  id?: string;
}

const idAfter = (label: string) => `fui-date-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;

/** A day typed, in the ways people write one, or picked on a calendar that opens under the field. It is said in full below. */
export function DatePicker({
  label, value, defaultValue = null, onChange, min, max, format, parse, defaultOpen = false, id = idAfter(label),
}: DatePickerProps) {
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [day, setDay] = useControlled(value, defaultValue, onChange);
  const [open, setOpen] = useState(defaultOpen);
  // What is being typed, until it is read as a day; null while the day itself is shown.
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const write = useWriters(locale());
  const example = write.short('2026-10-05');
  const written = day ? (format ?? write.short)(day) : '';
  const chosen = day ? write.full(day) : say('date_picker.none', 'No day chosen yet.');

  /** Back to the day itself, with nothing being typed and nothing wrong. */
  function keep() {
    setDraft(null);
    setError(null);
  }

  function set(next: string | null) {
    keep();
    setDay(next);
  }

  /** Reads what was typed. What is no day stays in the field, with what was wrong under it. */
  function read() {
    if (draft === null) return;
    if (draft === written) return keep();
    if (!draft.trim()) return set(null);

    const typed = parse?.(draft) ?? parseDay(draft, write.months);
    if (!typed) setError(say('date_picker.not_a_day', `That is not a day. Try ${example} or 2026-10-05.`, { example }));
    else if (!allowed(typed, { min, max })) setError(say('date_picker.outside', 'That day is outside what can be chosen.'));
    else set(typed);
  }

  function close() {
    setOpen(false);
    button.current?.focus();
  }

  function onEscape(event: KeyboardEvent) {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    close();
  }

  useOutside(root, open, () => setOpen(false));

  return (
    <div ref={root} className="fui-field fui-date-picker">
      <label className="fui-field__label" htmlFor={id}>{label}</label>
      <div className="fui-date-picker__row">
        <input
          className="fui-field__input fui-date-picker__input"
          id={id}
          type="text"
          placeholder={say('date_picker.placeholder', `e.g. ${example}`, { example })}
          autoComplete="off"
          aria-describedby={`${id}-said`}
          aria-invalid={error ? true : undefined}
          value={draft ?? written}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={read}
          onKeyDown={(event) => event.key === 'Enter' && read()}
        />
        <button
          ref={button}
          type="button"
          className="fui-date-picker__button"
          aria-label={say('date_picker.choose', `Choose ${label.toLowerCase()} on a calendar`, { label: label.toLowerCase() })}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={`${id}-pop`}
          onClick={() => setOpen(!open)}
        >
          <Icon name="calendar" size={15} />
        </button>
        <div className="fui-date-picker__pop" id={`${id}-pop`} role="dialog" aria-label={label} hidden={!open} onKeyDown={onEscape}>
          {open && (
            <Calendar
              value={day}
              min={min}
              max={max}
              label={label}
              onChange={(picked) => {
                set(picked);
                close();
              }}
            />
          )}
        </div>
      </div>
      <p className="fui-field__help" id={`${id}-said`} aria-live="polite">
        {[chosen, limits(min && write.short(min), max && write.short(max))].filter(Boolean).join(' ')}
      </p>
      <div>{error && <InlineError id={`${id}-err`}>{error}</InlineError>}</div>
    </div>
  );
}

/** What can be chosen, in words; null when any day can. */
function limits(from: string | null | undefined, to: string | null | undefined): string | null {
  if (from && to) return say('date_picker.between', `Between ${from} and ${to}.`, { from, to });
  if (from) return say('date_picker.from', `From ${from}.`, { from });
  if (to) return say('date_picker.until', `Until ${to}.`, { to });
  return null;
}

/** How a language writes a day, in full and short, and its twelve months, whole and short, to read a typed one by. */
function useWriters(language: string) {
  return useMemo(() => {
    const writer = (options: Intl.DateTimeFormatOptions) => {
      const format = new Intl.DateTimeFormat(language, { ...options, timeZone: 'UTC' });
      return (day: string) => format.format(new Date(`${day}T12:00:00Z`));
    };
    const forms = [writer({ month: 'long' }), writer({ month: 'short' })];
    const inEachMonth = Array.from({ length: 12 }, (_, i) => `2026-${String(i + 1).padStart(2, '0')}-15`);
    return {
      full: writer({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
      short: writer({ day: 'numeric', month: 'short', year: 'numeric' }),
      months: inEachMonth.map((day) => forms.map((write) => write(day))),
    };
  }, [language]);
}
