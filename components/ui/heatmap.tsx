// FinUI: heatmap. How busy each moment was, as a grid of cells from quiet to busy in steps of one colour (the hours of
// each day of the week, the days of a year), with its rows and columns named and a key from less to more.

import { useRef, type ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import { ChartFigure, compact, LabelAxis, TableTwin, useMarks, useWidth } from './chart';
import { labelStep, level } from './chart.plan';
import type { TipRow } from './tooltip';

export interface HeatmapProps {
  title?: string;
  /** A line under the title. */
  sub?: string;
  /** Its name for a screen reader when its title is shown elsewhere (a card's). */
  label?: string;
  rows: readonly string[];
  cols: readonly string[];
  /** One list a row, one value a column. */
  values: readonly (readonly number[])[];
  /** How a value is written. */
  format?: (value: number) => string;
  /** Name every nth column; without it, as many as there is room for. */
  every?: number;
  /** Spread across the whole width: the cells as wide as the room shared out, the columns named under them. */
  fill?: boolean;
  /** How tall a row is when it fills the width, in px. */
  rowHeight?: number;
  /** What a cell's tooltip says, instead of its value: a title and a line or two (plays, and the time watched). */
  read?: (row: number, col: number) => { title: ReactNode; rows: TipRow[] };
}

/** Room for the columns' names, in px. */
const HEADER = 16;
/** Between two cells that fill the width, in px. */
const GAP = 2;

/** How busy each moment was, as a grid. */
export function Heatmap({ title, sub, label, rows, cols, values, format = compact, every, fill, rowHeight = 20, read: readCell }: HeatmapProps) {
  const [box, width] = useWidth<HTMLDivElement>();
  const svg = useRef<SVGSVGElement>(null);

  const busiest = Math.max(0, ...values.flat());
  const heat = (value: number) => `var(--heat-${level(value, busiest)})`;

  const left = 8 + 7 * Math.max(0, ...rows.map((row) => row.length));
  // Square cells as large as the room allows, or, filling the width, as wide as it shares out and rowHeight tall. Either
  // way 2 px of the ground part a cell from the next.
  const square = Math.max(6, Math.min(26, Math.floor((width - left) / cols.length)));
  const cellW = fill ? Math.max(1, (width - left - GAP * (cols.length - 1)) / cols.length) : square - GAP;
  const cellH = fill ? rowHeight : square - GAP;
  const top = fill ? 4 : HEADER;
  const cellX = (col: number) => left + col * (cellW + GAP) + (fill ? 0 : 1);
  const cellY = (row: number) => top + row * (cellH + GAP) + (fill ? 0 : 1);
  const plotWidth = fill ? width : left + square * cols.length;
  const gridBottom = top + rows.length * (cellH + GAP) - GAP;
  const plotHeight = fill ? gridBottom + 20 : HEADER + square * rows.length;
  const colAt = (x: number) => Math.floor((x - left) / (cellW + GAP));
  const rowAt = (y: number) => Math.floor((y - top) / (cellH + GAP));

  const name = title || label || say('heatmap.name', 'A heatmap');
  const { active, target } = useMarks({
    count: rows.length * cols.length,
    across: cols.length,
    label: say('heatmap.aria', `${name}: the busiest ${format(busiest)}`, { title: name, busiest: format(busiest) }),
    indexAt: (event) => {
      const plot = svg.current!.getBoundingClientRect();
      const col = colAt(event.clientX - plot.left);
      const row = rowAt(event.clientY - plot.top);
      const inside = col >= 0 && row >= 0 && col < cols.length && row < rows.length;
      return inside ? row * cols.length + col : -1;
    },
    read: (i) => {
      const row = Math.floor(i / cols.length), col = i % cols.length;
      const value = values[row]![col]!;
      const plot = svg.current!.getBoundingClientRect();
      const top = plot.top + cellY(row);
      const mark = { left: plot.left + cellX(col), top, width: cellW, bottom: top + cellH };
      if (readCell) return { mark, ...readCell(row, col) };
      return { mark, title: `${rows[row]} ${cols[col]}`, rows: [{ color: heat(value), value: format(value), label: '' }] };
    },
  });

  return (
    <ChartFigure
      title={title}
      sub={sub}
      table={
        <TableTwin
          caption={title || say('heatmap.caption', 'How busy')}
          head={['', ...cols]}
          rows={rows.map((row, i) => [row, ...values[i]!.map((value) => format(value))])}
        />
      }
    >
      <div className="fui-heatmap__wrap">
        <div ref={box} className="fui-heatmap__box fui-chart__target" {...target}>
          <svg
            ref={svg}
            className="fui-chart__plot fui-heatmap__svg"
            width={plotWidth}
            height={plotHeight}
            viewBox={`0 0 ${plotWidth} ${plotHeight}`}
            aria-hidden="true"
          >
            {rows.map((row, i) => (
              <text key={i} className="fui-chart__tick" x={left - 6} y={cellY(i) + cellH / 2 + 3.5} textAnchor="end">{row}</text>
            ))}
            <LabelAxis
              labels={cols}
              x={(i) => cellX(i) + cellW / 2}
              y={fill ? gridBottom + 15 : 11}
              step={every || labelStep(cols.length, width - left, 34)}
            />
            {rows.map((_, row) => cols.map((__, col) => {
              const i = row * cols.length + col;
              return (
                <rect
                  key={i}
                  className={cn('fui-heatmap__cell', i === active && 'is-on')}
                  x={cellX(col)}
                  y={cellY(row)}
                  width={cellW}
                  height={cellH}
                  rx={fill ? 3 : 2}
                  style={{ fill: heat(values[row]![col]!) }}
                />
              );
            }))}
          </svg>
        </div>
        <div className="fui-heatmap__key" aria-hidden="true">
          <span>{say('heatmap.less', 'Less')}</span>
          {[0, 1, 2, 3, 4, 5, 6].map((step) => (
            <span key={step} className="fui-heatmap__swatch" style={{ background: `var(--heat-${step})` }} />
          ))}
          <span>{say('heatmap.more', 'More')}</span>
        </div>
      </div>
    </ChartFigure>
  );
}
