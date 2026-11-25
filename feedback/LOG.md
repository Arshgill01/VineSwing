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

## Next step

Lab 03. Install `@devvit/test@0.15.6` and `vitest` in `feedback/lab/03-devvit-test/`. Confirm the install does not download Redis (the package now depends on `ioredis-mock`, not `redis-memory-server`). Add a Hono route that reads `context.postId` from `@devvit/web/server`. Run it twice: once with only `createDevvitTest({ username, userId })`, and once after setting the headers fixture's post header inside the test. `DevvitTestConfig` in 0.15.6 has no `postId`, and `devvitTest.js` still calls `Context(headers)` once at setup. Record whether `context.postId` stays undefined. Write the lab README, update FINDINGS.md and SURVEY-DRAFT.md, commit, and push.
