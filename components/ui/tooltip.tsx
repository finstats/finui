import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { createStore } from '../../lib/store';

/** Where the mark it belongs to is in the window: its DOMRect, or a part of one. */
export type TooltipMark = Pick<DOMRect, 'left' | 'top' | 'bottom' | 'width'>;

const tip = createStore<{ mark: TooltipMark; content: ReactNode; shown: boolean } | null>(null);

/** Show `content` beside `mark`, in place of whatever was shown. Drawn by the app's one <Tooltip />. */
export function showTip(mark: TooltipMark, content: ReactNode) {
  tip.set({ mark, content, shown: true });
}

export function hideTip() {
  const now = tip.get();
  if (now?.shown) tip.set({ ...now, shown: false });
}

/** Is a tooltip on screen? Anything may have hidden it since it was shown: a scroll hides every one. */
export const tipShown = () => !!tip.get()?.shown;

/**
 * The page's one floating box, beside whatever the pointer or the keyboard is on: a chart's column, a dot on a map.
 * An app draws it once, anywhere, and showTip() fills it.
 */
export function Tooltip() {
  const now = tip.use();
  const box = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    window.addEventListener('scroll', hideTip, { passive: true });
    return () => window.removeEventListener('scroll', hideTip);
  }, []);

  // Above its mark, under it when there is no room, and inside the window either way.
  useLayoutEffect(() => {
    if (!now?.shown || !box.current) return;
    const { mark } = now;
    const { offsetWidth: width, offsetHeight: height } = box.current;
    const above = mark.top - height - 8;
    const x = Math.max(8, Math.min(mark.left + mark.width / 2 - width / 2, window.innerWidth - width - 8));
    const y = above < 8 ? mark.bottom + 8 : above;
    box.current.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  }, [now]);

  if (!now) return null;
  return createPortal(
    <div ref={box} className="fui-tooltip" role="tooltip" hidden={!now.shown}>{now.content}</div>,
    document.body,
  );
}

export interface TipRow {
  value: ReactNode;
  label: ReactNode;
  /** The colour of its mark in the chart. */
  color?: string;
}

export interface TipRowsProps {
  title: ReactNode;
  rows: TipRow[];
  /** A line above the rows, for all of them. */
  total?: TipRow | null;
}

/** A title and the numbers under it, each with its colour: what most charts show in a tooltip. */
export function TipRows({ title, rows, total }: TipRowsProps) {
  return (
    <div>
      <div className="fui-tooltip__title">{title}</div>
      {total && <TipLine {...total} />}
      {rows.map((row, i) => <TipLine key={i} {...row} />)}
    </div>
  );
}

function TipLine({ value, label, color }: TipRow) {
  return (
    <div className="fui-tooltip__row">
      <span className="fui-tooltip__key" style={color ? { background: color } : undefined} />
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}
