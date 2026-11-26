# 45 — Modmail temp ban duration

## Hypothesis

`tempBanConversation` with `duration` 1000 sends that value to `TempBan`. The documented maximum is 999 days.

## Steps

[`ban.mjs`](ban.mjs) stubs `NewModmail.TempBan` and records the request. It calls `reddit.modMail.tempBanConversation({ conversationId: 'abcdef', duration: 1000 })`. The stub returns an empty conversation payload. Two runs. No browser was opened.

## Expected

The call throws before `TempBan`, and the error says 999.

## Actual

Both runs agreed. The request keys are `conversationId` and `duration`. `conversationId` is `abcdef`. `duration` is 1000. The call returns. `TempBanRequest` names the id `conversationId` and says the duration maximum is 999.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

`ModMailService.tempBanConversation` on `@devvit/reddit@0.15.6`. It spreads the caller parameters into `TempBan`.
