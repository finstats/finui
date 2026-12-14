# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

FinUI is FinStats' component library (`github.com/finstats/finui`). How it is developed (the rule checker, the tests,
test-first) is in `qa/CLAUDE.md`, beside the suite it describes.

FinStats is built with this repository as a Rust package (`Cargo.toml`, `rust/`), by commit: a change is pushed here first,
and then FinStats' `Cargo.toml` names the new commit. `main` publishes the site, so work that waits for a FinStats release
goes to the branch `dev`. The look files in `p/` are generated (`node tools/build-looks.mjs`); QA fails while they are old.

## Documentation lives in the docs repository

**Every page of documentation is written in `github.com/finstats/docs`** (checked out beside FinUI as `../docs`; MkDocs,
published at <https://finstats.no/finui/>), never in this repository (the owner's decision,
2026-10-07). The README stays a short landing page: what FinUI is, the links to its site and to the docs, the one install
line and the licence. A component's own `meta` (what it is for, its props, variants, states and examples) is the
gallery's documentation and stays with the component. A change that a page describes (an install line, an option, a rule a user of FinUI relies on)
comes with a commit in `../docs` in the same sitting; its `main` publishes, so for FinUI, whose site publishes on every
push, the page goes to `main` there when the change goes to `main` here. Read `../docs/CLAUDE.md` before writing there.

## Git conventions

The same as FinStats and FinMotion:

- Conventional-commit subjects with a scope where one fits: `feat(toast):`, `fix(desktop-nav):`, `feat(create):`, `docs:`,
  `chore:`. The scope is the component, or the part of the site (`create`, `demo`). The subject says what changed; the body
  says why.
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
