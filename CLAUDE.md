# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

FinUI is FinStats' component library (`github.com/finstats/finui`). How it is developed (the rule checker, the tests,
test-first) is in `qa/CLAUDE.md`, beside the suite it describes: `qa/` is a link (ignored here) to the `finui/` folder of the
public QA repository (`github.com/finstats/qa`, cloned beside FinUI as `../qa`; `../qa/link.sh` makes the link).

FinStats is built with this repository as a Rust package (`Cargo.toml`, `rust/`), by commit: a change is pushed here first,
and then FinStats' `Cargo.toml` names the new commit. The package holds what a server serves (the stylesheets,
`registry.json`, `create/presets.json` and `p/`); FinStats bundles the TypeScript itself. `main` publishes the site, so work
that waits for a FinStats release goes to the branch `dev`.

## Layout

```
tokens.css base.css fonts/     the foundation
lib/                           what components share: cn, i18n, icons, overlays, controlled values
components/ui/<name>.tsx       the component; <name>.css its styles; <name>.<plan>.ts its pure rules
examples/<name>.tsx            one complete example to paste; shown live on the site beside its source, and in the docs
gallery/<name>.tsx             `meta`: what it is for, its props, the switches of its page
blocks/<name>.tsx              components put together: a file each, drawn and shown as it stands; blocks/index.ts lists them
create/presets.json preset.ts  the choices of FinUI create, and how a code becomes tokens; p/ is written from them
site/                          the site: gallery/ (index.html), create/ (create.html), and what the two share
tools/                         build-site, build-registry, build-looks, build-icons, install.sh; bundle.mjs is esbuild's setup
```

## Commands

```sh
npm ci                         # TypeScript, esbuild, React's types and Preact, pinned
npm run check                  # tsc --noEmit
npm run site                   # the site into _site/: plain files, every address relative (any static server shows it)
npm run registry               # registry.json, worked out from the files; its order and categories are kept by hand
npm run looks                  # p/, from create/presets.json
qa/run.sh                      # the rules, the tests and a walk of the built site in a browser
```

`registry.json` and `p/` are generated and kept in the repository; QA fails while either is old. `_site/` never is. The pages
workflow runs `npm ci --ignore-scripts` and `tools/build-site.mjs` on every push to `main`.

## Rules of the code

- **Standard React 19, and only what `preact/compat` has too.** Somebody who installs FinUI runs React; FinStats and the site
  bundle Preact under React's name. Nothing imports Preact but `site/preact.ts`. QA draws every component on both and holds
  them to the same markup.
- Preact does three things otherwise: it sets a `javascript:` link, which React 19 refuses (an app on Preact needs a guard of
  its own; FinStats' is `ui/src/lib/guard.ts`), it writes `tabIndex` on an SVG element as SVG does not know it, and it drops
  `spellCheck={false}`. So write `spellCheck="false"`, and put a `tabIndex` on an HTML element.
- `components/ui` and `lib` import each other by relative paths without an extension, and React: a copied folder works
  anywhere. `gallery`, `examples`, `blocks` and `site` import `@/…`. An example and a block use only React and
  `@/components/ui/*`, which is the one alias the installer asks for.
- Values are controlled (`value`, `onChange(value)`) or start from a `defaultValue`. `ref` is an ordinary prop. No `any`.
- Markup is written in `components/ui/icon.tsx` alone (an icon's own static paths). Data is children, never markup.
- A class belongs to the component it is named after, a colour is a token, and the site's own stylesheets only lay out.
- A new component: its files, then `{ "name": "…", "category": "…" }` where its CSS belongs in `registry.json`, and
  `npm run registry`; then its page in `gallery/` and its example.

## Documentation lives in the docs repository

**Every page of documentation is written in `github.com/finstats/docs`** (checked out beside FinUI as `../docs`; MkDocs,
published at <https://finstats.no/finui/>), never in this repository (the owner's decision,
2026-10-07). The README stays a short landing page: what FinUI is, the links to its site and to the docs, the one install
line and the licence. A component's `meta` (`gallery/<name>.tsx`: what it is for, its props, variants and states) and
its example are the gallery's documentation and stay here. A change that a page describes (an install line, an option, a
rule a user of FinUI relies on) comes with a commit in `../docs` in the same sitting; its `main` publishes, so for FinUI, whose site publishes on every
push, the page goes to `main` there when the change goes to `main` here. Read `../docs/CLAUDE.md` before writing there.

## Git conventions

The same as FinStats and FinMotion:

- Conventional-commit subjects with a scope where one fits: `feat(toast):`, `fix(desktop-nav):`, `feat(create):`, `docs:`,
  `chore:`. The scope is the component, or the part of the site (`create`, `gallery`, `blocks`). The subject
  says what changed; the body says why.
- **No LLM attribution of any kind**: no `Co-Authored-By:` for Claude or any model, no session link, no "Generated with…"
  line, in a commit message or anywhere else, whatever a tool defaults to.
- One logical change per commit, standing on its own; commit as work lands.
- **Never push unless explicitly told to.**
- One commit identity, the repository's usual author.

## Logos

The logos' masters, their PNGs and the brand guidelines live in the branding repository (`../FinBranding`).
This repository keeps byte-identical copies of the three SVGs it serves, `logo.svg`, `mark-light.svg` and `mark-dark.svg` at the root: the rounded tile for the README and the favicon, the bare marks for the gallery's top bar. A logo changes
there first and is copied here in the same sitting; no other logo file (a `logo/` folder of PNGs) belongs here.

## No em-dashes

**No em-dash is used anywhere in the fin\* repositories on GitHub** (FinStats, FinUI, FinMotion): not in code, comments,
UI text, docs or commit messages (the owner's decision, 2026-10-07). Where a sentence wants one, rewrite the sentence: a
full stop, a colon, a semicolon, commas, parentheses or a joining word. Another dash in its place (a hyphen, an en dash,
two hyphens) or an escape for the character is not a rewrite.
