import { useId, useRef, useState, type FocusEvent, type KeyboardEvent, type Ref } from 'react';
import { createPortal } from 'react-dom';
import { locale, say } from '../../lib/i18n';
import { PHONE, useMedia } from '../../lib/use-media';
import { Button } from './button';
import { Calendar } from './calendar';
import { addDays, daysBetween, today } from './calendar.dates';
import { readDay } from './date-picker.plan';
import { exampleDay, sayWrong, useDayWriters, type DayWriters } from './date-picker.words';
import {
  clamped, countDays, drafted, finished, retyped, settle, spanWords, startingSpan,
  type DateSpan, type Draft, type End, type Refusal,
} from './date-range.plan';
import { InlineError } from './field';
import { Icon } from './icon';
import { PopoverBox } from './popover';
import { Segmented, type SegmentedOption } from './segmented';
import { Sheet } from './sheet';
import { Slider } from './slider';

export type { DateSpan } from './date-range.plan';

interface Days {
  /** The first day there is: with it, the panel has a slider across all of them. */
  min?: string;
  /** The last one; today when left out. */
  max?: string;
  /** Ranges used lately, the newest first, offered to press. The first four that still have days are shown. */
  recent?: DateSpan[];
  /** How a field writes a day ('2026-10-05'), in place of its own short form: "5 Oct 2026". */
  format?: (day: string) => string;
  /** Asked first what a typed day is; null leaves it to the picker. One of them must read what `format` writes. */
  parse?: (text: string) => string | null;
}

export interface RangePickerProps<Preset extends string | number> extends Days {
  /** What the range is of: the group's name to a screen reader. */
  label: string;
  /** The ranges that have a name: 7d, 30d, All. One whose value is a number of days is where the panel starts from. */
  presets: SegmentedOption<Preset>[];
  /** A preset's value, or the days chosen. */
  value: Preset | DateSpan;
  /** Another preset was pressed, or a range applied. */
  onChange: (value: Preset | DateSpan) => void;
  /** The preset "Custom" stands before; at the end when left out. */
  customBefore?: Preset;
  /** The panel opened: the time to fetch what `min` and `recent` need. */
  onOpen?: () => void;
}

/** The value of the option that opens the panel, which no preset has. */
const CUSTOM = 'fui-date-range-custom';
const MOST_RECENT = 4;
const ROOM_FOR_TWO_MONTHS = '(min-width: 640px)';

/**
 * How far back to look: a few ranges with a name, and "Custom", which opens a panel to choose the first and the last day
 * in: typed, pressed on a calendar or dragged along the whole history. Nothing changes until it is applied.
 */
export function RangePicker<Preset extends string | number>({
  label, presets, value, onChange, customBefore, onOpen, min, max = today(), ...days
}: RangePickerProps<Preset>) {
  const id = `fui-date-range-${useId()}`;
  const control = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const phone = useMedia(PHONE);
  const [open, setOpen] = useState(false);
  const span = typeof value === 'object' ? value : null;
  const title = say('date_range.title', 'Custom range');

  function close() {
    setOpen(false);
    button.current?.focus({ preventScroll: true });
  }

  function toggle(pressed: HTMLButtonElement) {
    button.current = pressed;
    if (open) return close();
    setOpen(true);
    onOpen?.();
  }

  function apply(next: DateSpan) {
    close();
    if (next.from !== span?.from || next.to !== span.to) onChange(next);
  }

  const custom: SegmentedOption<string | number> = {
    value: CUSTOM,
    label: span ? spanWords(span, { language: locale() }) : say('date_range.custom', 'Custom'),
    title: span ? spanWords(span, { language: locale(), form: 'full' }) : title,
    icon: <Icon name="calendar" size={13} />,
    opens: { open, id: phone ? undefined : id, onOpen: toggle },
  };
  const at = presets.findIndex((preset) => preset.value === customBefore);
  const before = at < 0 ? presets.length : at;

  const panel = open && <RangePanel {...days} min={min} max={max} value={value} onApply={apply} onCancel={close} />;

  return (
    <>
      <Segmented
        ref={control}
        label={label}
        options={[...presets.slice(0, before), custom, ...presets.slice(before)]}
        value={span ? CUSTOM : (value as Preset)}
        onChange={(preset) => onChange(preset as Preset)}
      />
      {phone && <Sheet title={title} open={open} onClose={close}>{panel}</Sheet>}
      {!phone && open && createPortal(
        <PopoverBox
          id={id}
          className="fui-date-range__box"
          label={title}
          anchor={control}
          opener={button}
          align="fit"
          trap
          onEscape={close}
          onPressOutside={close}
        >
          {panel}
        </PopoverBox>,
        document.body,
      )}
    </>
  );
}

