import { Fact, Facts } from '@/components/ui/facts';
import type { Meta } from './meta';

export const meta: Meta = {
  name: 'facts',
  purpose: 'Lists label and value pairs about one thing, in a grid that wraps.',
  use: 'The details of one title, play, server or file. wide for a long value (a path) that needs the whole row; mono for a number or an address.',
  avoid: 'A table of many rows of the same shape (DataTable). Prose.',
  variants: ['grid', 'wide item', 'mono value', 'missing value (–)'],
  states: [],
  a11y: 'A <dl> of <dt> and <dd>, read as term and description.',
  props: {
    Facts: { children: 'The facts' },
    Fact: {
      label: 'What it is',
      children: 'The value; with none, a dash says it is not known',
      wide: 'The whole row, for a long value',
      mono: 'The value in the mono face',
    },
  },
  playground: {
    controls: [
      { key: 'wide', label: 'A long value, the whole row', on: true },
      { key: 'mono', label: 'Numbers in mono', on: true },
      { key: 'missing', label: 'A value not known' },
    ],
    render: ({ wide, mono, missing }) => (
      <Facts>
        <Fact label="Resolution">1080p HEVC</Fact>
        <Fact label="Size" mono={mono}>4.1 GB</Fact>
        <Fact label="Library">Films</Fact>
        <Fact label="Added">{missing ? null : '3 days ago'}</Fact>
        {wide && (
          <Fact label="Path" wide>
            <span className="mono">/media/films/Big Buck Bunny (2008)/Big Buck Bunny.mkv</span>
          </Fact>
        )}
      </Facts>
    ),
  },
};
