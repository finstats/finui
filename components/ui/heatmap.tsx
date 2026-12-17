// FinUI: heatmap. How busy each moment was, as a grid of cells from quiet to busy in steps of one colour (the hours of
// each day of the week, the days of a year), with its rows and columns named and a key from less to more.

import { useRef } from 'react';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import { ChartFigure, compact, LabelAxis, TableTwin, useMarks, useWidth } from './chart';
import { labelStep, level } from './chart.plan';

export interface HeatmapProps {
  title?: string;
  /** A line under the title. */
  sub?: string;
  rows: readonly string[];
  cols: readonly string[];
  /** One list a row, one value a column. */
  values: readonly (readonly number[])[];
  /** How a value is written. */
  format?: (value: number) => string;
  /** Name every nth column; without it, as many as there is room for. */
  every?: number;
}

/** Room for the columns' names, in px. */
const HEADER = 16;

/** How busy each moment was, as a grid. */
export function Heatmap({ title, sub, rows, cols, values, format = compact, every }: HeatmapProps) {
  const [box, width] = useWidth<HTMLDivElement>();
  const svg = useRef<SVGSVGElement>(null);

  const busiest = Math.max(0, ...values.flat());
  const heat = (value: number) => `var(--heat-${level(value, busiest)})`;

  const left = 8 + 7 * Math.max(0, ...rows.map((row) => row.length));
  const cell = Math.max(6, Math.min(26, Math.floor((width - left) / cols.length)));
  // Each cell stands 1 px inside its place, so 2 px of the ground part it from the next.
  const cellX = (col: number) => left + col * cell + 1;
  const cellY = (row: number) => HEADER + row * cell + 1;
  const plotWidth = left + cell * cols.length, plotHeight = HEADER + cell * rows.length;

  const name = title || say('heatmap.name', 'A heatmap');
  const { active, target } = useMarks({
    count: rows.length * cols.length,
    label: say('heatmap.aria', `${name}: the busiest ${format(busiest)}`, { title: name, busiest: format(busiest) }),
    indexAt: (event) => {
      const plot = svg.current!.getBoundingClientRect();
      const col = Math.floor((event.clientX - plot.left - left) / cell);
      const row = Math.floor((event.clientY - plot.top - HEADER) / cell);
      const inside = col >= 0 && row >= 0 && col < cols.length && row < rows.length;
      return inside ? row * cols.length + col : -1;
    },
    read: (i) => {
      const row = Math.floor(i / cols.length), col = i % cols.length;
      const value = values[row]![col]!;
      const plot = svg.current!.getBoundingClientRect();
      const top = plot.top + cellY(row);
      return {
        mark: { left: plot.left + cellX(col), top, width: cell - 2, bottom: top + cell - 2 },
        title: `${rows[row]} ${cols[col]}`,
        rows: [{ color: heat(value), value: format(value), label: '' }],
      };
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
              <text key={i} className="fui-chart__tick" x={left - 6} y={HEADER + (i + 0.5) * cell + 3.5} textAnchor="end">{row}</text>
            ))}
            <LabelAxis labels={cols} x={(i) => left + (i + 0.5) * cell} y={11} step={every || labelStep(cols.length, width - left, 34)} />
            {rows.map((_, row) => cols.map((__, col) => {
              const i = row * cols.length + col;
              return (
                <rect
                  key={i}
                  className={cn('fui-heatmap__cell', i === active && 'is-on')}
                  x={cellX(col)}
                  y={cellY(row)}
                  width={cell - 2}
                  height={cell - 2}
                  rx={2}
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