export interface RangePanelProps extends Days {
  /** The days it starts from: a range, or a preset's value, which is a number of days where it can be. */
  value: string | number | DateSpan;
  /** Apply was pressed, with a first and a last day to apply. */
  onApply: (span: DateSpan) => void;
  onCancel: () => void;
  /** How many months stand side by side; as many as the window has room for when left out. */
  months?: 1 | 2;
}

/** The panel alone, for a page that holds it open: three ways to the same draft, and nothing done with it until Apply. */
export function RangePanel({ value, min, max = today(), recent = [], format, parse, onApply, onCancel, months }: RangePanelProps) {
  const id = useId();
  // What was changed. Until something is, it shows where it starts from, which `min` may still move.
  const [changed, setChanged] = useState<Draft | null>(null);
  const draft = changed ?? drafted(startingSpan(value, { min, max }));
  const from = useRef<HTMLInputElement>(null);
  const to = useRef<HTMLInputElement>(null);
  const twoMonths = useMedia(ROOM_FOR_TWO_MONTHS);
  const write = useDayWriters(locale());
  const writeDay = format ?? write.short;

  const read = (text: string) => readDay(text, { parse, months: write.months, min, max });
  const choose = (span: { from: string; to: string | null }) => setChanged(drafted(span));

  function apply() {
    const settled = settle(draft, read);
    const span = finished(settled);
    if (span) return onApply(span);
    setChanged(settled);
    (settled.wrong.from ? from : to).current?.focus();
  }

  const field = (end: End) => {
    const day = draft[end];
    const written = day ? writeDay(day) : '';
    return {
      id: `${id}-${end}`,
      describedBy: `${id}-said`,
      placeholder: say('date_picker.placeholder', `e.g. ${exampleDay(write)}`, { example: exampleDay(write) }),
      text: draft.typed[end] ?? written,
      wrong: !!draft.wrong[end],
      onText: (text: string) => setChanged(retyped(draft, end, text === written ? null : text)),
      onLeave: () => draft.typed[end] !== undefined && setChanged(settle(draft, read)),
      onEnter: apply,
    };
  };

  const offered = recent
    .filter((span) => (!min || span.to >= min) && span.from <= max)
    .slice(0, MOST_RECENT)
    .map((span) => clamped(span, { min, max }));

  return (
    <div className="fui-date-range">
      <div className="fui-date-range__fields">
        <DayField ref={from} label={say('date_range.from', 'From')} {...field('from')} />
        <DayField ref={to} label={say('date_range.to', 'To')} {...field('to')} />
      </div>
      <div className="fui-date-range__said" id={`${id}-said`}>
        <Said draft={draft} write={write} />
      </div>

      <Calendar
        mode="range"
        months={months ?? (twoMonths ? 2 : 1)}
        sixWeeks
        value={draft}
        min={min}
        max={max}
        onChange={({ from: first, to: last }) => first && choose({ from: first, to: last })}
      />

      {min && countDays({ from: min, to: max }) > 7 && (
        <History min={min} max={max} draft={draft} write={writeDay} onSpan={choose} />
      )}

      {offered.length > 0 && (
        <div className="fui-date-range__recent" role="group" aria-labelledby={`${id}-recent`}>
          <span className="fui-date-range__recent-label" id={`${id}-recent`}>{say('date_range.recent', 'Recently used')}</span>
          {offered.map((span) => (
            <Button key={`${span.from} ${span.to}`} size="sm" onClick={() => choose(span)}>
              {spanWords(span, { language: locale() })}
            </Button>
          ))}
        </div>
      )}

      <div className="fui-date-range__foot">
        <Button onClick={onCancel}>{say('date_range.cancel', 'Cancel')}</Button>
        <Button variant="primary" onClick={apply}>{say('date_range.apply', 'Apply')}</Button>
      </div>
    </div>
  );
}

