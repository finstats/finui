<p align="center"><img src="logo.svg" width="88" height="88" alt=""></p>

# FinUI

The components [FinStats](https://github.com/finstats/finstats) is built from: buttons, fields, cards, tables, dialogs,
menus, toasts and charts. React components in TypeScript and plain CSS, with nothing to install beside React, light and
dark from one set of tokens. Source you copy and own, in the spirit of shadcn/ui.

**[See FinUI, and try its looks →](https://finui.finstats.no/)** · **[Make it yours in FinUI create →](https://finui.finstats.no/create/)** · **[Read the docs →](https://finstats.no/finui/)**

```sh
curl -fsSL https://finui.finstats.no/install.sh | sh -s -- <code>   # FinUI into ./finui, with the look FinUI create gave you
```

The last words of the installer say how to use it: a path alias for `@/components/ui/*` and one stylesheet to import.

```tsx
import { Button } from '@/components/ui/button';
```

The documentation (what FinUI is, FinUI create, using it, the icons that move, the blocks, and putting
[FinMotion](https://github.com/finstats/finmotion) on top) lives at
**[finstats.no/finui](https://finstats.no/finui/)**. Each component's page on the site shows it, an example to copy
(`examples/`) and what its props do (`gallery/`).

FinUI is written for React 19 and runs on Preact under React's name (`preact/compat`), as FinStats and the site do. An app
on Preact brings two things itself: a guard against `javascript:` links, which React refuses and Preact does not, and the
two attributes Preact writes otherwise (`tabIndex` on SVG, `spellCheck={false}`), as [`site/preact.ts`](site/preact.ts) does.

FinUI's components are developed here (`npm ci`, `npm run check`, `npm run site`). FinStats takes it by commit, as a Rust
package that holds its styles and looks (`Cargo.toml`, `rust/`), and bundles the components itself.

FinUI is free software under the [GNU General Public License v3.0](LICENSE) only, like FinStats. The bundled fonts are
under the SIL Open Font License 1.1; their licences are in `fonts/`.
