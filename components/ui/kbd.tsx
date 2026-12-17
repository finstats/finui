import { Fragment } from 'react';

export interface KbdProps {
  /** "Ctrl+K", or the keys one by one. */
  shortcut: string | string[];
  /** Written a Mac's way; by default as the browser's own computer does. */
  mac?: boolean;
}

const MAC: Record<string, string> = { Ctrl: '⌘', Control: '⌘', Alt: '⌥', Option: '⌥', Shift: '⇧', Enter: '↩', Backspace: '⌫' };
const onMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || '');

/** A keyboard shortcut written as keys, each in its own cap. On a Mac the modifiers are written as its keyboard prints them. */
export function Kbd({ shortcut, mac = onMac() }: KbdProps) {
  const keys = typeof shortcut === 'string' ? shortcut.split('+').map((key) => key.trim()).filter(Boolean) : shortcut;

  return (
    <span className="fui-kbd">
      {keys.map((key, i) => (
        <Fragment key={key}>
          {i > 0 && !mac && <span className="fui-kbd__plus" aria-hidden="true">+</span>}
          <kbd className="fui-kbd__key">{mac ? (MAC[key] ?? key) : key}</kbd>
        </Fragment>
      ))}
    </span>
  );
}
