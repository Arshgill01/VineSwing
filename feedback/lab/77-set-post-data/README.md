# 77 — setPostData keeps splash and client data

## Hypothesis

`setPostData` replaces the stored post data and drops `splash` or `clientData`.

## Steps

[`data.mjs`](data.mjs) stubs `GetDevvitPostData` with a JSON string of `{ developerData: { score: 1 }, splash: { entry: 'default' }, clientData: { keep: true } }`. It reads `getPostData`, then calls `setPostData({ score: 2 })` and records the `EditCustomPost` body. Two runs. No browser was opened. The host was not called.

## Expected

File only if `splash` or `clientData` is missing from the write.

## Actual

Both runs agreed. `getPostData` is `{ score: 1 }`. The write is `{ developerData: { score: 2 }, splash: { entry: 'default' }, clientData: { keep: true } }`. Not filed.

## Evidence

[evidence/results.txt](evidence/results.txt)
