# 60 — Modmail list state

## Hypothesis

`reddit.modMail.getConversations` forwards `state` `nope` to `NewModmail.GetConversations`.

## Steps

[`state.mjs`](state.mjs) stubs `GetConversations` and records the request. It calls `reddit.modMail.getConversations({ state: 'nope' })` from JavaScript. The stub returns no conversations. Two runs. No browser was opened.

## Expected

The call throws before `GetConversations`. The allowed states are `all`, `new`, `inprogress`, `archived`, `appeals`, `join_requests`, `highlighted`, `mod`, `notifications`, `inbox`, `filtered`, and `default`.

## Actual

Both runs agreed. The request `state` is `nope`. The returned conversation map has 0 entries. The type is that fixed set.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

`ModMailService.getConversations` on `@devvit/reddit@0.15.6`. It copies `state` onto `GetConversations`.
