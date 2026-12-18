// FinUI: data-table. Sorting and filtering for every table in an app. A column says what its cell shows; the table makes
// its header a sort button that reads what the cells mean (data-table.plan.ts), and a third press gives the first order
// back. A list its server pages cannot be sorted here (that would only shuffle the page on screen): it passes `server`,
// and the press is handed to whoever asks the server.

import {
  isValidElement, useLayoutEffect, useRef, useState,
  type ComponentProps, type HTMLAttributes, type KeyboardEvent, type MouseEvent, type ReactNode, type RefObject,
  type TdHTMLAttributes, type ThHTMLAttributes,
} from 'react';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import { firstDir, matches, nextDir, ownValue, sortedPlaces, textValue, type CellValue, type SortDir } from './data-table.plan';
import { Icon } from './icon';

export { textValue, type SortDir };

type Key = string | number;
type RowEvent = MouseEvent<HTMLTableRowElement> | KeyboardEvent<HTMLTableRowElement>;
type WithData<Attributes> = Attributes & { [data: `data-${string}`]: string | number | undefined };

export interface Column<Row> {
  /** Its name among the columns, and what a server is asked to sort by. */
  key: string;
  /** Its heading. An empty one is not a sort button; a heading only for screen readers is a `<span className="sr-only">`. */
  header: ReactNode;
  cell: (row: Row) => ReactNode;
  /** What a row is sorted by here. Without it the column sorts by the meaning of what its cells say: "3d 2h", "1.4 GB",
   *  "42%", "1,204", a <time>, a switch. Nothing (null or '') goes last either way. */
  value?: (row: Row) => string | number | null | undefined;
  /** The way the first press sorts, where the column's own (numbers largest first, words A to Z) is not it; false for a
   *  column nobody sorts by. */
  sort?: SortDir | false;
  /** Numbers stand on the right, header and all. */
  align?: 'right';
  /** The column names the row: its cells are `<th scope="row">`. */
  rowHeader?: boolean;
  /** On its cells. The header has `headerProps`. */
  className?: string;
  /** More for one row's cell: a title, a colour. */
  cellProps?: (row: Row) => WithData<TdHTMLAttributes<HTMLTableCellElement>>;
  headerProps?: WithData<ThHTMLAttributes<HTMLTableCellElement>>;
}

/** The order a server was asked for, '' when none, and what a press on a header asks it for next. */
export interface ServerSort {
  key: string;
  /** The way it is sorted now; empty for not at all. */
  dir: SortDir | '';
  /** Asked for another order: load the rows in it. */
  onSort: (key: string, dir: SortDir | '') => void;
}

export interface SortableTableProps<Row> extends Omit<ComponentProps<'table'>, 'rows' | 'children'> {
  rows: readonly Row[];
  /** One entry a column; `false`, `null` and `undefined` are left out, so a column can depend on something:
   *  `isAdmin && { key: 'ip', … }`. */
  columns: readonly (Column<Row> | false | null | undefined)[];
  /** What tells a row from the others, whatever the order. */
  rowKey: (row: Row, index: number) => Key;
  /** A press on the row, by mouse or by Enter or Space. A press on a link or a control inside it is that control's own. */
  onRowClick?: (row: Row, event: RowEvent) => void;
  /** More for one row: a class, a label, data. */
  rowProps?: (row: Row) => WithData<HTMLAttributes<HTMLTableRowElement>>;
  /** Rows that stay on top however the rest are sorted. */
  pinned?: (row: Row) => boolean;
  /** For a row that is one cell across the whole table (a group's name), that cell; null for an ordinary row. The rows
   *  under a heading are sorted among themselves. */
  heading?: (row: Row) => ReactNode;
  /** The server sorts: what it was asked for, and how to ask for something else. */
  server?: ServerSort;
  /** The rows of a <tfoot>. */
  footer?: ReactNode;
  /** Tighter rows. */
  dense?: boolean;
  /** Headers of two words may take two lines: many columns in little room. */
  wrapHeads?: boolean;
  /** Rows light up under the pointer, as ones that can be pressed do anyway. */
  hover?: boolean;
  /** None of FinUI's look: only `className`. */
  unstyled?: boolean;
}

export interface PlainTableProps<Row> extends SortableTableProps<Row> {
  /** Instead of the table, when there are no rows. */
  empty?: ReactNode;
  /** On the box the table scrolls in. */
  scrollClassName?: string;
}

