// FinUI: line-chart. A measure over time as a 2 px line (a wash of its colour under it when there is one series) with
// round steps up the side, a dot ringed in the ground at the end, and a crosshair that a pointer and the arrow keys move
// along, the tooltip saying every series at that moment. A limit is a dashed line in the critical colour, named at its
// left end, that the axis always reaches, and a line that goes past it is drawn in that colour above it; marks are
// moments shaded the plot's height in a status colour (when a limit was hit, when something was held back), named in
// the legend and the tooltip.

import { useId, useRef } from 'react';
import { say } from '../../lib/i18n';
import {
  axisWidth, ChartFigure, compact, foldSeries, LabelAxis, Legend, TableTwin, tone, useMarks, useWidth, ValueAxis,
  type LegendItem, type Series,
} from './chart';
import { labelStep, linear, linePath, niceTicks, round2, runs, type Point } from './chart.plan';

export interface LineMark {
  name: string;
  tone?: 'critical' | 'warning';
  /** One per moment: it happened where this is above 0. */
  values: readonly number[];
}

export interface LineChartProps {
  title?: string;
  /** A line under the title. */
  sub?: string;
  /** The moments' names, oldest first. */
  labels: readonly string[];
  /** Four at most; a fifth folds into Other. */
  series: readonly Series[];
  /** How a value is written. */
  format?: (value: number) => string;
  /** The wash under the lines: on when there is one series, unless said. */
  area?: boolean;
  /** In px. */
  height?: number;
  /** A line the axis always reaches. What goes past it is drawn in the critical colour. */
  limit?: { value: number; label?: string };
  /** Moments when something happened, shaded. */
  marks?: readonly LineMark[];
}

const CRITICAL = 'var(--critical)';
const markColour = (mark: LineMark) => (mark.tone === 'critical' ? CRITICAL : 'var(--warning)');

/** A measure over time, as a line. */
export function LineChart({ title, sub, labels, series, format = compact, area, height = 220, limit, marks = [] }: LineChartProps) {
  const [box, width] = useWidth<HTMLDivElement>();
  const svg = useRef<SVGSVGElement>(null);
  const clip = `fui-line-chart-over-${useId()}`;

  const lines = foldSeries(series).map((one, k) => ({ ...one, colour: one.colour || tone(k) }));
  const wash = area ?? lines.length === 1;
  const limitLabel = limit && (limit.label || say('line_chart.limit', 'Limit'));
  const limitName = limit && `${limitLabel} (${format(limit.value)})`;

  // The axis reaches the limit even when nothing has come near it, and goes past it when something did.
  const highest = Math.max(0, ...lines.flatMap(({ values }) => values), limit?.value ?? 0);
  const whole = lines.every(({ values }) => values.every((v) => Number.isInteger(v || 0))) && Number.isInteger(limit?.value ?? 0);
  const ticks = niceTicks(0, highest, 4, { whole });
  const left = axisWidth(ticks, format), right = width - 10, top = 10, bottom = height - 22;
  const last = labels.length - 1;
  const y = linear([0, ticks[ticks.length - 1]!], [bottom, top]);
  const x = linear([0, Math.max(1, last)], [left, right]);

  const name = title || say('line_chart.name', 'A line chart');
  const { active, target } = useMarks({
    count: labels.length,
    label: say('line_chart.aria', `${name}: ${labels[0]} to ${labels[last]}`, { title: name, from: labels[0], to: labels[last] }),
    indexAt: (event) => {
      const along = event.clientX - svg.current!.getBoundingClientRect().left - left;
      return Math.round((along / Math.max(1, right - left)) * last);
    },
    read: (i) => {
      const plot = svg.current!.getBoundingClientRect();
      const tip = plot.top + y(Math.max(...lines.map(({ values }) => values[i] || 0)));
      const happened = marks.filter((mark) => mark.values[i]! > 0);
      return {
        mark: { left: plot.left + x(i) - 1, top: tip, width: 2, bottom: tip },
        title: labels[i],
        rows: [
          ...lines.map((line) => ({ color: line.colour, value: format(line.values[i] || 0), label: line.name })),
          ...happened.map((mark) => ({ color: markColour(mark), value: format(mark.values[i]!), label: mark.name })),
          ...(limit ? [{ color: CRITICAL, value: format(limit.value), label: limitLabel }] : []),
        ],
      };
    },
  });

  // With a limit or marks, the legend names the line too, so every key says what it is.
  const keys: LegendItem[] = [
    ...(lines.length > 1 || limit || marks.length ? lines.map((line) => ({ name: line.name, colour: line.colour })) : []),
    ...(limitName ? [{ name: limitName, colour: CRITICAL }] : []),
    ...marks.map((mark) => ({ name: mark.name, colour: markColour(mark) })),
  ];

  return (
    <ChartFigure
      title={title}
      sub={sub}
      legend={keys.length > 0 && <Legend items={keys} />}
      table={
        <TableTwin
          caption={title || say('chart.numbers', 'The numbers')}
          head={['', ...lines.map((line) => line.name), ...marks.map((mark) => mark.name), ...(limitName ? [limitName] : [])]}
          rows={labels.map((label, i) => [
            label,
            ...lines.map(({ values }) => format(values[i] || 0)),
            ...marks.map(({ values }) => format(values[i] || 0)),
            ...(limit ? [format(limit.value)] : []),
          ])}
        />
      }
    >
      <div ref={box} className="fui-line-chart__box fui-chart__target" {...target}>
        <svg ref={svg} className="fui-chart__plot" width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
          {limit && (
            <defs>
              <clipPath id={clip}>
                <rect x={left - 6} y={0} width={right - left + 12} height={Math.max(0, round2(y(limit.value)))} />
              </clipPath>
            </defs>
          )}
          {marks.map((mark, k) => <Bands key={k} mark={mark} x={x} left={left} right={right} top={top} bottom={bottom} />)}
          <ValueAxis ticks={ticks} y={y} left={left} right={right} format={format} />
          <LabelAxis labels={labels} x={x} y={height - 6} step={labelStep(labels.length, right - left, 56)} flush />
          {limit && (
            <>
              <line className="fui-chart__limit" x1={left} x2={right} y1={round2(y(limit.value))} y2={round2(y(limit.value))} />
              {/* Named at its left end, where a line over time is oldest and least often in the way. */}
              <text className="fui-chart__limit-label" x={left + 4} y={round2(y(limit.value)) - 5} textAnchor="start">{limitName}</text>
            </>
          )}
          {lines.map((line, k) => (
            <Line
              key={k}
              points={line.values.map((v, i): Point => [x(i), y(v || 0)])}
              colour={line.colour}
              ground={wash ? y(0) : undefined}
              clip={limit && line.values.some((v) => (v || 0) > limit.value) ? clip : undefined}
            />
          ))}
          <Crosshair
            at={active < 0 ? undefined : x(active)}
            top={top}
            bottom={bottom}
            dots={lines.map(({ colour, values }) => ({ colour, y: y(values[active] || 0) }))}
          />
        </svg>
      </div>
    </ChartFigure>
  );
}

