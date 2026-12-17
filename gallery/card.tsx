import { Button } from '@/components/ui/button';
import { Card, ChartCard } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import type { Meta } from './meta';

const DEVICES = ['Living room TV', 'Phone', 'Laptop'];

export const meta: Meta = {
  name: 'card',
  purpose: 'A surface for one thing: a heading, an optional line under it, actions on the right, and a body.',
  use: 'One card per question a page answers. Flush when the body is a table or a list with its own edges. ChartCard when the same data reads as a chart and as a table.',
  avoid: 'Cards inside cards. A card for a single number (StatTile). Folding a card away: content stays visible, and long pages get a list to jump with.',
  variants: ['plain', 'with sub and actions', 'flush', 'a link (the whole card)', 'ChartCard (chart ⇄ table)'],
  states: ['is-hit (a link landed on it, marked for a moment)'],
  a11y: 'A <section> with an <h2> heading. ChartCard’s switch is a toggle button (aria-pressed) whose label says what it shows next.',
  props: {
    Card: {
      title: 'The heading',
      sub: 'A line under it',
      actions: 'What stands on the right of the title',
      flush: 'The body reaches the card’s edges: for a table or a list that draws its own',
      href: 'Makes the whole card a link',
      children: 'The body',
      '...props': 'Everything a <section> takes; an id makes it a place a link can land',
    },
    ChartCard: {
      'title, sub, flush': 'As on Card',
      controls: 'What stands before the switch: a choice of measure, a legend',
      chart: 'The chart',
      table: 'The same data as a table; without one there is no switch',
    },
  },
  playground: {
    controls: [
      { key: 'sub', label: 'A line under the title', on: true },
      { key: 'action', label: 'An action', on: true },
      { key: 'flush', label: 'Flush, for a list' },
      { key: 'link', label: 'The whole card a link' },
      { key: 'chart', label: 'A chart that is also a table' },
    ],
    // A link card has no actions of its own (the whole card is the one thing to press), so it leaves that switch be.
    render: ({ sub, action, flush, link, chart }) => {
      const films = <p>Big Buck Bunny, Sintel and Tears of Steel.</p>;
      const arrived = sub && 'What arrived this month';

      if (link) return <Card href="#" title="Recently added" sub={arrived}>{films}</Card>;
      if (chart) {
        return (
          <ChartCard
            title="Plays"
            sub={sub && 'This week'}
            chart={<p>42 plays this week.</p>}
            table={<table><tbody><tr><th>Plays</th><td>42</td></tr></tbody></table>}
          />
        );
      }
      return (
        <Card
          title={flush ? 'Devices' : 'Recently added'}
          sub={arrived}
          flush={flush}
          actions={action && <Button size="sm" variant="ghost">Everything in it<Icon name="chevronRight" size={13} /></Button>}
        >
          {flush ? <ul className="fui-card__demo-list">{DEVICES.map((name) => <li key={name}>{name}</li>)}</ul> : films}
        </Card>
      );
    },
  },
};