export interface DataTableProps<Row> extends PlainTableProps<Row> {
  /** A field that filters the rows as you type: 'auto' shows it from ten rows. A table its server sorts has none. */
  filter?: boolean | 'auto';
  /** What the filter says of itself: "Filter rows". */
  label?: string;
}

/** A table in its scroll box, sortable, with a quick row filter above it once it is long enough to need one. */
export function DataTable<Row>({ empty, scrollClassName, filter = 'auto', label, ...table }: DataTableProps<Row>) {
  const [query, setQuery] = useState('');
  const view = useTableView(table, query);

  if (!table.rows.length && empty !== undefined) return <>{empty}</>;

  const scroll = (
    <div className={cn('fui-data-table__scroll', scrollClassName)}>
      <Table {...table} view={view} />
    </div>
  );
  const long = table.rows.length >= 10 || query !== '';
  if (table.server || !filter || (filter === 'auto' && !long)) return scroll;

  return (
    <div className="dt">
      <div className="fui-data-table__tools">
        <RowFilter value={query} onChange={setQuery} label={label ?? say('data_table.filter_rows', 'Filter rows')} />
      </div>
      {scroll}
      <p className="fui-data-table__none" hidden={view.hidden.size < table.rows.length}>
        {say('data_table.none', 'No rows match.')}
      </p>
    </div>
  );
}

/** Sortable, without the row filter: short lists, and tables that already have a search of their own. */
export function PlainTable<Row>(props: PlainTableProps<Row>) {
  return <DataTable {...props} filter={false} />;
}

/** The "Table" view of a chart. */
export function ChartTable<Row>(props: PlainTableProps<Row>) {
  return <PlainTable {...props} scrollClassName={cn('chart-table', props.scrollClassName)} />;
}

/** The table alone, with its sort buttons and no box to scroll in: a list of bars, say. */
export function SortableTable<Row>(props: SortableTableProps<Row>) {
  return <Table {...props} view={useTableView(props)} />;
}

// ---------------------------------------------------------------- what is shown, and in which order

interface Line<Row> {
  row: Row;
  key: Key;
  /** The one cell of a row across the whole table. */
  heading: ReactNode;
}

interface Sorted {
  column: string;
  dir: SortDir;
  /** The rows' keys, as they were sorted. */
  order: Key[];
}

interface TableView<Row> {
  body: RefObject<HTMLTableSectionElement | null>;
  columns: Column<Row>[];
  lines: Line<Row>[];
  /** The keys of the rows the filter leaves out. */
  hidden: ReadonlySet<Key>;
  sorted: { column: string; dir: SortDir | '' } | null;
  press: (column: Column<Row>) => void;
}

const same = (a: readonly Key[], b: readonly Key[]) => a.length === b.length && a.every((key, i) => key === b[i]);
const isHeading = (line: { heading: ReactNode }) => line.heading != null && line.heading !== false;

function useTableView<Row>(
  { rows, columns: given, rowKey, pinned, heading, server }: SortableTableProps<Row>,
  query = '',
): TableView<Row> {
  const [sort, setSort] = useState<Sorted | null>(null);
  const [hidden, setHidden] = useState<ReadonlySet<Key>>(new Set());
  const body = useRef<HTMLTableSectionElement>(null);

  const columns = given.filter((column) => !!column);
  const unsorted = rows.map((row, i): Line<Row> => ({ row, key: rowKey(row, i), heading: heading?.(row) }));
  const lines = arrange(unsorted, sort?.order ?? [], pinned);

  // What a cell says is only known once it is drawn, so sorting and filtering read the table as it stands: its rows are
  // `lines`, in that order.
  const drawn = (line: Line<Row>) => body.current?.rows[lines.indexOf(line)];
  const movable = () => unsorted.filter((line) => !isHeading(line) && !pinned?.(line.row));
  function read(column: Column<Row>): CellValue[] {
    const at = columns.indexOf(column);
    return movable().map((line) => (column.value ? ownValue(column.value(line.row)) : cellValue(drawn(line)?.cells[at])));
  }
  const order = (values: CellValue[], dir: SortDir) => {
    const keys = movable().map((line) => line.key);
    return sortedPlaces(values, dir).map((place) => keys[place]!);
  };

  function press(column: Column<Row>) {
    if (server) {
      const dir = nextDir(column.sort || 'asc', server.key === column.key ? server.dir : '');
      server.onSort(dir ? column.key : '', dir ?? '');
      return;
    }
    const values = read(column);
    const dir = nextDir(column.sort || firstDir(values), sort?.column === column.key ? sort.dir : '');
    setSort(dir && { column: column.key, dir, order: order(values, dir) });
  }

  // New rows, and new values in the old ones, take their places in the order chosen. Not while somebody is at work inside
  // the table: a switch that was just pressed must not leave from under the pointer.
  useLayoutEffect(() => {
    if (!sort || body.current?.matches(':focus-within')) return;
    const column = columns.find((c) => c.key === sort.column);
    const now = column ? order(read(column), sort.dir) : [];
    if (!same(now, sort.order)) setSort(column ? { ...sort, order: now } : null);
  });

  useLayoutEffect(() => {
    const now = filteredOut(lines, query, (line) => drawn(line)?.textContent ?? '');
    if (!same(now, [...hidden])) setHidden(new Set(now));
  });

  return { body, columns, lines, hidden, sorted: server ? { column: server.key, dir: server.dir } : sort, press };
}

