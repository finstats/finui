import type { ReactNode } from 'react';
import { COMPONENTS } from 'finui:components';
import { Card } from '@/components/ui/card';
import { SectionHeader } from '@/components/ui/page-header';
import { BLOCKS } from '@/blocks';
import { nameOf, sentenceOf } from './names';

const KINDS = [
  { key: 'primitive', title: 'Primitives', line: 'The controls and marks everything else is made of.' },
  { key: 'pattern', title: 'Patterns', line: 'Whole parts of a page: lists, tables, dialogs, menus.' },
  { key: 'chart', title: 'Charts', line: 'Numbers drawn.' },
] as const;

function Group({ title, line, children }: { title: string; line: string; children: ReactNode }) {
  return (
    <section className="landing-group">
      <SectionHeader title={title} sub={line} />
      <div className="landing-grid">{children}</div>
    </section>
  );
}

/** Every component, by kind: the landing's index and the Components page are the same list. */
export function ComponentIndex() {
  return KINDS.map(({ key, title, line }) => (
    <Group key={key} title={title} line={line}>
      {COMPONENTS.filter((c) => c.category === key).map((c) => (
        <Card key={c.name} href={`#/${c.name}`} title={nameOf(c.name)} sub={sentenceOf(c.meta.purpose)} />
      ))}
    </Group>
  ));
}

/** Every block: a card's worth of an app, switched to what it needs. */
export function BlockIndex() {
  return (
    <Group title="Blocks" line="Components put together into something an app needs, with switches for what goes in and the file that draws it.">
      {BLOCKS.map((b) => <Card key={b.key} href={`#/block-${b.key}`} title={b.name} sub={sentenceOf(b.about)} />)}
    </Group>
  );
}
