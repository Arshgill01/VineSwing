# 81 — Report tuples keep the reason and the moderator

## Hypothesis

`modReports: [['spam', 'mod1']]` or `userReports: [['rude', 3]]` is dropped or reshaped into the wrong fields.

## Steps

[`reports.mjs`](reports.mjs) stubs a hot-listing post with those tuples. Two runs. No browser was opened. The host was not called.

## Expected

File only if the moderator report is not `{ reason: 'spam', author: 'mod1' }` or the user reason is not `rude`.

## Actual

Both runs agreed. `modReports` is `[{ reason: 'spam', author: 'mod1' }]`. `modReportReasons` is `['spam']`. `userReportReasons` is `['rude']`. Not filed.

## Evidence

[evidence/results.txt](evidence/results.txt)
