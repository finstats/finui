// Every block: what the site says of it and how it is shown. A block itself is one file beside this one, a component whose
// props are the switches here; the file is drawn and shown as it stands.

import type { ComponentType } from 'react';
import type { Control, Options } from '@/gallery/meta';
import type { IconName } from '@/lib/icons';
import { STYLES } from '@/components/ui/mobile-nav.plan';
import { AccountBlock } from './account';
import account from './account.tsx?source';
import { CalendarBlock } from './calendar';
import calendar from './calendar.tsx?source';
import { ChartBlock } from './chart';
import chart from './chart.tsx?source';
import { DashboardBlock } from './dashboard';
import dashboard from './dashboard.tsx?source';
import { FormBlock } from './form';
import form from './form.tsx?source';
import { LibraryBlock } from './library';
import library from './library.tsx?source';
import { ListBlock } from './list';
import list from './list.tsx?source';
import { LookBlock } from './look';
import look from './look.tsx?source';
import { PageBlock } from './page';
import page from './page.tsx?source';
import { PhoneBlock } from './phone';
import phone from './phone.tsx?source';
import { StateBlock } from './state';
import state from './state.tsx?source';
import { WatchingBlock } from './watching';
import watching from './watching.tsx?source';

export interface BlockEntry {
  key: string;
  name: string;
  icon: IconName;
  /** What it is, in a line. */
  about: string;
  /** It takes a whole row. */
  wide?: boolean;
  /** Its switches, each a prop of the component. */
  controls: Control[];
  /** The ways FinUI create shows it. */
  preview: Options[];
  Block: ComponentType<Options>;
  /** The file it is. */
  source: string;
}

/** 'calendar' → 'CalendarBlock'. */
export const blockName = (key: string): string => `${key[0]!.toUpperCase()}${key.slice(1)}Block`;

/** Only these parts of a block, the ones it opens with left out unless named. */
const only = (controls: Control[]) => (...on: string[]): Options =>
  Object.fromEntries(controls.filter((c) => !c.choices).map((c) => [c.key, on.includes(c.key)]));

