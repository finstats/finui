import { Calendar } from '@/components/ui/calendar';
import type { Meta } from './meta';

const RELEASES = {
  '2026-10-02': 'Sintel, season 2, episode 3',
  '2026-10-09': 'Sintel, season 2, episode 4',
  '2026-10-14': 'Tears of Steel',
  '2026-10-22': 'Cosmos Laundromat',
  '2026-10-30': 'Spring',
};

export const meta: Meta = {
  name: 'calendar',
  purpose: 'A month to pick in: one day, several days, or a range from one day to another.',
  use: 'Choosing when: a day to look at, the days of a plan, the week a report covers. Marks show what is on a day.',
  avoid: 'A date somebody types better than they find (a birthday years back: a field). A time of day (time slots).',
  variants: ['one day', 'several days', 'a range', 'within limits', 'week starting Sunday', 'two months'],
  states: ['today', 'picked', 'in a range', 'marked', 'outside the month', 'not allowed', 'focus-visible'],
  a11y: "A grid of day buttons, one in the tab order; arrows move a day or a week, Home/End to the week's ends, Page Up/Down a month (with Shift a year), Enter or Space picks. Each day is named in full, with its mark; the month is announced as it changes.",
  props: {
    Calendar: {
      mode: "'single' | 'multiple' | 'range'",
      value: "A day ('YYYY-MM-DD'), an array of days, or { from, to }",
      onChange: '(value) => …, in the same shape',
      defaultValue: 'What is picked to begin with, for a calendar that holds its own state',
      month: 'The month it opens on, as any day in it',
      marks: "What is on a day: { '2026-10-14': 'Tears of Steel' }",
      min: 'The first day that can be picked',
      max: 'The last one',
      limit: 'The most days in multiple',
      weekStart: '1 for Monday, 0 for Sunday',
      months: '2 for two months side by side',
      sixWeeks: 'Six weeks whatever the month, so that what is under it stays where it is',
      locale: 'The language of its months and days; the app’s unless told',
      label: 'Names it',
    },
  },
  playground: {
    controls: [
      { key: 'mode', label: 'Picks', choices: [['single', 'One day'], ['multiple', 'Several days'], ['range', 'A range']] },
      { key: 'marks', label: 'Marked days', on: true },
      { key: 'limits', label: 'Within limits' },
      { key: 'sunday', label: 'Week starts on Sunday' },
      { key: 'two', label: 'Two months' },
    ],
    render: ({ mode, marks, limits, sunday, two }) => (
      <Calendar
        key={`${mode} ${two}`}
        mode={mode}
        month="2026-10-01"
        defaultValue={mode === 'single' ? '2026-10-09' : null}
        limit={5}
        marks={marks ? RELEASES : {}}
        min={limits ? '2026-10-02' : null}
        max={limits ? '2026-11-20' : null}
        weekStart={sunday ? 0 : 1}
        months={two ? 2 : 1}
        locale="en-GB"
      />
    ),
  },
};
