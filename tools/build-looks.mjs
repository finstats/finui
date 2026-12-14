// One small file of tokens for each option a preset can choose: p/<axis>/<option>.css, none for an axis' first option,
// which sets nothing. They are kept in the repository, for what reads FinUI without Node (rust/, which FinStats is built
// with); FinUI's QA fails while they differ from what this writes.
// node tools/build-looks.mjs
import fs from 'node:fs';
import path from 'node:path';
import { tokens, faces } from '../create/preset.js';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

/** [path, css] of every option there is. An option's tokens alone; read in axis order, a later axis sets a token last, as
 *  tokens() lets it win. */
export const looks = (presets) => presets.axes.flatMap((axis, a) => axis.options.flatMap((option, o) => {
  if (!o) return [];
  const choice = presets.axes.map((_, i) => (i === a ? o : 0));
  return [[`p/${a}/${o}.css`, `/* ${axis.label}: ${option.label} */\n${faces(presets, choice)}:root {\n${tokens(presets, choice).map(([t, v]) => `  ${t}: ${v};\n`).join('')}}\n`]];
}));

const README = `# p: the options of a preset

Every look FinUI create can make, as ready-made files. A folder is one choice (the accent, the font, the corners), in the
order of \`create/presets.json\`; a file is one option of it, with only the tokens that option sets. A preset's code picks
one file for each of its digits: \`0201\` is \`p/1/2.css\` and \`p/3/1.css\`, and 0 leaves a choice as FinUI ships it.

Written by \`node tools/build-looks.mjs\`. Do not edit them: change \`create/presets.json\` and run it again.
`;

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  fs.rmSync(path.join(root, 'p'), { recursive: true, force: true });
  const files = looks(JSON.parse(fs.readFileSync(path.join(root, 'create/presets.json'), 'utf8')));
  for (const [f, css] of files) { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.writeFileSync(path.join(root, f), css); }
  fs.writeFileSync(path.join(root, 'p/README.md'), README);
  console.log(`✓ ${files.length} files in p/`);
}
