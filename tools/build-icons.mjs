// Every icon as a file of its own: <folder>/<name>.svg as <Icon> draws it, and <folder>/animated/<name>.svg as it moves,
// its motion inside it. Both draw in currentColor. The site publishes them at icons/; any folder will do.
// node tools/build-icons.mjs <folder>
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, isMain, load } from './bundle.mjs';

const { iconNames, iconSvg } = await load('lib/icons.ts');
const { animatedSvg } = await load('components/ui/animated-icon.svg.ts');

/** Writes every icon, still and moving, into `out`; answers how many icons there are. */
export function buildIcons(out) {
  const css = fs.readFileSync(path.join(ROOT, 'components/ui/animated-icon.css'), 'utf8');
  fs.mkdirSync(path.join(out, 'animated'), { recursive: true });
  const names = iconNames();
  for (const name of names) {
    fs.writeFileSync(path.join(out, `${name}.svg`), iconSvg(name));
    fs.writeFileSync(path.join(out, 'animated', `${name}.svg`), animatedSvg(name, css));
  }
  return names.length;
}

if (isMain(import.meta.url)) {
  const out = process.argv[2];
  if (!out) { console.error('node tools/build-icons.mjs <folder>'); process.exit(1); }
  console.log(`✓ ${buildIcons(path.resolve(out))} icons, still and animated, in ${out}`);
}
