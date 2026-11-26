# 66 — Recheck of the starter docs and the audit

## Question

Do F2 and F6 still match on the current template `main` and on CLI 0.15.6?

## F2

Cloned 2026-11-26 from `main`:

- `devvit-template-react` `a080d86`
- `devvit-template-phaser` `537cb84`
- `devvit-template-bare` `51e9aab`

Same commits as lab 01. React and Phaser READMEs still say Node 22 and Hono, and they still name `npm run type-check`. That script is missing on all three. `test:types` is `tsc --build`. Dependencies include `hono@4.13.17` and not `express`. All three `engines.node` values are `>=24.0.0`. Bare's `readme.md` also says Node 22. It does not name `type-check`. React and Phaser still set `inline: true`. `@devvit/cli@0.15.6` engines are `node >=20`.

The live quickstart still says Node 24.18.0+ and Express. It does not say Hono or `type-check`.

`npm install` on Node v22.23.5 warned `EBADENGINE` for all three and then exited 0. Installs used `--ignore-scripts` and stayed in `/tmp`. This re-run did not repeat `test:types` or `build`.

## F6

`npm audit` after those installs:

- bare: 2 low, 2 moderate, 2 high
- react: 2 low, 10 moderate, 2 high
- phaser: 2 low, 10 moderate, 2 high

Both highs are `tmp@0.0.33` (`<=0.2.5`) and `isomorphic-git@1.33.1` (`<=1.38.5`), through `devvit@0.15.4 > @devvit/cli@0.15.4`. `npm audit` fix for those three names is `devvit@1.0.0`. `npm view devvit@1.0.0 time` says created `2022-02-15`. The global CLI `devvit@0.15.6` still has `inquirer@9.1.4`, `tmp@0.0.33`, and `isomorphic-git@1.33.1`.

Match. No new finding id.
