import { useEffect, useRef, useState, type RefObject } from 'react';
import { CodeBlock } from '@/components/ui/code-block';
import { CopyButton } from '@/components/ui/copy';
import { Segmented } from '@/components/ui/segmented';
import { cn } from '@/lib/cn';
import { blockName, type BlockEntry } from '@/blocks';
import { classesIn, rulesFor } from '@/blocks/css';
import blocksCss from '@/blocks/blocks.css?source';
import { installLine } from '../addresses';
import type { Scheme } from '../theme';
import { Frames, useView, ViewSwitch } from './frames';
import { optionsOf, Playground } from './playground';
import { Workbench } from './workbench';

const TABS = [{ value: 'preview', label: 'Preview' }, { value: 'code', label: 'Code' }];

/** A block: the example and its switches, and in the same place its code. */
export function BlockPage({ block, scheme }: { block: BlockEntry; scheme: Scheme }) {
  const { Block, controls } = block;
  const [view, setView] = useView();
  const [tab, setTab] = useState('preview');
  const [options, setOptions] = useState(() => optionsOf(controls));
  const canvas = useRef<HTMLDivElement>(null);
  const html = useDrawn(canvas);

  return (
    <Workbench
      list="blocks"
      current={`block-${block.key}`}
      title={block.name}
      purpose={`${block.about} Each switch is a prop of the component that draws it.`}
      tools={
        <>
          <span className="demo-block__head"><CopyButton text={html} label={`Copy the HTML of ${block.name}`} /></span>
          <Segmented label="Preview or code" size="sm" options={TABS} value={tab} onChange={setTab} />
          <ViewSwitch view={view} onView={setView} />
        </>
      }
    >
      <div className={cn('wb-area', block.wide && 'is-wide')} data-tab={tab}>
        <Playground name={block.key} controls={controls} options={options} onOptions={setOptions} canvas={canvas}>
          <Frames key={JSON.stringify(options)} view={view} scheme={scheme}><Block {...options} /></Frames>
        </Playground>
        <div className="wb-codebox"><BlockCode block={block} html={html} /></div>
      </div>
    </Workbench>
  );
}

/** The HTML of the block as it is drawn now, kept up as it changes. */
function useDrawn(canvas: RefObject<HTMLDivElement | null>): string {
  const [html, setHtml] = useState('');
  useEffect(() => {
    const read = () => setHtml(canvas.current!.querySelector('.demo-frame')!.innerHTML);
    read();
    const watch = new MutationObserver(read);
    watch.observe(canvas.current!, { childList: true, subtree: true, attributes: true, characterData: true });
    return () => watch.disconnect();
  }, [canvas]);
  return html;
}

/** The file that drew the block, to paste into a project with FinUI in it, the CSS of the classes it draws, and its HTML. */
function BlockCode({ block: { key, source }, html }: { block: BlockEntry; html: string }) {
  const css = rulesFor(blocksCss, classesIn(html)) || '/* Nothing to add: FinUI’s own stylesheets draw this block. */\n';
  return (
    <CodeBlock
      label="Code"
      fill
      className="demo-code"
      note={
        <>
          With FinUI in ./finui ({installLine()}) and its stylesheet on the page: add the CSS, save the file and put{' '}
          <code className="mono">{`<${blockName(key)} />`}</code> where it belongs. The HTML is the same block, drawn once, without its behaviour.
        </>
      }
      panes={[
        { key: 'tsx', label: 'React', text: source, lang: 'tsx' },
        { key: 'css', label: 'CSS', text: css },
        { key: 'html', label: 'HTML', text: html, wrap: true },
      ]}
    />
  );
}