interface DayFieldProps {
  ref: Ref<HTMLInputElement>;
  id: string;
  label: string;
  text: string;
  placeholder: string;
  describedBy: string;
  wrong: boolean;
  onText: (text: string) => void;
  onLeave: () => void;
  onEnter: () => void;
}

/** A day to type over. */
function DayField({ ref, id, label, text, placeholder, describedBy, wrong, onText, onLeave, onEnter }: DayFieldProps) {
  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Enter') return;
    // Custom has the focus once it is applied, and the same key would press it.
    event.preventDefault();
    onEnter();
  }

  return (
    <div className="fui-field">
      <label className="fui-field__label" htmlFor={id}>{label}</label>
      <input
        ref={ref}
        className="fui-field__input"
        id={id}
        type="text"
        placeholder={placeholder}
        autoComplete="off"
        aria-describedby={describedBy}
        aria-invalid={wrong || undefined}
        value={text}
        onChange={(event) => onText(event.target.value)}
        onFocus={(event: FocusEvent<HTMLInputElement>) => event.currentTarget.select()}
        onBlur={onLeave}
        onKeyDown={onKeyDown}
      />
    </div>
  );
}

/** One line for what is wrong, for what is missing, or for how many days it has come to. */
function Said({ draft, write }: { draft: Draft; write: DayWriters }) {
  const wrong = draft.wrong.from ?? draft.wrong.to;
  if (wrong) return <InlineError>{sayRefusal(wrong, write)}</InlineError>;
  return (
    <p className="fui-date-range__count" aria-live="polite">
      {draft.to ? sayDays(countDays({ from: draft.from, to: draft.to })) : say('date_range.last_day', 'Now choose the last day.')}
    </p>
  );
}

const sayDays = (count: number) => say('date_range.days', count === 1 ? '1 day' : `${count} days`, { count });

const sayRefusal = (wrong: Refusal, write: DayWriters) =>
  (wrong === 'wrong_way' ? say('date_range.wrong_way', 'The last day cannot be before the first.') : sayWrong(wrong, write));

interface HistoryProps {
  min: string;
  max: string;
  draft: Draft;
  write: (day: string) => string;
  onSpan: (span: DateSpan) => void;
}

/** Every day there is as one track, with a thumb for the first and one for the last of those chosen. */
function History({ min, max, draft, write, onSpan }: HistoryProps) {
  const dayAt = (i: number) => addDays(min, i);
  const placeOf = (day: string) => daysBetween(min, day);

  return (
    <div className="fui-date-range__history">
      <Slider
        label={say('date_range.title', 'Custom range')}
        hideLabel
        hideValue
        thumbNames={[say('date_range.from', 'From'), say('date_range.to', 'To')]}
        max={placeOf(max)}
        value={[placeOf(draft.from), placeOf(draft.to ?? draft.from)]}
        format={(i) => write(dayAt(i))}
        onChange={([first, last]) => onSpan({ from: dayAt(first), to: dayAt(last) })}
      />
      <div className="fui-date-range__ends" aria-hidden="true">
        <span>{write(min)}</span>
        <span>{write(max)}</span>
      </div>
    </div>
  );
}
