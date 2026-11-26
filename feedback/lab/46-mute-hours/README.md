# 46 — Modmail mute hours

## Hypothesis

`muteConversation` with `numHours` 24 sends that value to `MuteConversation`. The allowed values are 72, 168, and 672.

## Steps

[`mute.mjs`](mute.mjs) stubs `NewModmail.MuteConversation` and records the request. It calls `reddit.modMail.muteConversation({ conversationId: 'abcdef', numHours: 24 })`. The stub returns an empty conversation payload. Two runs. No browser was opened.

## Expected

The call throws before `MuteConversation`.

## Actual

Both runs agreed. The request keys are `conversationId` and `numHours`. `conversationId` is `abcdef`. `numHours` is 24. The call returns. The TypeScript parameter is `72 | 168 | 672`, so a typed call cannot pass 24. This run is JavaScript.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

`ModMailService.muteConversation` on `@devvit/reddit@0.15.6`. It copies `numHours` onto `MuteConversation` with no range check.