/** The rows in their order: pinned ones first, then the sorted, then those that came since. Each heading keeps its place,
 *  and its rows stay under it. */
function arrange<Row>(lines: Line<Row>[], order: Key[], pinned?: (row: Row) => boolean): Line<Row>[] {
  const places = new Map(order.map((key, place) => [key, place]));
  const place = (line: Line<Row>) => {
    if (isHeading(line)) return -2;
    return pinned?.(line.row) ? -1 : places.get(line.key) ?? order.length;
  };
  return groups(lines).flatMap((group) => group.sort((a, b) => place(a) - place(b)));
}

/** The rows under each heading, the heading first. */
function groups<Row>(lines: Line<Row>[]): Line<Row>[][] {
  const out: Line<Row>[][] = [[]];
  for (const line of lines) {
    if (isHeading(line)) out.push([]);
    out[out.length - 1]!.push(line);
  }
  return out;
}

/** The keys of the rows without every word of the filter. A heading goes when nothing under it is left. */
function filteredOut<Row>(lines: Line<Row>[], query: string, textOf: (line: Line<Row>) => string): Key[] {
  if (!query.trim()) return [];
  return groups(lines).flatMap((group) => {
    const out = group.filter((line) => !isHeading(line) && !matches(textOf(line), query));
    return out.length === group.filter((line) => !isHeading(line)).length ? group : out;
  }).map((line) => line.key);
}

/** What one drawn cell is worth. */
function cellValue(cell: HTMLTableCellElement | undefined): CellValue {
  if (!cell) return { number: null, text: '' };

  const own = cell.matches('[data-sort]') ? cell : cell.querySelector<HTMLElement>('[data-sort]');
  if (own) return ownValue(own.dataset.sort);

  const control = cell.querySelector('[role="switch"], input[type="checkbox"]');
  if (control) {
    const on = control.getAttribute('aria-checked') === 'true' || (control as HTMLInputElement).checked === true;
    return { number: on ? 1 : 0, text: '' };
  }

  const time = cell.querySelector('time[datetime]');
  if (time) {
    const moment = Date.parse(time.getAttribute('datetime')!);
    return { number: Number.isFinite(moment) ? moment : null, text: '', date: true };
  }

  const text = said(cell).replace(/\s+/g, ' ').trim();
  return { number: textValue(text), text: text === '–' ? '' : text };
}

/** Only what is read as the value counts: not a screen-reader suffix, a second line, or an avatar's initials. */
function said(node: Node): string {
  return [...node.childNodes].map((child) => {
    if (child.nodeType === Node.TEXT_NODE) return child.nodeValue;
    if (child.nodeType !== Node.ELEMENT_NODE) return '';
    return (child as Element).matches('.sr-only, .cell-sub, .perm-sub, [aria-hidden="true"]') ? '' : `${said(child)} `;
  }).join('');
}

// ---------------------------------------------------------------- the table

