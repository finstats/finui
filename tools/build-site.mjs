// The site the pages workflow publishes at https://finui.finstats.no/, as plain files any static server can hand out, from
// any folder of it: every address in them is relative. It holds
//   index.html, create/       the gallery and FinUI create, bundled (assets/)
//   components/, lib/, …      FinUI itself as it is in the repository, for the installer to fetch
//   finui.css                 every stylesheet joined
//   p/<axis>/<option>.css     the tokens of each option a preset can choose (build-looks.mjs)
//   icons/                    every icon as a file of its own, still and animated (build-icons.mjs)
//   install.sh                with the lists it needs filled in
// node tools/build-site.mjs <folder>
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { stylesheet } from '../create/preset.ts';
import { buildIcons } from './build-icons.mjs';
import { looks } from './build-looks.mjs';
import { bundle, isMain, ROOT } from './bundle.mjs';

/** The site's pages: the template in site/, and where it is published. */
const PAGES = [['index.html', 'index.html'], ['create.html', 'create/index.html']];

const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
/** A few characters that change when the text does, so that a browser never shows an old file under a new page. */
const stamp = (text) => createHash('sha256').update(text).digest('hex').slice(0, 10);

export async function build(out) {
  const registry = JSON.parse(read('registry.json'));
  const presets = JSON.parse(read('create/presets.json'));
  const library = [...registry.foundation, ...registry.components.flatMap((c) => c.files), 'registry.json', 'LICENSE'];
  // The fonts every install brings: those base.css names, faces and licences. A preset's own come with its option files.
  const fonts = [...new Set([...read('base.css').matchAll(/fonts\/([A-Za-z0-9._-]+)/g)].map((m) => m[1]))].sort();

  const write = (file, text) => {
    fs.mkdirSync(path.dirname(path.join(out, file)), { recursive: true });
    fs.writeFileSync(path.join(out, file), text);
  };
  const copy = (file) => fs.cpSync(path.join(ROOT, file), path.join(out, file), { recursive: true });

  fs.mkdirSync(out, { recursive: true });
  // Bundles of an earlier build, under other names.
  fs.rmSync(path.join(out, 'assets'), { recursive: true, force: true });
  // Every font: a preset may name any.
  for (const file of [...library, 'fonts', 'create/presets.json', 'logo.svg', 'mark-light.svg', 'mark-dark.svg']) copy(file);

  const css = await stylesheet(registry, read);
  write('finui.css', css);
  for (const [file, text] of looks(presets)) write(file, text);
  buildIcons(path.join(out, 'icons'));

  const built = await bundlePages(out);
  // finui.css keeps its name, which the installer fetches it by, and tells its pages apart from an older one by its query.
  built.set('finui.css', `finui.css?v=${stamp(css)}`);
  for (const [template, page] of PAGES) write(page, filledIn(template, page, built));

  write('install.sh', read('tools/install.sh')
    .replace('@COUNTS@', presets.axes.map((axis) => axis.options.length).join(' '))
    .replace('@FILES@', library.join(' '))
    .replace('@FONTS@', fonts.join(' ')));
}

/** Whose code is in the bundles besides our own: each package, its version and licence, and the licence as it came with it. */
function notice(metafile) {
  const folders = new Set(Object.keys(metafile.inputs).map((file) => /^.*node_modules\/(?:@[^/]+\/)?[^/]+/.exec(file)?.[0]).filter(Boolean));
  return [...folders].sort().map((folder) => {
    const dir = path.join(ROOT, folder);
    const { name, version, license, repository } = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
    const address = String(repository?.url ?? repository ?? '').replace(/^git\+|\.git$/g, '').replace(/^(?=[\w-]+\/[\w.-]+$)/, 'https://github.com/');
    const text = fs.readdirSync(dir).find((file) => /^licen[sc]e/i.test(file));
    if (!text) throw new Error(`${name} ships no licence file: say how it may be passed on before it is bundled`);
    return `${name} ${version}, ${license}, ${address}\n\n${fs.readFileSync(path.join(dir, text), 'utf8').trim()}\n`;
  }).join(`\n${'-'.repeat(78)}\n\n`);
}

/** Bundles what the templates name into assets/, each under a name that changes with what is in it; answers the published
 *  path of each, by the path a template gives it. */
async function bundlePages(out) {
  const named = new Set(PAGES.flatMap(([template]) => [...localFiles(read(`site/${template}`))]));
  const { metafile } = await bundle({
    entryPoints: [...named].map((file) => `site/${file}`),
    outdir: path.join(out, 'assets'),
    entryNames: '[name]-[hash]',
    chunkNames: '[name]-[hash]',
    splitting: true,
    minify: true,
    metafile: true,
    external: ['fonts/*'],
    banner: { js: '/*! With code of others: see third-party.txt on this site. */' },
    define: { 'process.env.NODE_ENV': '"production"' },
  });
  fs.writeFileSync(path.join(out, 'third-party.txt'), notice(metafile));
  const entries = Object.entries(metafile.outputs).filter(([, { entryPoint }]) => entryPoint);
  return new Map(entries.map(([file, { entryPoint }]) => [
    path.relative('site', entryPoint),
    path.relative(out, path.join(ROOT, file)),
  ]));
}

const ADDRESS = /(?<=<(?:link rel="stylesheet" href|script type="module" src)=")([^"]+)/g;

/** The files of site/ a template loads; finui.css is made, not bundled. */
const localFiles = (html) => [...html.matchAll(ADDRESS)].map((m) => m[1]).filter((file) => file !== 'finui.css');

/** A template as it is published at `page`: without its comments, and with the built files in place of those it names. */
function filledIn(template, page, built) {
  const up = '../'.repeat(page.split('/').length - 1);
  return read(`site/${template}`)
    .replace(/\s*<!--[\s\S]*?-->/g, '')
    .replace(ADDRESS, (file) => {
      if (!built.has(file)) throw new Error(`site/${template} names ${file}, which was not built`);
      return up + built.get(file);
    });
}

if (isMain(import.meta.url)) {
  const out = process.argv[2];
  if (!out) { console.error('node tools/build-site.mjs <folder>'); process.exit(1); }
  await build(path.resolve(out));
  console.log(`✓ the site is in ${out}`);
}
