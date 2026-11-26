# 56 — Modmail subject

## Hypothesis

`reddit.modMail.createConversation` forwards a `subject` longer than 100 characters to `NewModmail.CreateConversation`.

## Steps

[`subject.mjs`](subject.mjs) stubs `CreateConversation` and records the request. It calls `reddit.modMail.createConversation` with `subredditName` `askReddit`, `body` `hello`, `to` `null`, and a `subject` of 101 `s` characters. The stub returns an empty conversation. Two runs. No browser was opened.

## Expected

The call throws before `CreateConversation`. The method and `CreateConversationRequest` both say the maximum is 100 characters.

## Actual

Both runs agreed. The request `subject` length is 101. `srName` is `askReddit`. `body` is `hello`. `isAuthorHidden` is `false`. `to` is present and its value is `undefined`, because a caller `to` of `null` is written that way. The call returns.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

`ModMailService.createConversation` on `@devvit/reddit@0.15.6`. It copies `subject` onto `CreateConversation`.