function Table<Row>({
  view, rows: _rows, columns: _columns, rowKey: _rowKey, pinned: _pinned, heading: _heading, server,
  onRowClick, rowProps, footer, dense, wrapHeads, hover = !!onRowClick, unstyled, className, ...props
}: SortableTableProps<Row> & { view: TableView<Row> }) {
  const { body, columns, lines, hidden, sorted, press } = view;
  const look = !unstyled && cn('fui-data-table', dense && 'fui-data-table--dense', wrapHeads && 'fui-data-table--wrap-heads', hover && 'fui-data-table--hover');

  return (
    <table {...props} className={cn(look, className) || undefined}>
      <thead>
        <tr>
          {columns.map((column) => (
            <HeaderCell
              key={column.key}
              column={column}
              dir={sorted?.column === column.key ? sorted.dir : ''}
              onServer={!!server}
              onPress={() => press(column)}
            />
          ))}
        </tr>
      </thead>
      <tbody ref={body}>
        {lines.map((line) => {
          const own = rowProps?.(line.row);
          if (isHeading(line)) {
            return (
              <tr key={line.key} {...own} hidden={hidden.has(line.key)}>
                <th scope="colgroup" colSpan={columns.length}>{line.heading}</th>
              </tr>
            );
          }
          return (
            <tr
              key={line.key}
              {...own}
              {...(onRowClick && pressable((event) => onRowClick(line.row, event)))}
              hidden={hidden.has(line.key)}
            >
              {columns.map((column) => <Cell key={column.key} column={column} row={line.row} />)}
            </tr>
          );
        })}
      </tbody>
      {footer && <tfoot>{footer}</tfoot>}
    </table>
  );
}

const ARIA_SORT = { asc: 'ascending', desc: 'descending', '': 'none' } as const;

interface HeaderCellProps<Row> {
  column: Column<Row>;
  /** How the table is sorted by this column, '' when it is not. */
  dir: SortDir | '';
  onServer: boolean;
  onPress: () => void;
}

function HeaderCell<Row>({ column, dir, onServer, onPress }: HeaderCellProps<Row>) {
  const { key, header, sort, align, headerProps } = column;
  const className = cn(headerProps?.className, align === 'right' && 'r', dir && 'is-sorted') || undefined;

  if (sort === false) return <th data-nosort="" {...headerProps} className={className}>{header}</th>;
  if (!header) return <th {...headerProps} className={className} />;

  const label = textOf(header).trim().toLowerCase();
  return (
    <th data-key={onServer ? key : undefined} {...headerProps} className={className} aria-sort={ARIA_SORT[dir]}>
      <button
        type="button"
        className="fui-data-table__sort"
        title={say('data_table.sort_by', `Sort by ${label}`, { label })}
        onClick={onPress}
      >
        {header}
        <Icon name="arrowUp" size={11} className="fui-data-table__sort-icon" />
      </button>
    </th>
  );
}

/** The words of a heading, whatever elements hold them. */
function textOf(node: ReactNode): string {
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return typeof node === 'string' || typeof node === 'number' ? String(node) : '';
}

function Cell<Row>({ column, row }: { column: Column<Row>; row: Row }) {
  const own = column.cellProps?.(row);
  const props = {
    ...own,
    ...(column.value && { 'data-sort': column.value(row) ?? '' }),
    className: cn(column.className, own?.className, column.align === 'right' && 'r') || undefined,
  };
  return column.rowHeader
    ? <th scope="row" {...props}>{column.cell(row)}</th>
    : <td {...props}>{column.cell(row)}</td>;
}

/** What makes a row something to press: a place in the tab order, the mouse, and Enter and Space on the row itself. */
function pressable(onPress: (event: RowEvent) => void): HTMLAttributes<HTMLTableRowElement> {
  return {
    tabIndex: 0,
    onClick: (event) => {
      const target = event.target as Element;
      // A dialog opened from inside the row is elsewhere in the page, though React says its presses are the row's too.
      if (!event.currentTarget.contains(target)) return;
      if (!target.closest('a, button, input, select, textarea, label, summary')) onPress(event);
    },
    onKeyDown: (event) => {
      if (event.target !== event.currentTarget || (event.key !== 'Enter' && event.key !== ' ')) return;
      event.preventDefault();
      onPress(event);
    },
  };
}

function RowFilter({ value, onChange, label }: { value: string; onChange: (value: string) => void; label: string }) {
  return (
    <div className="fui-field__search">
      <Icon name="search" size={14} />
      <input
        className="fui-field__input fui-field__input--search"
        type="search"
        placeholder={say('data_table.filter_placeholder', `${label}…`, { label })}
        aria-label={label}
        autoComplete="off"
        value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
        onKeyDown={(event) => {
          // Esc clears the field first; only an empty field lets the page's own Esc through.
          if (event.key !== 'Escape' || !value) return;
          event.stopPropagation();
          onChange('');
        }}
      />
    </div>
  );
}
