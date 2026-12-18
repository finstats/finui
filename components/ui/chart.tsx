// FinUI: chart. What every FinUI chart shares: a figure with its title, a legend once there are two series (the key
// beside the words, never the words in the series' colour), the same numbers as a table for screen readers, a series'
// colour by its place (four at most: a fifth folds into Other), drawing at the width it is given, and a tooltip that a
// pointer and the arrow keys both reach. The app draws that tooltip: one <Tooltip /> for the whole page.

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode, type RefObject } from 'react';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import { compact, round2 } from './chart.plan';
import { hideTip, showTip, TipRows, tipShown, type TipRow, type TooltipMark } from './tooltip';

export { compact };

export interface Series {
  name: string;
  /** One per category or moment; a missing one is 0. */
  values: readonly number[];
  /** A token of its own (a total that is nobody's, say). Without one it has its place's. */
  colour?: string;
}

/** A series' colour, by its place. A chart shows at most four: the rest are folded into Other before they get here. */
export const tone = (i: number): string => `var(--series-${(i % 4) + 1})`;

/** Series folded to four: the fourth and on become Other. */
export function foldSeries(series: readonly Series[], other = say('chart.other', 'Other')): readonly Series[] {
  if (series.length <= 4) return series;
  const rest = series.slice(3);
  const sums = rest[0]!.values.map((_, i) => rest.reduce((sum, { values }) => sum + (values[i] || 0), 0));
  return [...series.slice(0, 3), { name: other, values: sums }];
}

export interface LegendItem {
  name: string;
  value?: ReactNode;
  /** Without one it has its place's. */
  colour?: string;
}

/** The key: a swatch of each series' colour beside its name in the text's own colour, and its value when given. */
export function Legend({ items }: { items: readonly LegendItem[] }) {
  return (
    <ul className="fui-chart__legend">
      {items.map(({ name, value, colour }, i) => (
        <li key={i}>
          <span className="fui-chart__key" aria-hidden="true" style={{ background: colour || tone(i) }} />
          <span>{name}</span>
          {value != null && <span className="fui-chart__legend-value">{value}</span>}
        </li>
      ))}
    </ul>
  );
}

export interface TableTwinProps {
  caption: string;
  /** The columns' names. */
  head: readonly string[];
  /** The cells, the first of each row its name. */
  rows: readonly (readonly string[])[];
}