const CALENDAR: Control[] = [
  { key: 'several', label: 'Several days', excludes: ['range'] },
  { key: 'range', label: 'A range', excludes: ['several'] },
  { key: 'releases', label: 'What comes out' },
  { key: 'times', label: 'Times' },
  { key: 'week', label: 'The week’s plans' },
  { key: 'words', label: 'Say it in words', on: true },
  { key: 'sunday', label: 'Week starts on Sunday' },
];
const CHART: Control[] = [
  {
    key: 'kind',
    label: 'Kind',
    choices: [
      ['bars', 'Bars'], ['line', 'Line'], ['area', 'Area'], ['donut', 'Donut'], ['rings', 'Rings'], ['radar', 'Radar'],
      ['heatmap', 'Heatmap'], ['barList', 'Bar list'], ['storage', 'Storage'],
    ],
  },
  { key: 'legend', label: 'Legend', on: true },
  { key: 'numbers', label: 'Numbers above' },
  { key: 'summary', label: 'A summary line' },
  { key: 'exportButton', label: 'An export button' },
];
const FORM: Control[] = [
  { key: 'server', label: 'Server address', on: true },
  { key: 'user', label: 'User name', on: true },
  { key: 'names', label: 'Names' },
  { key: 'email', label: 'E-mail' },
  { key: 'password', label: 'Password', on: true },
  { key: 'code', label: 'Two-step code' },
  { key: 'remember', label: 'Keep me signed in', on: true },
  { key: 'service', label: 'A service to connect' },
  { key: 'people', label: 'People to invite' },
  { key: 'file', label: 'A file to import' },
  { key: 'notify', label: 'Notifications' },
  { key: 'apiKey', label: 'A new key' },
];
const LIST: Control[] = [
  { key: 'ranked', label: 'Numbered' },
  { key: 'pictures', label: 'Pictures', on: true },
  { key: 'lineUnder', label: 'A line under', on: true },
  { key: 'values', label: 'Values', on: true },
  { key: 'progress', label: 'Progress' },
  { key: 'states', label: 'States' },
  { key: 'unread', label: 'Unread marks' },
  { key: 'roles', label: 'Roles' },
  { key: 'timeline', label: 'A timeline' },
  { key: 'filters', label: 'Filters' },
];
const STATE: Control[] = [
  { key: 'state', label: 'State', choices: [['loading', 'Loading'], ['empty', 'Empty'], ['error', 'Error'], ['done', 'Done'], ['question', 'A question']] },
  { key: 'action', label: 'A way on', on: true },
  { key: 'dismiss', label: 'Dismissible' },
  { key: 'banner', label: 'As a banner', excludes: ['dialog'] },
  { key: 'dialog', label: 'In a dialog', excludes: ['banner'] },
];
const LOOK: Control[] = [
  { key: 'colours', label: 'Colours', on: true },
  { key: 'type', label: 'Type', on: true },
  { key: 'buttons', label: 'Buttons' },
  { key: 'badges', label: 'Badges and chips' },
  { key: 'focus', label: 'Focus and icons' },
  { key: 'keys', label: 'Keyboard keys' },
  { key: 'facts', label: 'Facts' },
];
const PAGE: Control[] = [
  { key: 'content', label: 'Content', choices: [['table', 'A table'], ['settings', 'Settings'], ['notFound', 'Not found']] },
  { key: 'sidebar', label: 'App sidebar' },
  { key: 'header', label: 'Page header', on: true },
  { key: 'numbers', label: 'Numbers above' },
];
const WATCHING: Control[] = [
  { key: 'now', label: 'Now playing', on: true },
  { key: 'title', label: 'The title' },
  { key: 'episodes', label: 'Episodes' },
  { key: 'next', label: 'Up next' },
];
const DASHBOARD: Control[] = [
  { key: 'numbers', label: 'Numbers', on: true },
  { key: 'week', label: 'A week of watch time', on: true },
  { key: 'year', label: 'A year of plays' },
  { key: 'top', label: 'Top titles' },
  { key: 'when', label: 'When people watch' },
  { key: 'activity', label: 'Activity' },
  { key: 'downloads', label: 'Downloads' },
];
const ACCOUNT: Control[] = [
  { key: 'setup', label: 'Setup' },
  { key: 'settings', label: 'Settings', on: true },
  { key: 'notes', label: 'Notifications' },
  { key: 'profile', label: 'Profile' },
  { key: 'code', label: 'Two-step code' },
];
const LIBRARY: Control[] = [
  { key: 'filters', label: 'Filters', on: true },
  { key: 'titles', label: 'Titles', on: true },
  { key: 'search', label: 'Search results' },
  { key: 'person', label: 'A person' },
  { key: 'importing', label: 'An import' },
];
const PHONE: Control[] = [
  { key: 'menu', label: 'Menu', choices: STYLES.map((style) => [style.key, style.label]) },
  { key: 'bar', label: 'Jump bar', on: true },
  { key: 'open', label: 'Open', choices: [['nothing', 'Nothing'], ['menu', 'The menu'], ['list', 'The list']] },
];

const days = only(CALENDAR);
const asks = only(FORM);
const rows = only(LIST);
const looks = only(LOOK);
const watched = only(WATCHING);
const parts = only(DASHBOARD);
const accounts = only(ACCOUNT);
const shelves = only(LIBRARY);

