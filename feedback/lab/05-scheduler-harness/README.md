# 05 — Scheduler harness accepts the cron strings the schema accepts

## Hypothesis

`@devvit/test` might reject a cron the schema allows, or it might run a valid cron immediately. The testing guide says scheduler jobs are listed immediately and time does not advance.

## Steps

[`scheduler.test.js`](scheduler.test.js) calls `scheduler.runJob({ name: 'tick', cron })` inside `createDevvitTest()` for `not a cron`, `""`, and `0 * * * *`, then `listJobs()`.

The test file lives here. It was run with the dependencies already installed in `feedback/lab/03-devvit-test` (vitest 5.1.2, `@devvit/test@0.15.6`), two processes. No upload. `devvit new` was not called.

## Expected

If the harness is a stand-in for the host, `not a cron` and `""` throw. A valid cron is listed and its handler is not invoked, matching the guide.

## Actual

Both processes passed:

- `not a cron` returns an id and `listJobs()` reports `{ name: 'tick', cron: 'not a cron' }`.
- `""` is stored the same way.
- `0 * * * *` is listed and nothing invokes a handler. There is no handler registration on this client. The mock's `Schedule` stores the request and returns a uuid.

That matches the testing guide's "listed immediately, time does not advance." It is not a new defect. It does mean the harness will not catch the F9 schema hole: a garbage cron is accepted in `devvit.json` and accepted again by `runJob`.

## Evidence

[evidence/results.txt](evidence/results.txt)
