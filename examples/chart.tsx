import { ChartFigure, Legend, TableTwin, tone, useMarks, useWidth } from '@/components/ui/chart';

const PARTS = [{ name: 'Direct play', value: 70 }, { name: 'Transcoded', value: 30 }];

// A chart FinUI does not have, made of the pieces it does: one bar, split in two. Its tooltip is the app's: draw
// <Tooltip /> (components/ui/tooltip) once, for every chart in it.
export function HowItPlays() {
  const [box, width] = useWidth<HTMLDivElement>();
  const start = (i: number) => PARTS.slice(0, i).reduce((x, part) => x + (part.value / 100) * width, 0);

  const { active, target } = useMarks({
    count: PARTS.length,
    label: 'How it plays: 70% direct, 30% transcoded',
    indexAt: (event) => (event.clientX - event.currentTarget.getBoundingClientRect().left < start(1) ? 0 : 1),
    read: (i) => {
      const { left, top, bottom } = box.current!.getBoundingClientRect();
      const { name, value } = PARTS[i]!;
      return {
        mark: { left: left + start(i), top, bottom, width: (value / 100) * width },
        title: name,
        rows: [{ color: tone(i), value: `${value}%`, label: 'of plays' }],
      };
    },
  });

  return (
    <ChartFigure
      title="How it plays"
      legend={<Legend items={PARTS} />}
      table={<TableTwin caption="How it plays" head={['', '%']} rows={PARTS.map(({ name, value }) => [name, `${value}`])} />}
    >
      <div ref={box} className="fui-chart__target" {...target}>
        <svg className="fui-chart__plot" width={width} height={24} aria-hidden="true">
          {PARTS.map(({ name, value }, i) => (
            <rect
              key={name}
              x={start(i)}
              width={(value / 100) * width}
              height={24}
              opacity={active === i ? 1 : 0.8}
              style={{ fill: tone(i) }}
            />
          ))}
        </svg>
      </div>
    </ChartFigure>
  );
}