export const BLOCKS: BlockEntry[] = [
  {
    key: 'calendar',
    name: 'Calendar',
    icon: 'calendar',
    about: 'A month to pick in, and what is switched on beside it: what comes out, times, the week’s plans, the pick in words.',
    controls: CALENDAR,
    preview: [days('releases', 'words'), days('range', 'words'), days('several', 'words'), days('times'), days('week')],
    Block: CalendarBlock,
    source: calendar,
  },
  {
    key: 'chart',
    name: 'Chart',
    icon: 'chart',
    about: 'One chart, of the kind chosen, and what goes with it: a legend, the numbers over it, a sentence, a way to export.',
    controls: CHART,
    preview: [
      { kind: 'bars', exportButton: true },
      { kind: 'line' },
      { kind: 'area', legend: false },
      { kind: 'donut' },
      { kind: 'rings' },
      { kind: 'radar', legend: false },
      { kind: 'heatmap' },
      { kind: 'barList', legend: false },
      { kind: 'storage' },
      { kind: 'line', numbers: true, summary: true },
    ],
    Block: ChartBlock,
    source: chart,
  },
  {
    key: 'form',
    name: 'Form',
    icon: 'lock',
    about: 'A form of the parts switched on (a sign-in, an account, a code, a service, people, a file, notifications, a key) and the button they call for.',
    controls: FORM,
    preview: [
      asks('server', 'user', 'password', 'remember'), asks('names', 'email', 'password'), asks('code'), asks('service'),
      asks('people'), asks('file'), asks('notify'), asks('apiKey'),
    ],
    Block: FormBlock,
    source: form,
  },
  {
    key: 'list',
    name: 'List',
    icon: 'trophy',
    about: 'One set of rows; each switch adds a feature to every row: pictures, a line, values, progress, states, unread marks, roles, a timeline, filters.',
    controls: LIST,
    preview: [
      rows('ranked', 'pictures', 'lineUnder', 'values'), rows('pictures', 'lineUnder', 'progress'), rows('progress', 'states'), rows('timeline'),
      rows('roles', 'lineUnder'), rows('unread', 'lineUnder'), rows('filters', 'values'),
    ],
    Block: ListBlock,
    source: list,
  },
  {
    key: 'state',
    name: 'State',
    icon: 'info',
    about: 'What a view says while it loads, when it is empty, when it failed, when it is done, or when it asks: as it is, as a banner or in a dialog.',
    controls: STATE,
    preview: [
      { state: 'loading', action: false },
      { state: 'empty' },
      { state: 'error' },
      { state: 'done' },
      { state: 'question', dialog: true },
      { state: 'error', banner: true, dismiss: true },
    ],
    Block: StateBlock,
    source: state,
  },
  {
    key: 'look',
    name: 'Look',
    icon: 'sparkle',
    about: 'The look of a preset, part by part: its colours, its type, its buttons, badges and chips, its focus ring and icons, its keys, its facts.',
    controls: LOOK,
    preview: [looks('colours', 'type'), looks('buttons', 'badges'), looks('focus'), looks('keys'), looks('facts')],
    Block: LookBlock,
    source: look,
  },
  {
    key: 'page',
    name: 'Page',
    icon: 'table',
    wide: true,
    about: 'A page of an app: a table, settings or a page that is not there, with its header, numbers over it, and the app’s menu beside it.',
    controls: PAGE,
    preview: [{ content: 'table', header: false }, { content: 'settings', header: false }, { content: 'table', sidebar: true, numbers: true }],
    Block: PageBlock,
    source: page,
  },
  {
    key: 'watching',
    name: 'Watching',
    icon: 'play',
    about: 'What is on now, a title’s page, its seasons and episodes, and what plays next, each switched on as a part.',
    controls: WATCHING,
    preview: [watched('now'), watched('title'), watched('episodes', 'next'), watched('now', 'next')],
    Block: WatchingBlock,
    source: watching,
  },
  {
    key: 'dashboard',
    name: 'Dashboard',
    icon: 'chart',
    wide: true,
    about: 'A dashboard of numbers over charts: a week of watch time, a year of plays, the top titles, when people watch, what happened, what is downloading.',
    controls: DASHBOARD,
    preview: [parts('numbers', 'week'), parts('year', 'top'), parts('when'), parts('activity', 'downloads')],
    Block: DashboardBlock,
    source: dashboard,
  },
  {
    key: 'account',
    name: 'Account',
    icon: 'user',
    about: 'Setting up, settings with sliders, numbers and choices, what FinStats told you, a person’s header, and a two-step code.',
    controls: ACCOUNT,
    preview: [accounts('setup'), accounts('settings'), accounts('notes'), accounts('profile', 'code')],
    Block: AccountBlock,
    source: account,
  },
  {
    key: 'library',
    name: 'Library',
    icon: 'library',
    wide: true,
    about: 'A library to find things in: filters, a grid of titles, search results, a person’s page, and bringing history in from a backup.',
    controls: LIBRARY,
    preview: [shelves('filters', 'titles'), shelves('search'), shelves('person'), shelves('importing')],
    Block: LibraryBlock,
    source: library,
  },
  {
    key: 'phone',
    name: 'Phone',
    icon: 'phone',
    about: 'A phone’s screen: the app’s menu in any of its five styles, and a bar to jump about a long page with.',
    controls: PHONE,
    preview: [{ menu: 'tabs' }, { menu: 'tabs', open: 'menu' }, { menu: 'tabs', open: 'list' }],
    Block: PhoneBlock,
    source: phone,
  },
];
