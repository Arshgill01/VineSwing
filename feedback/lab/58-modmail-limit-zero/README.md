# 58 — Modmail list limit lower bound

## Hypothesis

`reddit.modMail.getConversations` with `limit` 0 sends that value to `NewModmail.GetConversations`.

## Steps

[`zero.mjs`](zero.mjs) stubs `GetConversations` and records the request. It calls `reddit.modMail.getConversations({ limit: 0 })`. The stub returns no conversations. Two runs. No browser was opened.

## Expected

The call throws before `GetConversations`. `GetConversationsRequest` says `limit` is an integer between 1 and 100.

## Actual

Both runs agreed. The request `limit` is 0. The returned conversation map has 0 entries. This is the same range as F52, so it is added there.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

`ModMailService.getConversations` on `@devvit/reddit@0.15.6`. It copies `limit` onto `GetConversations`.
