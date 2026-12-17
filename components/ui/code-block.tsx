import { useState, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { say } from '../../lib/i18n';
import { tokens } from './code-block.plan';
import { CopyButton } from './copy';
import { Segmented } from './segmented';

export interface CodeLineProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  text: string;
  /** The copy button's name. */
  label?: string;
}

/** One line to paste, a command most often, and a way to copy it. */
export function CodeLine({
  text, label = say('code_block.copy_command', 'Copy the command'), className, ...props
}: CodeLineProps) {
  return (
    <div {...props} className={cn('fui-code-block--line', className)}>
      <code className="fui-code-block__text">{text}</code>
      <span className="fui-code-block__copy">
        <CopyButton key={text} text={text} label={label} />
      </span>
    </div>
  );
}

export interface CodePane {
  key: string;
  label: string;
  text: string;
  /** Long lines wrap, as HTML and JSON read best. */
  wrap?: boolean;
  /** Colours the words of TypeScript and JSX; any other code is left plain. */
  lang?: 'tsx';
}

export interface CodeBlockProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** One shown at a time, with a choice between them when there are several. */
  panes: CodePane[];
  /** The key of the pane shown first. */
  defaultValue?: string;
  /** How to use what is shown. */
  note?: ReactNode;
  /** The name of the whole, and of the choice between its panes. */
  label?: string;
  /** As tall as its container, the pane scrolling inside it. */
  fill?: boolean;
}

/** Code to read and take. It reaches the page as text, never as markup. */
export function CodeBlock({
  panes, defaultValue, note, label = say('code_block.label', 'Code'), fill, className, ...props
}: CodeBlockProps) {
  const [chosen, setChosen] = useState(defaultValue);
  const shown = panes.find((pane) => pane.key === chosen) ?? panes[0]!;

  return (
    <section aria-label={label} {...props} className={cn('fui-code-block', fill && 'fui-code-block--fill', className)}>
      <div className="fui-code-block__bar">
        {panes.length > 1 ? (
          <Segmented
            label={label}
            size="sm"
            value={shown.key}
            options={panes.map((pane) => ({ value: pane.key, label: pane.label }))}
            onChange={setChosen}
          />
        ) : (
          <span className="fui-code-block__name">{shown.label}</span>
        )}
        <span>
          <CopyButton
            key={shown.key}
            text={shown.text}
            label={say('code_block.copy_pane', `Copy the ${shown.label}`, { name: shown.label })}
          />
        </span>
      </div>
      {note && <p className="fui-code-block__note">{note}</p>}
      {panes.map((pane) => (
        <pre
          key={pane.key}
          className={cn('fui-code-block__pane', pane.wrap && 'fui-code-block__pane--wrap')}
          data-lang={pane.key}
          tabIndex={0}
          hidden={pane !== shown}
        >
          {pane.lang === 'tsx' ? <Highlighted source={pane.text} /> : pane.text}
        </pre>
      ))}
    </section>
  );
}

function Highlighted({ source }: { source: string }) {
  return tokens(source).map(({ text, kind }, i) => (
    kind ? <span key={i} className={`fui-code-block__${kind}`}>{text}</span> : text
  ));
}
