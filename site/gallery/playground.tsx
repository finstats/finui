import type { ReactNode, Ref } from 'react';
import { Card } from '@/components/ui/card';
import { Segmented } from '@/components/ui/segmented';
import { SettingRow } from '@/components/ui/setting-row';
import { Toggle } from '@/components/ui/toggle';
import { cn } from '@/lib/cn';
import type { Control, Options } from '@/gallery/meta';

/** The options a playground opens with: each choice at its first, each switch as it says. */
export const optionsOf = (controls: Control[]): Options =>
  Object.fromEntries(controls.map((c) => [c.key, c.choices ? c.choices[0]![0] : !!c.on]));

/** `options` with one control changed; a switch that goes on turns off those it excludes. */
export function changed(options: Options, control: Control, value: string | number | boolean): Options {
  const off = value === true ? control.excludes ?? [] : [];
  return { ...options, ...Object.fromEntries(off.map((key) => [key, false])), [control.key]: value };
}

interface SwitchProps {
  id: string;
  control: Control;
  value: string | number | boolean;
  onChange: (value: string | number | boolean) => void;
}

function Switch({ id, control, value, onChange }: SwitchProps) {
  const labelId = `${id}-label`;
  const { choices } = control;
  if (!choices) return <Toggle checked={!!value} aria-labelledby={labelId} onChange={onChange} />;

  // A few choices side by side; more than fit the panel, a list to open.
  if (choices.length <= 4) {
    const options = choices.map(([choice, label]) => ({ value: choice, label }));
    return <Segmented label={control.label} size="sm" options={options} value={value as string | number} onChange={onChange} />;
  }
  return (
    <select
      className="fui-field__input demo-play__select"
      aria-labelledby={labelId}
      value={String(value)}
      onChange={(e) => onChange(choices[e.currentTarget.selectedIndex]![0])}
    >
      {choices.map(([choice, label]) => <option key={choice} value={choice}>{label}</option>)}
    </select>
  );
}

interface PlaygroundProps {
  name: string;
  controls: Control[];
  options: Options;
  onOptions: (options: Options) => void;
  /** Where the example is drawn. */
  canvas?: Ref<HTMLDivElement>;
  /** The example, in its frames. */
  children: ReactNode;
}

/** An example and the switches that change it: switches turn its features on (one may turn others off), a choice picks
 *  between variants. Each is a setting row. */
export function Playground({ name, controls, options, onOptions, canvas, children }: PlaygroundProps) {
  return (
    <section className="demo-example demo-play wb-bench">
      <div className="wb-canvas" ref={canvas}>{children}</div>
      <Card title="Switches" className="demo-play__controls wb-panel" role="group" aria-label="What it does">
        <div className="fui-setting-row__rows">
          {controls.map((control) => {
            const id = `play-${name}-${control.key}`;
            return (
              <SettingRow
                key={control.key}
                id={id}
                label={control.label}
                className={cn('demo-play__control', control.choices && 'demo-play__control--choice')}
                data-control={control.key}
              >
                <Switch id={id} control={control} value={options[control.key]} onChange={(value) => onOptions(changed(options, control, value))} />
              </SettingRow>
            );
          })}
        </div>
      </Card>
    </section>
  );
}
