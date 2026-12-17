import { useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import { useControlled } from '../../lib/use-controlled';
import { fraction, fromPointer, keyed, nearest, snap } from './slider.plan';

/** A number, or [from, to] for two thumbs. */
export type SliderValue = number | [from: number, to: number];

export interface SliderProps<Value extends SliderValue> {
  label: string;
  value?: Value;
  /** The value to begin with, for a slider that holds its own state. */
  defaultValue?: Value;
  onChange?: (value: Value extends number ? number : [number, number]) => void;
  min?: number;
  max?: number;
  step?: number;
  /** A value in words, shown and read out: "30 min". */
  format?: (value: number) => string;
  /** Values named under the track. */
  marks?: number[];
  disabled?: boolean;
  /** Shows only the value, in a row that names the slider already; a screen reader still hears the name. */
  hideLabel?: boolean;
  /** Leaves out the value, where it is written beside the slider already. */
  hideValue?: boolean;
  /** What the two thumbs are called, for a screen reader: "From" and "To". */
  thumbNames?: [from: string, to: string];
}

const percent = (part: number) => `${part * 100}%`;

/** A number picked along a track, or a stretch of it between two thumbs, by dragging, pressing the track, or the keys. */
export function Slider<Value extends SliderValue = number>({
  label, value, defaultValue, onChange, min = 0, max = 100, step = 1, format = String, marks = [], disabled = false, hideLabel = false,
  hideValue = false, thumbNames = bothEnds(label),
}: SliderProps<Value>) {
  const scale = { min, max, step };
  const track = useRef<HTMLDivElement>(null);
  const thumbs = useRef<(HTMLSpanElement | null)[]>([]);
  const dragged = useRef<number | null>(null);
  const [held, setHeld] = useControlled<SliderValue>(value, defaultValue ?? min, onChange as (value: SliderValue) => void);

  const two = Array.isArray(held);
  const values = (two ? held : [held]).map((each) => snap(each, scale));
  const places = values.map((each) => fraction(each, scale));
  const [from, to] = two ? [places[0]!, places[1]!] : [0, places[0]!];

  /** Thumb `i` to `wanted`, never past the other one. */
  function set(i: number, wanted: number) {
    let next = snap(wanted, scale);
    if (two) next = i === 0 ? Math.min(next, values[1]!) : Math.max(next, values[0]!);
    if (next === values[i]) return;
    setHeld(two ? (values.with(i, next) as [number, number]) : next);
  }

  const under = (event: PointerEvent) => fromPointer(event.clientX, track.current!.getBoundingClientRect(), scale);

  function onPointerDown(event: PointerEvent) {
    event.preventDefault();
    const wanted = under(event);
    const i = two ? nearest(values as [number, number], wanted) : 0;
    dragged.current = i;
    set(i, wanted);
    thumbs.current[i]?.focus();
    track.current!.setPointerCapture(event.pointerId);
  }

  function onKeyDown(event: KeyboardEvent, i: number) {
    const next = keyed(values[i]!, event.key, scale);
    if (next === null) return;
    event.preventDefault();
    set(i, next);
  }

  // A touch the browser takes over (a scroll, a call) is cancelled, not lifted: that ends it too.
  const letGo = () => { dragged.current = null; };
  const drag = !disabled && {
    onPointerDown,
    onPointerMove: (event: PointerEvent) => dragged.current !== null && set(dragged.current, under(event)),
    onPointerUp: letGo,
    onPointerCancel: letGo,
  };

  return (
    <div className={cn('fui-slider', disabled && 'is-disabled')}>
      {!(hideLabel && hideValue) && (
        <div className="fui-slider__head">
          {!hideLabel && <span className="fui-slider__label">{label}</span>}
          {!hideValue && <output className="fui-slider__value">{values.map((each) => format(each)).join(' – ')}</output>}
        </div>
      )}
      <div ref={track} className="fui-slider__track" {...drag}>
        <span className="fui-slider__fill" style={{ left: percent(from), width: percent(to - from) }} />
        {values.map((each, i) => (
          <span
            key={i}
            ref={(thumb) => { thumbs.current[i] = thumb; }}
            className="fui-slider__thumb"
            role="slider"
            tabIndex={disabled ? -1 : 0}
            aria-label={two ? thumbNames[i] : label}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={each}
            aria-valuetext={format(each)}
            aria-disabled={disabled || undefined}
            style={{ left: percent(places[i]!) }}
            onKeyDown={disabled ? undefined : (event) => onKeyDown(event, i)}
          />
        ))}
      </div>
      {marks.length > 0 && (
        <div className="fui-slider__marks" aria-hidden="true">
          {marks.map((mark) => <span key={mark} style={{ left: percent(fraction(mark, scale)) }}>{format(mark)}</span>)}
        </div>
      )}
    </div>
  );
}

/** Two thumbs are told apart by which end they hold. */
const bothEnds = (label: string): [string, string] => [
  say('slider.lowest', `${label}, lowest`, { label }),
  say('slider.highest', `${label}, highest`, { label }),
];
