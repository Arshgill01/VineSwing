# 23 — Streak day length

## Hypothesis

The page's age check skips a post created 25 hours earlier, because that post is no longer from today. A post created 23 or 24 hours earlier is not skipped. A post created 27 hours earlier is skipped.

## Steps

[`day-length.mjs`](day-length.mjs) runs the page's expression. The divisor is `1000 * 60 * 60 * 26`. The update is skipped when `Math.ceil` of the age divided by that number is greater than 1. Ages of 23, 24, 25, 26, and 27 hours were evaluated from a fixed `now`. Two processes. No notification was sent.

## Expected

A post from the last 24 hours stays in the update path. A post created 25 hours earlier is skipped. A post created 27 hours earlier is skipped.

## Actual

Both processes agreed. 23, 24, 25, and 26 hours all produce `diffDays` 1 and are not skipped. 27 hours produces `diffDays` 2 and is skipped. The first age that is skipped is just past 26 hours. The section heading says old posts should not affect today's streak. A post created 25 hours earlier is still treated as current.

A post from the last 24 hours is not skipped.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

Devvit adding-streaks page. The expression is sample code, not a platform API.
