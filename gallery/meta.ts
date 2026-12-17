// What the gallery (and the docs) say of a component: what it is for and not for, its looks, its states, how it is used
// without a mouse or a screen, and the switches of its example. A component's own file holds none of it.

import type { ReactNode } from 'react';

export type Options = Record<string, any>;

export interface Control {
  key: string;
  label: string;
  /** A choice between these; without them the control is a switch. */
  choices?: [value: string | number, label: string][];
  /** A switch that starts on. */
  on?: boolean;
  /** Switches this one turns off as it goes on: the two make no sense together. */
  excludes?: string[];
}

export interface Meta {
  /** The component's name in registry.json, and its file's: 'stat-tile'. */
  name: string;
  purpose: string;
  use: string;
  avoid: string;
  variants: string[];
  states: string[];
  a11y: string;
  /** Each exported component (or function) and what its props do: { Button: { variant: '…' } }. */
  props: Record<string, Record<string, string>>;
  playground: { controls: Control[]; render: (options: Options) => ReactNode };
}
