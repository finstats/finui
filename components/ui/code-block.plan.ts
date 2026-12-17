// FinUI: code-block, the rules that are not drawing: which words of a piece of TypeScript, with or without JSX, are
// coloured, and as what. It reads by pattern, not by grammar: enough to read an example by. Pure; tested in FinUI's repository.

export type TokenKind = 'comment' | 'string' | 'tag' | 'attribute' | 'keyword' | 'number';

export interface Token {
  text: string;
  /** Plain text has none. */
  kind?: TokenKind;
}

const KEYWORDS = [
  'as', 'async', 'await', 'break', 'case', 'catch', 'class', 'const', 'continue', 'default', 'delete', 'do',
  'else', 'export', 'extends', 'false', 'finally', 'for', 'from', 'function', 'if', 'import', 'in',
  'instanceof', 'interface', 'let', 'new', 'null', 'of', 'return', 'switch', 'this', 'throw', 'true', 'try',
  'type', 'typeof', 'undefined', 'while',
].join('|');

// The first that fits, from left to right. `words` is what a reader reads between two tags: matched to be left plain, since
// "for", "new" and an apostrophe mean nothing there. After the ">" of a generic comes "(", after a tag among code ";", ")"
// or ",": words begin with none of them.
const READS = {
  words: /(?<=[^\s=]>|^\s*>)(?![();,])[^<>{}]+(?=[<{])|(?<=\})[^<>{}()=;]+(?=<\/)/,
  comment: /\/\*[\s\S]*?\*\/|(?<!:)\/\/.*/,
  string: /(?<!\w)'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`/,
  tag: /(?<=(?<![\w)\]])<|<\/)[A-Za-z][\w.]*/,
  attribute: /(?<=\s)[a-zA-Z][\w-]*(?==["{])/,
  keyword: new RegExp(`(?<![\\w.$])(?:${KEYWORDS})(?![\\w$]|\\??:)`),
  number: /(?<![\w.$])\d[\d_.]*/,
};
const TOKEN = new RegExp(Object.entries(READS).map(([kind, { source }]) => `(?<${kind}>${source})`).join('|'), 'gm');

/** The source in pieces, in order: joined, they are the source again. */
export function tokens(source: string): Token[] {
  const found: Token[] = [];
  let at = 0;
  for (const match of source.matchAll(TOKEN)) {
    const [kind] = Object.entries(match.groups!).find(([, text]) => text !== undefined)!;
    if (kind === 'words') continue;
    if (match.index > at) found.push({ text: source.slice(at, match.index) });
    found.push({ text: match[0], kind: kind as TokenKind });
    at = match.index + match[0].length;
  }
  if (at < source.length) found.push({ text: source.slice(at) });
  return found;
}
