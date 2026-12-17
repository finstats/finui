// registry.json, worked out from the files: what each component is made of, which others it needs and the tokens it reads.
// Two things in it are decided by hand and kept as they stand: the order of the components (their stylesheets cascade in
// it, so what another one restyles comes first) and each one's category. A new component goes into the file by hand as
// { "name": "…", "category": "…" }, where its CSS belongs. FinUI's QA fails while the file differs from what this writes.
// node tools/build-registry.mjs
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, isMain } from './bundle.mjs';

const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const list = (folder) => fs.readdirSync(path.join(ROOT, folder)).sort();
const unique = (items) => [...new Set(items)];
const found = (text, pattern) => unique([...text.matchAll(pattern)].map((m) => m[1]));

/** The component a class belongs to: fui-card__title and fui-card--link are card's. */
const ownerOf = (className) => className.replace(/^fui-/, '').split(/--|__/)[0];

function describe({ name, category }, names) {
  const mine = list('components/ui').filter((file) => file.startsWith(`${name}.`));
  const parts = mine.filter((file) => file !== `${name}.tsx` && file !== `${name}.css`);
  const css = mine.includes(`${name}.css`) ? read(`components/ui/${name}.css`).replace(/\/\*[\s\S]*?\*\//g, '') : '';
  const code = mine.filter((file) => !file.endsWith('.css')).map((file) => read(`components/ui/${file}`)).join('\n');

  const imported = found(code, /from '\.\/([a-z-]+)(?:\.[a-z-]+)?'/g);
  const styled = found(css, /\.(fui-[A-Za-z0-9_-]+)/g).map(ownerOf);
  const needed = new Set([...imported, ...styled]);

  const set = new Set(found(css, /(?<![(\w-])(--[a-z0-9-]+)\s*:/g));
  const tokens = found(css, /var\((--[a-z0-9-]+)/g).filter((token) => !set.has(token)).sort();

  return {
    name,
    category,
    files: [`${name}.tsx`, ...parts, ...(css ? [`${name}.css`] : [])].map((file) => `components/ui/${file}`),
    tokens,
    requires: names.filter((other) => other !== name && needed.has(other)),
  };
}

/** The registry as it should be, from the one there is. */
export function registryOf(registry) {
  const names = registry.components.map((c) => c.name);
  return {
    ...registry,
    foundation: ['tokens.css', 'base.css', ...list('lib').map((file) => `lib/${file}`)],
    components: registry.components.map((c) => describe(c, names)),
  };
}

export const written = (registry) => `${JSON.stringify(registry, null, 2)}\n`;

if (isMain(import.meta.url)) {
  const registry = registryOf(JSON.parse(read('registry.json')));
  fs.writeFileSync(path.join(ROOT, 'registry.json'), written(registry));
  console.log(`✓ registry.json: ${registry.components.length} components`);
}
