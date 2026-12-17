// FinUI: bar-chart. Amounts per category as columns from one baseline (stacked when there are several series) with
// round steps up the side, thin columns with a rounded end at the top and a gap between stacked parts, a tooltip per
// column and the same numbers as a table.

import { useRef } from 'react';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import {
  axisWidth, ChartFigure, compact, foldSeries, LabelAxis, Legend, TableTwin, tone, useMarks, useWidth, ValueAxis,
  type Series,
} from './chart';
import { labelStep, linear, niceTicks, round2, stack } from './chart.plan';

export interface BarChartProps {
  title?: string;
  /** A line under the title. */
  sub?: string;
  /** The columns' names. */
  categories: readonly string[];
  /** Four at most; a fifth folds into Other. Several are stacked. */
  series: readonly Series[];
  /** How a value is written. */
  format?: (value: number) => string;
  /** In px. */
  height?: number;
}

/** Amounts per category, as columns. */
export function BarChart({ title, sub, categories, series, format = compact, height = 220 }: BarChartProps) {
  const [box, width] = useWidth<HTMLDivElement>();
  const svg = useRef<SVGSVGElement>(null);

  const shown = foldSeries(series);
  const stacked = shown.length > 1;
  const stacks = stack(shown.map(({ values }) => values));
  const totals = categories.map((_, i) => shown.reduce((sum, { values }) => sum + (values[i] || 0), 0));
  const highest = Math.max(...totals, 0);

  const whole = shown.every(({ values }) => values.every((v) => Number.isInteger(v || 0)));
  const ticks = niceTicks(0, highest, 4, { whole });
  const left = axisWidth(ticks, format), right = width - 4, top = 8, bottom = height - 22;
  const y = linear([0, ticks[ticks.length - 1]!], [bottom, top]);
  const band = (right - left) / Math.max(1, categories.length);
  const barWidth = Math.max(2, Math.min(24, band * 0.62));

  const name = title || say('bar_chart.name', 'A bar chart');
  const count = categories.length;
  const said = `${name}: ${count} ${count === 1 ? 'column' : 'columns'}, the highest ${format(highest)}`;
  const { active, target } = useMarks({
    count,
    label: say('bar_chart.aria', said, { title: name, count, highest: format(highest) }),
    indexAt: (event) => Math.floor((event.clientX - svg.current!.getBoundingClientRect().left - left) / band),
    read: (i) => {
      const plot = svg.current!.getBoundingClientRect();
      const tip = plot.top + y(totals[i]!);
      return {
        mark: { left: plot.left + left + i * band, top: tip, width: band, bottom: tip },
        title: categories[i],
        rows: shown.map(({ name: label, values }, k) => ({ color: tone(k), value: format(values[i] || 0), label })),
        total: stacked ? { value: format(totals[i]!), label: say('chart.in_all', 'in all') } : undefined,
      };
    },
  });

  return (
    <ChartFigure
      title={title}
      sub={sub}
      legend={stacked && <Legend items={shown.map((one) => ({ name: one.name }))} />}
      table={
        <TableTwin
          caption={title || say('chart.numbers', 'The numbers')}
          head={['', ...shown.map((one) => one.name), ...(stacked ? [say('chart.total', 'Total')] : [])]}
          rows={categories.map((category, i) => [
            category,
            ...shown.map(({ values }) => format(values[i] || 0)),
            ...(stacked ? [format(totals[i]!)] : []),
          ])}
        />
      }
    >
      <div ref={box} className="fui-bar-chart__box fui-chart__target" {...target}>
        <svg
          ref={svg}
          className={cn('fui-chart__plot', active >= 0 && 'is-pointing')}
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          aria-hidden="true"
        >
          <ValueAxis ticks={ticks} y={y} left={left} right={right} format={format} />
          <LabelAxis
            labels={categories}
            x={(i) => left + (i + 0.5) * band}
            y={height - 6}
            step={labelStep(count, right - left, 46)}
          />
          {categories.map((_, i) => (
            <g key={i} className="fui-chart__bar-group">
              {stacks.map((parts, k) => {
                const { from, to } = parts[i] ?? { from: 0, to: 0 };
                if (to <= from) return null;
                const topmost = !stacks.slice(k + 1).some((above) => above[i] && above[i].to > above[i].from);
                // A 2 px gap of the ground between stacked parts: each above the first stops short of the one under it.
                const base = y(from) - (from > 0 ? 2 : 0);
                return (
                  <path
                    key={k}
                    className={cn('fui-chart__bar', i === active && 'is-on')}
                    d={column(left + i * band + (band - barWidth) / 2, base, y(to), barWidth, topmost)}
                    style={{ fill: tone(k) }}
                  />
                );
              })}
            </g>
          ))}
        </svg>
      </div>
    </ChartFigure>
  );
}

/** A column's part from `y0` to `y1`, its top corners rounded when it is the top of its stack. */
function column(x: number, y0: number, y1: number, width: number, rounded: boolean): string {
  const top = Math.min(y0, y1), bottom = Math.max(y0, y1);
  const r = rounded ? Math.min(4, width / 2, bottom - top) : 0;
  const [x0, x1, yTop, yBottom] = [x, x + width, top, bottom].map(round2);
  if (!r) return `M${x0} ${yBottom}V${yTop}H${x1}V${yBottom}Z`;

  const shoulder = round2(top + r);
  return `M${x0} ${yBottom}V${shoulder}Q${x0} ${yTop} ${round2(x + r)} ${yTop}`
    + `H${round2(x + width - r)}Q${x1} ${yTop} ${x1} ${shoulder}V${yBottom}Z`;
}
