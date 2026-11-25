# 04 — What the schema accepts as a cron schedule

## Hypothesis

The configuration page says the CLI validates `devvit.json` against the published schema before playtest, upload, and publish. A cron value that is not five- or six-field cron should fail that check, the same way an endpoint that does not start with `/internal/` fails.

## Steps

Using `parseAppConfigJson` from the schema bundled in CLI 0.15.6, parse one app config per case. The only change is `scheduler.tasks`. No upload. This account's existing apps (`fallstack`, `ReviewLock`, `modmirror`) were not modified. Creating a new app requires the portal wizard (`devvit new` opens `developers.reddit.com/new` and waits for a browser redirect). This VM has no logged-in browser, so a hosted cron run was not attempted.

Also typecheck the Redis guide's parse line against `@devvit/redis@0.15.6` (`tsc --strict`), as a second confirmation of F1.

## Expected

`0 * * * *` and `*/30 * * * * *` parse. `not a cron` and `""` fail with a message that names the cron field. `/api/cron/bad` fails because it is not an internal endpoint.

## Actual

| Case | Result |
| --- | --- |
| `0 * * * *` | OK |
| `*/30 * * * * *` | OK |
| `not a cron` | OK |
| `""` | OK |
| `/api/cron/bad` | FAIL |
| endpoint only, no cron | OK |

`CronSchedule` in the schema is a string with examples and no `pattern`. The CLI dist has no other cron parser. `@devvit/scheduler` forwards the string.

The endpoint failure is real and the message is not:

```text
scheduler.tasks.bad is not exactly one from [subschema 0],[subschema 1],<#/$defs/InternalEndpoint>
```

It does not say the path must match `^/internal/.+`.

The balance snippet fails strict typecheck:

```text
deduct.ts(5,48): error TS2345: Argument of type 'TxClientLike' is not assignable to parameter of type 'string'.
```

`Number.parseInt` is being handed the transaction client. That is the typed form of F1.

## Evidence

- [evidence/cron-schema.txt](evidence/cron-schema.txt)
- [evidence/deduct-typecheck.txt](evidence/deduct-typecheck.txt)

## Ownership

Devvit owns the schema and the missing cron check. The opaque oneOf message comes from the schema validator the CLI uses.
