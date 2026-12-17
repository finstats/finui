// What FinUI's tools share of esbuild: TypeScript bundled for a page, and TypeScript read from Node.
import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';

export const ROOT = path.resolve(import.meta.dirname, '..');

/** The site runs on Preact, under React's name: the same components, a tenth of the download. */
const PREACT = { react: 'preact/compat', 'react-dom': 'preact/compat' };

/** `import text from './button.tsx?source'`: a file as the text it is, which is how the site shows the code it runs. */
const source = {
  name: 'source',
  setup(build) {
    build.onResolve({ filter: /\?source$/ }, async ({ path: wanted, ...from }) => {
      const { path: file, errors } = await build.resolve(wanted.replace(/\?source$/, ''), { resolveDir: from.resolveDir, importer: from.importer, kind: from.kind });
      return errors.length ? { errors } : { path: file, namespace: 'source' };
    });
    build.onLoad({ filter: /.*/, namespace: 'source' }, ({ path: file }) => ({ contents: fs.readFileSync(file, 'utf8'), loader: 'text', watchFiles: [file] }));
  },
};

/** `import { COMPONENTS } from 'finui:components'`: every component of registry.json with its page (gallery/), its example
 *  and the example's source, so that a component is on the site because it is in the registry. */
const components = {
  name: 'components',
  setup(build) {
    build.onResolve({ filter: /^finui:components$/ }, () => ({ path: 'components', namespace: 'finui' }));
    build.onLoad({ filter: /.*/, namespace: 'finui' }, () => {
      const registry = JSON.parse(fs.readFileSync(path.join(ROOT, 'registry.json'), 'utf8'));
      const imports = registry.components.map(({ name }, i) => [
        `import { meta as meta${i} } from '@/gallery/${name}';`,
        `import * as example${i} from '@/examples/${name}';`,
        `import source${i} from '@/examples/${name}.tsx?source';`,
      ].join('\n'));
      const entries = registry.components.map(({ name, category }, i) => `{ name: '${name}', category: '${category}', meta: meta${i}, Example: Object.values(example${i})[0], source: source${i} }`);
      return { contents: `${imports.join('\n')}\nexport const COMPONENTS = [\n  ${entries.join(',\n  ')},\n];\n`, resolveDir: ROOT, loader: 'ts' };
    });
  },
};

/** Bundles for a browser; `options` are esbuild's own. Answers its result. */
export const bundle = (options) => build({
  absWorkingDir: ROOT,
  bundle: true,
  format: 'esm',
  target: 'es2023',
  jsx: 'automatic',
  alias: PREACT,
  plugins: [source, components],
  logLevel: 'error',
  ...options,
});

/** TypeScript modules of FinUI's, imported into Node as one: their own imports have no extension, which Node does not read. */
export async function load(...files) {
  // Beside the packages, so that what it imports of them is found.
  const cache = path.join(ROOT, 'node_modules/.cache');
  fs.mkdirSync(cache, { recursive: true });
  const folder = fs.mkdtempSync(path.join(cache, 'finui-'));
  const outfile = path.join(folder, 'module.mjs');
  try {
    await bundle({ stdin: { contents: files.map((file) => `export * from './${file}';`).join('\n'), resolveDir: ROOT }, outfile, platform: 'node', alias: {}, packages: 'external' });
    return await import(outfile);
  } finally {
    fs.rmSync(folder, { recursive: true, force: true });
  }
}

/** True when `url` (an import.meta.url) is the script Node was started with. */
export const isMain = (url) => process.argv[1] !== undefined && path.resolve(process.argv[1]) === path.resolve(new URL(url).pathname);
