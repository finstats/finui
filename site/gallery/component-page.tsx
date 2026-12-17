import { useState } from 'react';
import type { ComponentEntry } from 'finui:components';
import { Card } from '@/components/ui/card';
import { CodeBlock, CodeLine } from '@/components/ui/code-block';
import { Fact, Facts } from '@/components/ui/facts';
import { SectionHeader } from '@/components/ui/page-header';
import { ThemeFrame } from '@/components/ui/theme-frame';
import type { Meta } from '@/gallery/meta';
import { installLine } from '../addresses';
import type { Scheme } from '../theme';
import { Frames, useView, ViewSwitch } from './frames';
import { exportOf, nameOf } from './names';
import { optionsOf, Playground } from './playground';
import { Workbench } from './workbench';

/** One component: the example to play with, how it is used in an app, and what there is to know of it. */
export function ComponentPage({ component, scheme }: { component: ComponentEntry; scheme: Scheme }) {
  const { name, meta } = component;
  const { controls, render } = meta.playground;
  const [view, setView] = useView();
  const [options, setOptions] = useState(() => optionsOf(controls));

  return (
    <Workbench
      list="components"
      current={name}
      title={<>{nameOf(name)} <span className="mono muted">{name}</span></>}
      purpose={meta.purpose}
      tools={<ViewSwitch view={view} onView={setView} />}
    >
      <Playground name={name} controls={controls} options={options} onOptions={setOptions}>
        {/* Drawn afresh for each set of options: what an example holds itself starts from them. */}
        <Frames key={JSON.stringify(options)} view={view} scheme={scheme}>{render(options)}</Frames>
      </Playground>
      <Usage component={component} scheme={scheme} />
      <Reference meta={meta} />
    </Workbench>
  );
}

/** The component in an app's code: the file itself, complete, beside what it draws. */
function Usage({ component: { name, meta, Example, source }, scheme }: { component: ComponentEntry; scheme: Scheme }) {
  return (
    <section className="wb-usage">
      <SectionHeader title="Use it" sub="Copied into your project with the rest of FinUI, then imported from there. The example is the file beside it, as it stands." />
      <div className="wb-usage__lines">
        <CodeLine text={installLine()} label="Copy the install line" />
        <CodeLine text={importLine(name, meta, source)} label="Copy the import line" />
      </div>
      <div className="wb-usage__example">
        <ThemeFrame scheme={scheme} className="wb-usage__stage"><Example /></ThemeFrame>
        <CodeBlock label="The example’s code" fill panes={[{ key: 'tsx', label: `${name}.tsx`, text: source, lang: 'tsx' }]} />
      </div>
    </section>
  );
}

/** How the component is imported: as its example imports it, else by the name its file gives it. */
function importLine(name: string, meta: Meta, source: string): string {
  const path = `@/components/ui/${name}`;
  const written = source.split('\n').find((line) => line.startsWith('import ') && line.endsWith(` from '${path}';`));
  return written ?? `import { ${Object.keys(meta.props).find((key) => /^\w+$/.test(key)) ?? exportOf(name)} } from '${path}';`;
}

/** What there is to know: when to use it and when not, its looks and states, and what each prop does. */
function Reference({ meta }: { meta: Meta }) {
  const about: [label: string, text: string][] = [
    ['Use it', meta.use],
    ['Not for', meta.avoid],
    ['Variants', meta.variants.join(', ')],
    ['States', meta.states.join(', ')],
    ['Accessibility', meta.a11y],
  ];
  return (
    <div className="wb-docs">
      <Card title="About">
        <Facts>
          {about.filter(([, text]) => text).map(([label, text]) => <Fact key={label} label={label} wide>{text}</Fact>)}
        </Facts>
      </Card>
      <div className="wb-props">
        {Object.entries(meta.props).map(([exported, props]) => <Props key={exported} of={exported} props={props} />)}
      </div>
    </div>
  );
}

/** What one export takes. Under no name ('') stands what is to be said of the whole. */
function Props({ of, props: { '': whole, ...props } }: { of: string; props: Record<string, string> }) {
  const each = Object.entries(props);
  return (
    <Card title={<span className="mono">{of}</span>} sub={whole ?? (/^[A-Z]/.test(of) ? 'Props' : undefined)}>
      {each.length > 0 && (
        <Facts>
          {each.map(([prop, does]) => <Fact key={prop} label={<span className="mono">{prop}</span>} wide>{does}</Fact>)}
        </Facts>
      )}
    </Card>
  );
}
