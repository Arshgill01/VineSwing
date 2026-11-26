# 59 — Modmail list sort

## Hypothesis

`reddit.modMail.getConversations` forwards `sort` `hot` to `NewModmail.GetConversations`.

## Steps

[`sort.mjs`](sort.mjs) stubs `GetConversations` and records the request. It calls `reddit.modMail.getConversations({ sort: 'hot' })` from JavaScript. The stub returns no conversations. Two runs. No browser was opened.

## Expected

The call throws before `GetConversations`. The allowed sorts are `recent`, `mod`, `user`, and `unread`.

## Actual

Both runs agreed. The request `sort` is `hot`. `limit` is `undefined`. The returned conversation map has 0 entries. The type is `'recent' | 'mod' | 'user' | 'unread'`.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

`ModMailService.getConversations` on `@devvit/reddit@0.15.6`. It copies `sort` onto `GetConversations`.
