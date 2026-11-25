# 02 — Clean install of the current starters

## Hypothesis

The July 2026 starter audit (1 high via `tmp@0.0.33`) is either still present on today's templates or the CLI bump to 0.15.x removed it. Separately, `engines.node >=24` might mean Node 22 cannot build the starters the READMEs still describe as Node 22 apps.

## Steps

1. Clone `reddit/devvit-template-react`, `devvit-template-phaser`, and `devvit-template-bare` at `main` (SHAs `a080d869`, `537cb845`, `51e9aab`).
2. Rename only the `package.json` `name` field so npm accepts the `<% name %>` placeholder. Leave Devvit versions pinned at 0.15.4.
3. `npm install` on Node v22.23.5 / npm 10.9.9.
4. `npm audit --json`, `npm ls tmp inquirer external-editor devvit @devvit/cli isomorphic-git`.
5. Repeat the `tmp` / `isomorphic-git` listing against the global `devvit@0.15.6` CLI.
6. `npm run test:types` and `npm run build` in each clone.
7. Search `@devvit/cli@0.15.6` dist for `isomorphic-git` call sites.

Installs stayed in `/tmp/devvit-lab/templates`. This folder keeps the command summary, not `node_modules`.

## Expected

A current first-party starter installs without a high advisory, or documents a pin that removes it. Node 22 either builds the app the README asks for, or the README stops telling people to use Node 22.

## Actual

All three installs exited 0 and printed `EBADENGINE` (`required node >=24`, current `v22.23.5`). `test:types` and `build` then exited 0 on all three. The engines field warns on the Node version the README names, and that Node version still typechecks and builds these templates.

`npm audit` on bare, which has no eslint stack: **2 high, 2 moderate, 2 low**. React and Phaser: **2 high, 10 moderate, 2 low**. The two highs are the same on every template:

- `tmp@0.0.33` — GHSA-ph9p-34f9-6g65, via `devvit@0.15.4 > @devvit/cli@0.15.4 > inquirer@9.1.4 > external-editor@3.1.0`. This is the July finding, still present. Registry `tmp@0.2.7` is outside the `<=0.2.5` range.
- `isomorphic-git@1.33.1` — GHSA-9qw7-j9xw-fv9c (high) plus three moderate advisories, via `@devvit/cli`. The advisory range is `<=1.38.5`. Registry latest is `1.44.19`. The only call site in `@devvit/cli@0.15.6` dist is `git.init()` in `commands/init.js`, used when the new project has no `.git`. There is no `git.clone` or `git.checkout` in that dist, so this is not a demonstrated checkout exploit. It is a high advisory on every clean install.

The global CLI 0.15.6 has the same `inquirer@9.1.4`, `tmp@0.0.33`, and `isomorphic-git@1.33.1`. Templates pinning 0.15.4 did not cause this.

`npm audit fix --force` offers `devvit@1.0.0`, published 2022-02-15. That version sorts above 0.15.6. Taking the automated fix downgrades the CLI to a 2022 release.

React and Phaser also report moderate `minimatch` through their own `eslint` and `typescript-eslint` devDependencies. Those are not the CLI highs.

Phaser `vite build` printed `Build complete` and no size table. `dist/` is 21 MB. `game.js.map` is 11,180,712 bytes and `game.js` is 1,372,052. The server bundle is 1,521,298 bytes with a 6,157,182 byte map, and it does not contain the string `Phaser`. Upload selection was not run, so this pass does not claim the maps are uploaded.

## Ownership

Devvit owns `@devvit/cli`'s dependency pins and the template `engines` field. `minimatch` via eslint is the template's devDependency pin, recorded separately. The checkout advisory is upstream of `isomorphic-git`; shipping 1.33.1 is the CLI's choice.

## Evidence

- [evidence/audit-summary.txt](evidence/audit-summary.txt)
- [evidence/build-results.txt](evidence/build-results.txt)
