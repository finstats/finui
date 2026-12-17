// Where things are. The site is plain files that may lie anywhere (finui.finstats.no, finstats.github.io/finui/), so every
// address is worked out from where its own script was loaded from: <root>/assets/<file>.js.

const ROOT = new URL('../', import.meta.url);

/** A file or a page of the site: at('create/'), at('#/components'). */
export const at = (path: string): string => new URL(path, ROOT).href;

/** The stylesheet this page itself is drawn with: every component's, in one file. */
export const stylesheetAddress = (): string => document.querySelector<HTMLLinkElement>('link[href*="finui.css"]')!.href;

export const FINMOTION = 'https://finmotion.finstats.no/';
export const GITHUB = 'https://github.com/finstats/finui';

/** The line that copies FinUI into a project, with the look `code` names. It is always the published site's: that is where
 *  the installer lives, wherever this copy of the site is looked at. */
export const installLine = (code?: string): string =>
  `curl -fsSL https://finui.finstats.no/install.sh | sh${code ? ` -s -- ${code}` : ''}`;
