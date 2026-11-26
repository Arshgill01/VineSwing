# 57 — Modmail conversation list limit

## Hypothesis

`reddit.modMail.getConversations` forwards `limit` 101 to `NewModmail.GetConversations`.

## Steps

[`limit.mjs`](limit.mjs) stubs `GetConversations` and records the request. It calls `reddit.modMail.getConversations({ limit: 101 })`. The stub returns no conversations. Two runs. No browser was opened.

## Expected

The call throws before `GetConversations`, or the request `limit` is 100. `GetConversationsRequest` says `limit` is an integer between 1 and 100.

## Actual

Both runs agreed. The request `limit` is 101. `after`, `entity`, `sort`, and `state` are present and `undefined`. The returned conversation map has 0 entries.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

`ModMailService.getConversations` on `@devvit/reddit@0.15.6`. It copies `limit` onto `GetConversations`.
