// FinUI: sparkline. A measure's recent shape, small enough to sit beside its number: a 2 px line in the quiet colour, a
// wash under it, and the last value as a dot in its peak colour. No axis and no tooltip: the number beside it is the value.

import { linear, linePath, round2, type Point } from './chart.plan';

export interface SparklineProps {
  values: readonly number[];
  /** Says it for those who cannot see it: "Plays each week, rising from 12 to 34". Without one the line is decoration
   *  beside the number it draws, and hidden from a screen reader. */
  label?: string;
  /** In px. */
  width?: number;
  height?: number;
  /** The wash under the line. */
  area?: boolean;
}

/** A measure's recent shape, beside its number. */
export function Sparkline({ values, label, width = 96, height = 28, area = true }: SparklineProps) {
  const x = linear([0, Math.max(1, values.length - 1)], [3, width - 4]);
  const y = linear([Math.min(...values, 0), Math.max(...values, 1)], [height - 3, 3]);
  const points = values.map((value, i): Point => [x(i), y(value)]);
  const line = linePath(points);
  const [firstX] = points[0] ?? [0];
  const [lastX, lastY] = points[points.length - 1] ?? [0, height / 2];

  return (
    <svg
      className="fui-sparkline"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      {area && <path className="fui-sparkline__area" d={`${line}L${round2(lastX)} ${height}L${round2(firstX)} ${height}Z`} />}
      <path className="fui-sparkline__line" d={line} />
      <circle className="fui-sparkline__now" cx={round2(lastX)} cy={round2(lastY)} r={3} />
    </svg>
  );
}
