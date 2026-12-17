import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Hero } from '@/components/ui/hero';
import type { Meta } from './meta';

export const meta: Meta = {
  name: 'hero',
  purpose: 'Opens a landing page: what it is in a large title, a line or two under it, what to do next, and the thing itself beside it.',
  use: 'Once, at the top of a page that introduces something: a project’s site, a feature’s first screen. aside holds what it is about, shown rather than told.',
  avoid: 'A page that does a job (a dashboard opens on its numbers, with page-header). A second one further down.',
  variants: ['with something beside it', 'with actions', 'with more under the actions'],
  states: [],
  a11y: 'The page’s one <h1>. The actions are buttons or links, in reading order after the words.',
  props: {
    Hero: {
      title: 'What it is',
      lede: 'A line or two under it',
      actions: 'What to do next',
      aside: 'The thing itself, beside the words',
      children: 'What goes under the actions: a picker, an install line',
    },
  },
  playground: {
    controls: [
      { key: 'aside', label: 'Something beside it', on: true },
      { key: 'actions', label: 'Actions', on: true },
    ],
    render: ({ aside, actions }) => (
      <Hero
        title="Every evening on your server, counted."
        lede="Who watched what, for how long and on what: read from Jellyfin, kept on your own machine."
        actions={actions && <><Button variant="primary">Get started</Button><Button>Read the docs</Button></>}
        aside={aside && <Card title="Last night"><p>3 people, 4 films, 6h 12m.</p></Card>}
      />
    ),
  },
};
