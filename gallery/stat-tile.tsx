import { StatTile, StatTileButton, StatTiles } from '@/components/ui/stat-tile';
import type { Meta } from './meta';

export const meta: Meta = {
  name: 'stat-tile',
  purpose: 'Shows one number with its label, and how it changed since the period before.',
  use: 'A row of the few numbers a page is about (StatTiles). StatTileButton when a tile also picks what is shown below it. The row three for three tiles, quiet for figures that support rather than lead. Three, four, six or eight tiles keep their rows even: never one left alone under the others.',
  avoid: 'A tile for a sentence. More than six in a row. A change without the period it compares with (vsLabel).',
  variants: ['plain', 'with a change', 'with a hint', 'pressable', 'quiet row'],
  states: ['up, down, no change, new', 'pressed'],
  a11y: 'Text throughout; the change is said in words and a sign (+12%), not only by its colour and arrow. A pressable tile is a button with aria-pressed.',
  props: {
    StatTile: {
      'label, value': 'The number and what it is',
      title: 'The exact value, shown when the rounded one is pointed at',
      'current, previous': 'This period’s figure and the one before it: together they make the change',
      vsLabel: 'What it is compared with: “vs last week”',
      spark: 'A small chart beside the value',
      hint: 'A word under the value when there is no change to show',
    },
    StatTileButton: {
      'label, value, hint': 'As on StatTile',
      pressed: 'It is the one whose list is shown',
      quiet: 'Its value is drawn faint: there is nothing behind it',
      '...props': 'Everything a <button> takes: onClick, title',
    },
    StatTiles: { three: 'Three of them, a little wider', quiet: 'Smaller and without a ground', children: 'The tiles' },
  },
  playground: {
    controls: [
      { key: 'change', label: 'How it moved', on: true },
      { key: 'spark', label: 'A sparkline' },
      { key: 'pressable', label: 'Pressable' },
    ],
    render: ({ change, spark, pressable }) => {
      if (pressable) {
        return (
          <StatTiles>
            <StatTileButton label="Gaps" value="3" pressed />
            <StatTileButton label="Copies" value="1" />
            <StatTileButton label="Thin files" value="0" quiet />
          </StatTiles>
        );
      }
      const shared = {
        vsLabel: 'vs last week',
        hint: 'This week',
        spark: spark && <span className="fui-stat-tile__demo-spark" aria-hidden="true" />,
      };
      return (
        <StatTiles>
          <StatTile label="Watch time" value="42h" current={42} previous={change ? 36 : null} {...shared} />
          <StatTile label="Plays" value="128" current={128} previous={change ? 140 : null} {...shared} />
          <StatTile label="People" value="5" current={5} previous={change ? 5 : null} {...shared} />
        </StatTiles>
      );
    },
  },
};
