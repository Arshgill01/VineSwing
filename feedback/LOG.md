# Break lab log

Unattended Devvit break lab on `overnight/devvit-break-lab`. No `devvit publish`. No public posts. No credentials in the repo.

## 2026-11-25 16:10 UTC — Start

Read the July Fallstack package (execplan, evidence matrix, feedback log, form submission) and the 2026 survey questions. CLI on this VM is `devvit` 0.15.6 (Node v22.23.5, npm 10.9.9, Linux x86_64), logged in as u/BrightyBrainiac. There is no logged-in Reddit browser session, so iframe playtest visuals are out of scope until that changes.

July findings treated as re-test leads, not copy-paste results.

## 2026-11-25 16:17 UTC — Lab 01 contract recheck

Compared the live changelog, config schema, Redis guide, quickstart, and the React/Phaser/bare templates with the published `@devvit/redis@0.15.6` client.

Kept five findings. The two clearest: transaction reads return the client and the documented balance parse becomes `NaN` (twice); the starter README, engines field, and quickstart disagree on Node, Express vs Hono, and `npm run type-check`. Name length 16-vs-20 is fixed. `devvit build` is no longer documented. Changelog history through 0.14 exists on versioned URLs, but 0.15.6 (published 2026-11-23) is not on the current page.

Details: `feedback/lab/01-contract-recheck/README.md` and `feedback/FINDINGS.md`.

## 2026-11-25 16:25 UTC — Lab 02 starter installs

Clean `npm install` of the three current templates on Node v22.23.5. All three warned `EBADENGINE` (`>=24`) and then installed, typechecked, and built. Bare's audit is 2 high / 2 moderate / 2 low, all through `@devvit/cli`: `tmp@0.0.33` (still the July path) and `isomorphic-git@1.33.1` (additional). The same packages are in the global CLI 0.15.6. `npm audit fix --force` offers `devvit@1.0.0` from 2022-02-15. `isomorphic-git` is only called as `git.init` in the CLI dist. Phaser's build printed no sizes; `dist/` is 21 MB and the maps dominate. That upload-selection question is not a finding yet.

Details: `feedback/lab/02-template-install/README.md`. Ranked as F6.

## 2026-11-25 16:30 UTC — Lab 03 `@devvit/test`

`@devvit/test@0.15.6` installs with 0 advisories and `ioredis-mock`. No Redis download. The July native-build finding is fixed. The testing guide's `{ redis }` fixture is undefined. A Hono route keeps `postId: null` after `headers['devvit-post']` is set, while username and user id from the config show up. `txn.get` before `multi()` throws in the harness. Two vitest processes agreed. `vitest@4.1.0` crashes npm 10.9.9; that is an npm peer walk, and the guide's unpinned install gets vitest 5.1.2, which works.

Details: `feedback/lab/03-devvit-test/README.md`. Ranked as F7 and F8.

## Next step

Lab 04. Build the smallest private app whose server route runs the Redis guide's `deductBalance` (`watch`, `txn.get`, parse, `multi`, `set`, `exec`) and also the harness-shaped order (`watch`, `multi`, `get`). Upload once with `devvit upload` to the account's playtest subreddit. Do not `devvit publish`. If upload requires a browser or an interactive code and `--copy-paste` cannot proceed headlessly, stop after the error, save the redacted log, and do not loop. Then record whether the hosted plugin returns a value, returns the client, or throws `must call multi()`. Update FINDINGS.md (F1's hosted result), SURVEY-DRAFT.md, commit, and push.