interface LineProps {
  points: readonly Point[];
  colour: string;
  /** Where the wash under it ends; without it there is none. */
  ground?: number;
  /** What is above the limit, to draw that part of it again in the critical colour. */
  clip?: string;
}

function Line({ points, colour, ground, clip }: LineProps) {
  const first = points[0], last = points[points.length - 1];
  if (!first || !last) return null;

  const path = linePath(points);
  return (
    <>
      {ground !== undefined && (
        <path
          className="fui-chart__area"
          d={`${path}L${round2(last[0])} ${round2(ground)}L${round2(first[0])} ${round2(ground)}Z`}
          style={{ fill: colour }}
        />
      )}
      <path className="fui-chart__line" d={path} style={{ stroke: colour }} />
      {clip && <path className="fui-chart__line fui-chart__over" d={path} clipPath={`url(#${clip})`} />}
      <circle className="fui-chart__dot" r={4} cx={round2(last[0])} cy={round2(last[1])} style={{ fill: colour }} />
    </>
  );
}

interface BandsProps {
  mark: LineMark;
  x: (index: number) => number;
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** A mark's runs, shaded the plot's height from half a step before their first moment to half a step after their last. */
function Bands({ mark, x, left, right, top, bottom }: BandsProps) {
  const half = (x(1) - x(0)) / 2;
  return runs(mark.values).map(([first, last]) => {
    const from = Math.max(left, x(first) - half), to = Math.min(right, x(last) + half);
    return (
      <rect
        key={first}
        className={`fui-chart__band fui-chart__band--${mark.tone ?? 'warning'}`}
        x={round2(from)}
        y={top}
        width={round2(Math.max(2, to - from))}
        height={bottom - top}
      />
    );
  });
}

interface CrosshairProps {
  /** How far along the plot it stands; hidden, and nowhere, without it. */
  at?: number;
  top: number;
  bottom: number;
  dots: { colour: string; y: number }[];
}

function Crosshair({ at, top, bottom, dots }: CrosshairProps) {
  const visibility = at === undefined ? 'hidden' : 'visible';
  const x = at === undefined ? undefined : round2(at);
  return (
    <>
      <line className="fui-chart__cross" x1={x} x2={x} y1={top} y2={bottom} visibility={visibility} />
      {dots.map((dot, k) => (
        <circle
          key={k}
          className="fui-chart__dot"
          r={4}
          cx={x}
          cy={x === undefined ? undefined : round2(dot.y)}
          visibility={visibility}
          style={{ fill: dot.colour }}
        />
      ))}
    </>
  );
}
