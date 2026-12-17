// A block's CSS, to copy beside its file: the rules of blocks.css that style what it draws. Pure text work.

/** FinUI's block classes in a piece of HTML, each once. */
export const classesIn = (html: string): string[] => [...new Set(html.match(/\bblk-[\w-]+/g))];

/** The rules of `sheet` that style any of `classes`, each with the comment above it; '' for none. */
export function rulesFor(sheet: string, classes: string[]): string {
  if (!classes.length) return '';
  const wanted = new RegExp(`\\.(${classes.join('|')})(?![\\w-])`);
  const rules: string[] = [];
  let comment = '';
  for (const [, said, selector, body] of sheet.matchAll(/(\/\*[\s\S]*?\*\/)|([^{}]+)\{([^{}]*)\}/g)) {
    if (said) {
      comment = said;
      continue;
    }
    if (wanted.test(selector!)) {
      if (comment) rules.push(comment);
      rules.push(`${selector!.trim()} {${body}}`);
    }
    comment = '';
  }
  return rules.length ? `${rules.join('\n')}\n` : '';
}
