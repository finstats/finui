import { Fragment, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../lib/cn';

/** A number and its unit: ['21', 'plays']. */
export type Amount = [number: ReactNode, unit?: ReactNode];
/** One measure is one or more amounts read together: [['9', 'hrs'], ['14', 'mins']]. */
export type Measure = Amount[];

export interface StatFigureProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  label: ReactNode;
  /** Two measures of one thing are divided by a slash: "21 plays / 9 hrs 14 mins". */
  measures: Measure[];
}

/** A figure as a classic stats page writes it: a label over large numbers, each with its small unit. */
export function StatFigure({ label, measures, className, ...props }: StatFigureProps) {
  return (
    <div {...props} className={cn('fui-stat-figure', className)}>
      <div className="fui-stat-figure__label">{label}</div>
      <div className="fui-stat-figure__value">
        {measures.map((measure, i) => (
          <Fragment key={i}>
            {i > 0 && <span className="fui-stat-figure__slash" aria-hidden="true">/</span>}
            {measure.map(([number, unit], j) => (
              <Fragment key={j}>
                <span className="fui-stat-figure__number">{number}</span>
                {unit && <span className="fui-stat-figure__unit">{unit}</span>}
              </Fragment>
            ))}
          </Fragment>
        ))}
      </div>
    </div>
  );
}

/** A row of figures, as many to a row as the width allows. */
export function StatFigures({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={cn('fui-stat-figure__row', className)} />;
}

/** A duration in seconds as a measure: days, hrs and mins, the larger ones only when they are there. */
export function durationMeasure(seconds: number): [number: string, unit: 'days' | 'hrs' | 'mins'][] {
  const total = Math.floor(Math.max(0, Number(seconds) || 0) / 60);
  const days = Math.floor(total / 1440);
  const hours = Math.floor((total % 1440) / 60);

  const measure: ReturnType<typeof durationMeasure> = [[String(total % 60), 'mins']];
  if (days || hours) measure.unshift([String(hours), 'hrs']);
  if (days) measure.unshift([String(days), 'days']);
  return measure;
}
