import { ThemeSwitch } from '@/components/ui/theme-switch';
import type { Meta } from './meta';

export const meta: Meta = {
  name: 'theme-switch',
  purpose: 'Chooses the theme: light, the device’s, or dark.',
  use: 'Once, where the app keeps its own controls (the sidebar). onChange stores the choice; the app applies it.',
  avoid: 'Two of them on a page. A theme switch inside a theme frame of the gallery: it changes the whole page.',
  variants: ['light', 'device', 'dark'],
  states: ['dragging', 'a new icon moves in (not with reduced motion)'],
  a11y: 'role="slider" with aria-valuetext ("Dark"); arrows, Home and End move it; it is in the tab order.',
  props: {
    ThemeSwitch: {
      value: "'light' | 'device' | 'dark'",
      onChange: '(theme) => …',
      defaultValue: 'The theme to begin with, for a switch that holds its own state',
    },
  },
  playground: {
    controls: [{ key: 'value', label: 'Set to', choices: [['device', 'Device'], ['light', 'Light'], ['dark', 'Dark']] }],
    render: ({ value }) => <div className="fui-theme-switch__demo"><ThemeSwitch key={value} defaultValue={value} /></div>,
  },
};
