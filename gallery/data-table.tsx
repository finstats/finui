import { DataTable, type Column } from '@/components/ui/data-table';
import type { Meta } from './meta';

interface Title {
  name: string;
  watched: string;
  size: string;
  plays: string;
}

const FEW: Title[] = [
  { name: 'Big Buck Bunny', watched: '3h 12m', size: '4.1 GB', plays: '1,204' },
  { name: 'Sintel', watched: '52m', size: '850 MB', plays: '96' },
  { name: 'Tears of Steel', watched: '1d 2h', size: '12 GB', plays: '15' },
];
const MORE: Title[] = [
  ...FEW,
  { name: 'Cosmos Laundromat', watched: '12m', size: '310 MB', plays: '4' },
  { name: 'Elephants Dream', watched: '2h 1m', size: '2.2 GB', plays: '41' },
  { name: 'Spring', watched: '8m', size: '160 MB', plays: '7' },
];

const COLUMNS: Column<Title>[] = [
  { key: 'name', header: 'Title', cell: (title) => title.name },
  { key: 'watched', header: 'Watch time', align: 'right', className: 'mono', cell: (title) => title.watched },
  { key: 'size', header: 'Size', align: 'right', className: 'mono', cell: (title) => title.size },
  { key: 'plays', header: 'Plays', align: 'right', className: 'mono', cell: (title) => title.plays },
];

export const meta: Meta = {
  name: 'data-table',
  purpose: 'Makes a table readable and sortable: a scroll box, sort buttons in every header, a filter as you type.',
  use: 'Every table. DataTable for a long one (a filter box from ten rows), PlainTable without one, ChartTable as a chart’s twin, SortableTable for the table alone. A paginated list passes server: it is sorted on the server, never in the browser.',
  avoid: 'A table for a layout. Sorting a paginated list in the browser (it would only shuffle the page on screen).',
  variants: ['with a filter', 'plain', 'chart twin', 'server-sorted', 'hover', 'dense'],
  states: ['sorted up, sorted down, unsorted (a third press)', 'nothing matches the filter'],
  a11y: 'Headers are buttons with aria-sort on the th; a row that can be pressed is in the tab order and answers Enter and Space. Values sort by meaning (3d 2h, 1.4 GB, 42%, dates), and numbers are read as num() prints them, whatever the browser’s language.',
  props: {
    DataTable: {
      rows: 'The data, one entry a row',
      columns: 'Column<Row>[]; an entry may be false or null, so a column can depend on something',
      rowKey: '(row, index) => what tells a row from the others',
      filter: "'auto' (from ten rows), true or false",
      label: 'What the filter says of itself: Filter rows',
      empty: 'Instead of the table when there are no rows',
      server: '{ key, dir, onSort(key, dir) }: the server sorts',
      onRowClick: '(row, event) => …: a press on the row, by mouse or keyboard',
      rowProps: '(row) => attributes of its <tr>',
      pinned: '(row) => true for one that stays on top',
      heading: '(row) => the one cell of a row across the whole table (a group’s name), or null',
      footer: 'The rows of a <tfoot>',
      'dense, hover': 'Tighter rows; rows that light up under the pointer',
      wrapHeads: 'Headers of two words may take two lines: many columns in little room',
      unstyled: 'Only className, none of FinUI’s look',
      scrollClassName: 'On the box it scrolls in',
      '...props': 'Everything a <table> takes: className, id, aria-label',
    },
    Column: {
      key: 'Its name, and what a server is asked to sort by',
      header: 'Its heading; an empty one is no sort button',
      cell: '(row) => what the cell shows',
      value: '(row) => what it sorts by; without it, the meaning of what the cell says',
      sort: "'asc' | 'desc': the first press; false: nobody sorts by it",
      align: "'right': for numbers",
      rowHeader: 'The cell names the row: <th scope="row">',
      className: 'On its cells',
      'cellProps, headerProps': 'More attributes of one row’s cell; of the header',
    },
    PlainTable: { '': 'A DataTable without the filter' },
    ChartTable: { '': 'A chart’s twin: a PlainTable, its box marked chart-table' },
    SortableTable: { '': 'The table alone: no box, no filter' },
    'textValue(text)': { returns: 'What a cell’s text is worth as a number, or null' },
  },
  playground: {
    controls: [
      { key: 'filter', label: 'Filter as you type', on: true },
      { key: 'dense', label: 'Dense' },
      { key: 'hover', label: 'Rows light up' },
      { key: 'more', label: 'More rows' },
    ],
    render: ({ filter, dense, hover, more }) => (
      <DataTable
        rows={more ? MORE : FEW}
        columns={COLUMNS}
        rowKey={(title) => title.name}
        filter={filter}
        dense={dense}
        hover={hover}
      />
    ),
  },
};
