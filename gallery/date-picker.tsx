import { DatePicker } from '@/components/ui/date-picker';
import type { Meta } from './meta';

export const meta: Meta = {
  name: 'date-picker',
  purpose: 'Takes a day, typed in the ways people write one or picked on a calendar that opens under the field.',
  use: 'A day in a form: when a backup should start, a release date, the first day of a range to keep. min and max bound it; the day chosen is said in full under the field.',
  avoid: 'How far back to look (date-range). Several days or a range on the page (calendar, in its multiple or range mode). A time of day alone.',
  variants: ['empty', 'a day chosen', 'with limits', 'the calendar open'],
  states: ['open', 'a day typed that is not one (an error in words)'],
  a11y: 'A labelled text input; the button that opens the calendar says what it does and whether it is open (aria-expanded); the calendar is a dialog Esc closes; the day chosen is announced in full.',
  props: {
    DatePicker: {
      label: 'What day it is',
      value: "The day, as 'YYYY-MM-DD'; null for none",
      onChange: '(day) => …; null when the field is emptied',
      defaultValue: 'The day to begin with, for a picker that holds its own state',
      min: 'The first day that can be chosen',
      max: 'The last one',
      format: '(day) => how the field writes the day chosen, in place of its own short form',
      parse: '(text) => the day typed, or null to leave it to the picker. One of them must read what format writes',
      defaultOpen: 'Starts with the calendar shown',
      id: 'When two pickers share a label',
    },
  },
  playground: {
    controls: [
      { key: 'value', label: 'A day chosen', on: true },
      { key: 'limits', label: 'Only this month' },
      { key: 'open', label: 'The calendar open' },
    ],
    render: ({ value, limits, open }) => (
      <div className="fui-date-picker__demo">
        <DatePicker
          key={`${value} ${open}`}
          label="First backup"
          defaultValue={value ? '2026-10-09' : null}
          min={limits ? '2026-10-01' : null}
          max={limits ? '2026-10-31' : null}
          defaultOpen={open}
        />
      </div>
    ),
  },
};