/** The numbers as a table, for whoever cannot see the chart. */
export function TableTwin({ caption, head, rows }: TableTwinProps) {
  return (
    <table className="sr-only">
      <caption>{caption}</caption>
      <thead>
        <tr>{head.map((name, i) => <th key={i} scope="col">{name}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map(([name, ...cells], i) => (
          <tr key={i}>
            <th scope="row">{name}</th>
            {cells.map((cell, k) => <td key={k}>{cell}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export interface ChartFigureProps {
  title?: ReactNode;
  /** A line under the title. */
  sub?: ReactNode;
  legend?: ReactNode;
  /** The same numbers as a <TableTwin>. */
  table?: ReactNode;
  className?: string;
  /** The plot. */
  children: ReactNode;
}

/** A chart's figure: its title (and a line under it), the legend, the plot, the table twin. */
export function ChartFigure({ title, sub, legend, table, className, children }: ChartFigureProps) {
  return (
    <figure className={cn('fui-chart', className)}>
      {(title || sub) && (
        <figcaption className="fui-chart__head">
          {title && <span className="fui-chart__title">{title}</span>}
          {sub && <span className="fui-chart__sub">{sub}</span>}
        </figcaption>
      )}
      {legend}
      {children}
      {table}
    </figure>
  );
}

// ---------------------------------------------------------------- the axes

/** The room the values up the side need. */
export const axisWidth = (ticks: readonly number[], format: (n: number) => string): number =>
  Math.max(28, 8 + 7 * Math.max(...ticks.map((tick) => format(tick).length)));

export interface ValueAxisProps {
  ticks: readonly number[];
  /** A value's place down the plot. */
  y: (value: number) => number;
  left: number;
  right: number;
  format: (value: number) => string;
}

/** The values up the side, with a line across the plot at each. */
export function ValueAxis({ ticks, y, left, right, format }: ValueAxisProps) {
  return (
    <>
      {ticks.map((tick) => (
        <line
          key={tick}
          className={tick ? 'fui-chart__grid' : 'fui-chart__axis'}
          x1={left}
          x2={right}
          y1={round2(y(tick))}
          y2={round2(y(tick))}
        />
      ))}
      {ticks.map((tick) => (
        <text key={tick} className="fui-chart__tick" x={left - 6} y={round2(y(tick)) + 3.5} textAnchor="end">{format(tick)}</text>
      ))}
    </>
  );
}

export interface LabelAxisProps {
  labels: readonly string[];
  /** A label's place along the plot, by its index. */
  x: (index: number) => number;
  y: number;
  /** Only every nth is written: labelStep(). */
  step: number;
  /** The first starts at its place and the last ends there, instead of both standing in the middle of it. */
  flush?: boolean;
}

/** The names along the bottom (or the top), as many as there is room for. */
export function LabelAxis({ labels, x, y, step, flush }: LabelAxisProps) {
  const anchor = (i: number) => {
    if (flush && i === 0) return 'start';
    return flush && i === labels.length - 1 ? 'end' : 'middle';
  };
  return labels.map((label, i) => i % step === 0 && (
    <text key={i} className="fui-chart__tick" x={round2(x(i))} y={y} textAnchor={anchor(i)}>{label}</text>
  ));
}

// ---------------------------------------------------------------- the width, and reading the marks

/** The width of the element the ref is on, in whole px, kept as it changes. `fallback` stands in where it has none yet. */
export function useWidth<E extends HTMLElement>(fallback = 560): [ref: RefObject<E | null>, width: number] {
  const ref = useRef<E>(null);
  const [width, setWidth] = useState(fallback);

  useLayoutEffect(() => {
    const box = ref.current;
    if (!box) return;
    // Folded away it has no width, and too little to draw in: it keeps the drawing it had.
    const measure = (px: number) => { if (px >= 40) setWidth(Math.round(px)); };
    measure(box.clientWidth);
    const observer = new ResizeObserver(([entry]) => measure(entry!.contentRect.width));
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  return [ref, width];
}

/** What the tooltip says of one mark, and where the mark is in the window. */
export interface Reading {
  mark: TooltipMark;
  title: ReactNode;
  rows: TipRow[];
  /** All of them together. */
  total?: TipRow;
}

export interface Marks {
  /** How many there are to move between. */
  count: number;
  /** The plot, said in words. */
  label: string;
  /** The mark under the pointer, or a number that is none. */
  indexAt: (event: PointerEvent<HTMLElement>) => number;
  read: (index: number) => Reading;
  /** A grid this many marks across: up and down move a row, and it is read from its first mark. */
  across?: number;
}

/** Marks along a plot that a pointer and the arrow keys move a tooltip between. `target` goes on the plot's HTML box,
 *  which becomes one tab stop named by `label`; `active` is the mark being read, −1 for none. */
export function useMarks({ count, label, indexAt, read, across }: Marks) {
  const [at, setAt] = useState(-1);
  const reading = useRef(false);
  const active = at < count ? at : -1;

  const show = (index: number) => {
    if (!count) return;
    const next = Math.max(0, Math.min(count - 1, index));
    const { mark, ...said } = read(next);
    setAt(next);
    reading.current = true;
    showTip(mark, <TipRows {...said} />);
  };
  const leave = () => {
    setAt(-1);
    reading.current = false;
    hideTip();
  };

  // A chart taken away while it is read takes its tooltip with it.
  useEffect(() => () => { if (reading.current) hideTip(); }, []);

  const target = {
    tabIndex: 0,
    role: 'img',
    'aria-label': label,
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      const index = indexAt(event);
      // A scroll hides the tooltip; the next move over the same mark brings it back.
      if (index >= 0 && (index !== active || !tipShown())) show(index);
    },
    onPointerLeave: leave,
    onBlur: leave,
    onFocus: () => show(active >= 0 ? active : across ? 0 : count - 1),
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      const down = across ? { ArrowDown: across, ArrowUp: -across }[event.key] : undefined;
      if (down !== undefined) {
        // A row up or down, and nowhere past the first row or the last.
        event.preventDefault();
        if (active + down >= 0 && active + down < count) show(active + down);
        return;
      }
      const next = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: count - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      show(next);
    },
  };
  return { active, target };
}
