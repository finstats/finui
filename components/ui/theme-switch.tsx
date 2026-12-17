import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { arrowStep } from '../../lib/arrow-step';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import type { IconName } from '../../lib/icons';
import { useControlled } from '../../lib/use-controlled';
import { Icon } from './icon';

export type Theme = 'light' | 'device' | 'dark';

export interface ThemeSwitchProps {
  value?: Theme;
  /** The theme to begin with, for a switch that holds its own state. */
  defaultValue?: Theme;
  /** Which theme is kept, and where, is the app's: it is told the choice, and applies it. */
  onChange?: (theme: Theme) => void;
}

/** Left to right: Device sits in the middle, the one that is neither. */
const STOPS: Theme[] = ['light', 'device', 'dark'];
const ICONS: Record<Theme, IconName> = { light: 'sun', device: 'monitor', dark: 'moon' };
const nameOf = (theme: Theme) => ({
  light: say('theme_switch.light', 'Light'),
  device: say('theme_switch.device', 'Device'),
  dark: say('theme_switch.dark', 'Dark'),
})[theme];

const between = (n: number, max: number) => Math.max(0, Math.min(max, n));

interface Drag {
  /** Where the pointer went down, where the knob was then, and how far it can go. */
  x: number;
  from: number;
  max: number;
}

/**
 * Light · Device · Dark as one switch with three stops: a click on a third of it, a drag of the knob or the arrow keys pick
 * one, and the knob carries the icon of what is chosen. A slider to assistive technology: "Theme: Dark".
 */
export function ThemeSwitch({ value, defaultValue = 'device', onChange }: ThemeSwitchProps) {
  const track = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLSpanElement>(null);
  const drag = useRef<Drag | null>(null);
  const [theme, setTheme] = useControlled(value, defaultValue, onChange);
  // How far the knob has been pulled, in px; null while it is not being dragged.
  const [pulled, setPulled] = useState<number | null>(null);
  // The icon moves in once something was chosen, not as the page is drawn.
  const [moved, setMoved] = useState(false);

  const at = Math.max(0, STOPS.indexOf(theme));
  const name = nameOf(STOPS[at]!);
  const icon = ICONS[STOPS[at]!];

  function choose(stop: number) {
    const next = between(stop, 2);
    if (next === at) return;
    setMoved(true);
    setTheme(STOPS[next]!);
  }

  /** The stop a place on the track belongs to. */
  function stopAt(x: number) {
    const { left, width } = track.current!.getBoundingClientRect();
    return between(Math.floor(((x - left) / width) * 3), 2);
  }

  function onPointerDown(event: PointerEvent) {
    if (event.button !== 0) return;
    const box = track.current!.getBoundingClientRect();
    const grip = knob.current!.getBoundingClientRect();
    // The track's border and the knob's inset are a pixel each.
    drag.current = { x: event.clientX, from: grip.left - box.left - 2, max: box.width - grip.width - 4 };
    track.current!.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: PointerEvent) {
    if (!drag.current) return;
    const { x, from, max } = drag.current;
    const distance = event.clientX - x;
    // A hand that shakes is not a drag.
    if (pulled === null && Math.abs(distance) < 3) return;
    setPulled(between(from + distance, max));
  }

  function letGo() {
    drag.current = null;
    setPulled(null);
  }

  /** A press picks the third it was on; a dragged knob lands on the stop it is nearest to. */
  function onPointerUp(event: PointerEvent) {
    if (!drag.current) return;
    const grip = knob.current!.getBoundingClientRect();
    choose(stopAt(pulled === null ? event.clientX : grip.left + grip.width / 2));
    letGo();
  }

  function onKeyDown(event: KeyboardEvent) {
    const step = arrowStep(event.key);
    if (step) choose(at + step);
    else if (event.key === 'Home') choose(0);
    else if (event.key === 'End') choose(2);
    else return;
    event.preventDefault();
  }

  return (
    <div
      ref={track}
      className={cn('fui-theme-switch', pulled !== null && 'is-dragging')}
      role="slider"
      tabIndex={0}
      title={say('theme_switch.title', `Theme: ${name}`, { name })}
      aria-label={say('theme_switch.label', 'Theme')}
      aria-valuemin={0}
      aria-valuemax={2}
      aria-valuenow={at}
      aria-valuetext={name}
      aria-orientation="horizontal"
      data-at={at}
      style={{ '--at': at } as CSSProperties}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={letGo}
      onKeyDown={onKeyDown}
    >
      <span className="fui-theme-switch__marks" aria-hidden="true">
        {STOPS.map((stop) => <span key={stop} className="fui-theme-switch__mark" />)}
      </span>
      <span
        ref={knob}
        className="fui-theme-switch__knob"
        data-icon={icon}
        style={{ translate: pulled === null ? undefined : `${pulled.toFixed(1)}px 0` }}
      >
        <Icon key={icon} name={icon} size={13} className={cn('fui-theme-switch__icon', moved && 'is-in')} />
      </span>
    </div>
  );
}
