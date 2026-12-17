// FinUI: donut-chart. Parts of one whole as slices of a ring, a gap of the ground between each, the whole said in the
// middle and every part named in the legend with its value and its share: four parts at most, the rest as Other.

import { useRef, type PointerEvent, type ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import { ChartFigure, compact, Legend, TableTwin, tone, useMarks } from './chart';
import { slice } from './chart.plan';

export interface DonutPart {
  name: string;
  value: number;
}

export interface DonutChartProps {
  title?: string;
  /** A line under the title. */
  sub?: string;
  /** In any order: the largest comes first, and from the fourth on they fold into Other when there are more than four. */
  parts: readonly DonutPart[];
  /** The whole, said in the middle. */
  total?: { value: ReactNode; label: ReactNode };
  /** How a value is written. */
  format?: (value: number) => string;
  /** The ring's width and height, in px. */
  size?: number;
}

const TURN = Math.PI * 2;

/** Parts of one whole, as a ring. */
export function DonutChart({ title, sub, parts: given, total, format = compact, size = 168 }: DonutChartProps) {
  const svg = useRef<SVGSVGElement>(null);

  const parts = foldParts(given);
  const sum = parts.reduce((all, part) => all + part.value, 0) || 1;
  const share = (value: number) => {
    const pct = Math.round((value / sum) * 100);
    return say('donut_chart.share', `${pct}%`, { pct });
  };

  const centre = size / 2, outer = centre - 2, inner = outer - Math.max(12, size * 0.15);
  // Where each part ends, as an angle from the top.
  const ends = parts.map((_, i) => (parts.slice(0, i + 1).reduce((all, part) => all + part.value, 0) / sum) * TURN);
  const start = (i: number) => ends[i - 1] ?? 0;
  // 2 px of the ground at the outer edge between slices.
  const gap = parts.length > 1 ? 2 / outer : 0;

  function path(part: DonutPart, i: number) {
    // A ring cannot be drawn all the way round in one arc.
    if (part.value >= sum) return slice(centre, centre, outer, inner, 0, TURN * 0.9995);
    const from = start(i) + gap / 2;
    return slice(centre, centre, outer, inner, from, Math.max(from + 0.001, ends[i]! - gap / 2));
  }

  function indexAt(event: PointerEvent) {
    const plot = svg.current!.getBoundingClientRect();
    const angle = Math.atan2(event.clientX - plot.left - centre, -(event.clientY - plot.top - centre));
    return ends.findIndex((end) => end >= (angle < 0 ? angle + TURN : angle));
  }

  const name = title || say('donut_chart.name', 'A donut chart');
  const { active, target } = useMarks({
    count: parts.length,
    label: `${name}: ${parts.map((part) => `${part.name} ${share(part.value)}`).join(', ')}`,
    indexAt,
    read: (i) => {
      const plot = svg.current!.getBoundingClientRect();
      const middle = (start(i) + ends[i]!) / 2;
      const top = plot.top + centre - Math.cos(middle) * (outer - 6);
      const { name: title, value } = parts[i]!;
      return {
        mark: { left: plot.left + centre + Math.sin(middle) * (outer - 6), top, width: 1, bottom: top },
        title,
        rows: [{ color: tone(i), value: format(value), label: share(value) }],
      };
    },
  });

  return (
    <ChartFigure
      title={title}
      sub={sub}
      className="fui-donut-chart"
      table={
        <TableTwin
          caption={title || say('donut_chart.caption', 'The parts')}
          head={['', say('donut_chart.value', 'Value'), say('donut_chart.share_head', 'Share')]}
          rows={parts.map((part) => [part.name, format(part.value), share(part.value)])}
        />
      }
    >
      <div className="fui-donut-chart__body">
        <div className="fui-donut-chart__ring fui-chart__target" {...target}>
          <svg
            ref={svg}
            className={cn('fui-chart__plot fui-donut-chart__svg', active >= 0 && 'is-pointing')}
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            aria-hidden="true"
          >
            {parts.map((part, i) => (
              <path key={i} className={cn('fui-chart__bar', i === active && 'is-on')} d={path(part, i)} style={{ fill: tone(i) }} />
            ))}
          </svg>
          {total && (
            <div className="fui-donut-chart__middle">
              <span className="fui-donut-chart__total">{total.value}</span>
              <span className="fui-donut-chart__label">{total.label}</span>
            </div>
          )}
        </div>
        <Legend items={parts.map((part) => ({ name: part.name, value: `${format(part.value)} · ${share(part.value)}` }))} />
      </div>
    </ChartFigure>
  );
}

/** The largest first, and never more than four. */
function foldParts(parts: readonly DonutPart[]): DonutPart[] {
  const sorted = [...parts].sort((a, b) => b.value - a.value);
  if (sorted.length <= 4) return sorted;
  const rest = sorted.slice(3).reduce((all, part) => all + part.value, 0);
  return [...sorted.slice(0, 3), { name: say('chart.other', 'Other'), value: rest }];
}
