import { CodeBlock, CodeLine } from '@/components/ui/code-block';
import type { Meta } from './meta';

const TSX = `import { Button } from '@/components/ui/button';

// Reads the library again.
export function ReadAgain({ onClick }: { onClick: () => void }) {
  return <Button variant="primary" onClick={onClick}>Read it again</Button>;
}
`;
const CSS = '.reader { display: grid; gap: 12px; }\n';

export const meta: Meta = {
  name: 'code-block',
  purpose: 'Shows code to read and take: a command on one line, or panes of code to choose between, each with a way to copy it.',
  use: 'An install line beside the words that explain it; the TSX and CSS of an example. note says how to use what is shown.',
  avoid: 'Code to run on the page (it is only ever text). Words that are not code: a sentence in a pane reads as something to paste.',
  variants: ['one line', 'panes with a choice between them', 'TypeScript and JSX in colour', 'with a note', 'filling its container'],
  states: ['copied (the copy button says so)'],
  a11y: 'Each pane is focusable (tabindex 0) so a keyboard can scroll it; the choice is a segmented radio group; the copy button is named for what it copies.',
  props: {
    CodeLine: { text: 'The line', label: 'The copy button’s name' },
    CodeBlock: {
      panes: "{ key, label, text, wrap?, lang? }[]: wrap for long lines that wrap, lang 'tsx' for colours",
      defaultValue: 'The key of the pane shown first',
      note: 'How to use what is shown',
      label: 'The name of the whole, and of the choice between its panes',
      fill: 'As tall as its container, the pane scrolling inside it',
    },
  },
  playground: {
    controls: [
      { key: 'kind', label: 'Kind', choices: [['line', 'One line'], ['panes', 'Panes']] },
      { key: 'note', label: 'A note on how to use it' },
    ],
    render: ({ kind, note }) => {
      if (kind === 'panes') {
        return (
          <CodeBlock
            panes={[{ key: 'tsx', label: 'TSX', text: TSX, lang: 'tsx' }, { key: 'css', label: 'CSS', text: CSS }]}
            note={note && 'Import the component and add the CSS.'}
          />
        );
      }
      return (
        <div className="fui-code-block__demo">
          {note && <p>Copies FinUI into ./finui:</p>}
          <CodeLine text="curl -fsSL https://finui.finstats.no/install.sh | sh" />
        </div>
      );
    },
  },
};
