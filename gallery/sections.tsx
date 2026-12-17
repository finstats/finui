import { SectionLayout, SectionNav, type Section } from '@/components/ui/sections';
import type { Meta } from './meta';

const SECTIONS: Section[] = [
  { key: 'overview', label: 'Overview', icon: 'server' },
  { key: 'jobs', label: 'Jobs', icon: 'clock' },
  { key: 'log', label: 'Log', icon: 'log', group: 'History' },
];

const SAYS = { overview: 'How the server is doing.', jobs: 'What Jellyfin is doing, live.', log: 'What happened, newest first.' };

export const meta: Meta = {
  name: 'sections',
  purpose: 'Shows one section of a long page at a time, with the list of all of them to move between.',
  use: 'A page of many independent parts (Settings, Server, the gallery). Each section has its own address, so a link lands on it.',
  avoid: 'Folding sections open and closed: the list navigates instead. Two levels of lists.',
  variants: ['groups with titles', 'a row of chips on a phone'],
  states: ['the open section (aria-current="page")', 'is-hit: a row a link pointed at, marked for a moment (reveal)'],
  a11y: 'A <nav> of links; the open one says aria-current="page". reveal() can move the focus to the row it marks.',
  props: {
    SectionNav: {
      base: 'The page’s address: a section’s is base/key',
      sections: '[{ key, label, icon, group }]',
      current: 'The key of the open one',
      label: 'The list’s name for a screen reader',
    },
    SectionLayout: { nav: 'The list', children: 'The open section, in an element of class fui-sections__body' },
    'reveal(id, focus)': { '': 'Scrolls to an element, marks it for a moment, and can focus its first control' },
  },
  playground: {
    controls: [
      { key: 'open', label: 'Open', choices: [['jobs', 'Jobs'], ['overview', 'Overview'], ['log', 'Log']] },
      { key: 'groups', label: 'In groups', on: true },
    ],
    render: ({ open, groups }) => {
      const sections = groups ? SECTIONS : SECTIONS.map((section) => ({ ...section, group: null }));
      return (
        <SectionLayout nav={<SectionNav base="#" sections={sections} current={open} label="Example sections" />}>
          <div className="fui-sections__body"><p>{SAYS[open as keyof typeof SAYS]}</p></div>
        </SectionLayout>
      );
    },
  },
};
