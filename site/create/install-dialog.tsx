import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { CodeBlock, CodeLine } from '@/components/ui/code-block';
import { Icon } from '@/components/ui/icon';
import { Modal } from '@/components/ui/modal';
import { Segmented } from '@/components/ui/segmented';
import { chosen, encode, overlay, styleOf, stylesheet, type Choice } from '@/create/preset';
import registry from '@/registry.json';
import { at, installLine } from '../addresses';
import { PRESETS } from '../presets';

const WAYS = [{ value: 'shell', label: 'Terminal' }, { value: 'file', label: 'Download' }, { value: 'tokens', label: 'Tokens only' }];

/** What was chosen, in words: "Style: Noir · Accent: Teal". */
function inWords(choice: Choice): string {
  const picked = chosen(PRESETS, choice).filter((_, i) => choice[i]).map(([axis, option]) => `${axis.label}: ${option.label}`);
  const style = styleOf(PRESETS, choice);
  if (style && picked.length) picked.unshift(`Style: ${style.label}`);
  return picked.join(' · ') || 'FinUI as it ships: every choice at its default.';
}

interface InstallDialogProps {
  open: boolean;
  onClose: () => void;
  choice: Choice;
}

/** The ways to take a preset home: the command, one stylesheet, or its tokens alone. */
export function InstallDialog({ open, onClose, choice }: InstallDialogProps) {
  return (
    <Modal open={open} onClose={onClose} title="Take it home" wide>
      <Ways choice={choice} />
    </Modal>
  );
}

function Ways({ choice }: { choice: Choice }) {
  const [way, setWay] = useState('shell');
  return (
    <div className="create-install">
      <p>{inWords(choice)}</p>
      <Segmented label="How to take it" size="sm" options={WAYS} value={way} onChange={setWay} />
      <Pane shown={way === 'shell'}><Terminal code={encode(choice)} /></Pane>
      <Pane shown={way === 'file'}><Download choice={choice} /></Pane>
      <Pane shown={way === 'tokens'}><Tokens css={overlay(PRESETS, choice)} /></Pane>
      <p className="create-install__foot muted">
        FinUI is free software under the GNU GPL v3. Inter and JetBrains Mono are under the SIL Open Font License, whose texts come with them.
      </p>
    </div>
  );
}

function Pane({ shown, children }: { shown: boolean; children: ReactNode }) {
  return <div className="create-install__pane" hidden={!shown}>{children}</div>;
}

function Terminal({ code }: { code: string }) {
  return (
    <>
      <p className="muted">
        Copies FinUI into ./finui: the components as React in TypeScript (.tsx), the tokens with this preset’s values after their own, the base
        styles, the fonts and the licence. Nothing but curl and sh; FinUI is source you own, so change anything after.
      </p>
      <CodeLine text={installLine(code)} />
      <p className="muted">One stylesheet instead of the source, with the fonts beside it:</p>
      <CodeLine text={`${installLine(code)} --css`} />
    </>
  );
}

function Download({ choice }: { choice: Choice }) {
  const name = `finui-${encode(choice)}.css`;
  async function download() {
    const css = await stylesheet(registry, async (file) => (await fetch(at(file))).text(), overlay(PRESETS, choice));
    save(name, css);
  }
  return (
    <>
      <p className="muted">
        Every stylesheet in one file, this preset’s tokens after tokens.css. It reads its fonts from fonts/ beside it, which the
        command with --css brings.
      </p>
      <Button variant="primary" onClick={download}><Icon name="download" size={14} />Download {name}</Button>
    </>
  );
}

function Tokens({ css }: { css: string }) {
  return (
    <>
      <p className="muted">The preset’s tokens alone, to put after tokens.css in a FinUI you already have.</p>
      {css
        ? <CodeBlock label="Tokens" panes={[{ key: 'css', label: 'The preset’s tokens', text: css, wrap: true }]} />
        : <p className="muted">Nothing to change: every choice is at its default, so tokens.css is the whole of it.</p>}
    </>
  );
}

/** Hands the browser a file to keep. */
function save(name: string, css: string) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([css], { type: 'text/css' }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
