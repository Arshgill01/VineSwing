# 09 — Forms, menu items, and triggers against the config schema

## Hypothesis

The forms, menu-actions, and triggers pages publish `devvit.json` fragments that `parseAppConfigJson` accepts. A value those pages exclude is rejected.

## Steps

[`parse-config.mjs`](parse-config.mjs) calls `parseAppConfigJson` from the schema bundled in CLI 0.15.6. Each documented fragment is wrapped with `name: "breaklab-cfg"` and `server: {}`, because a file needs a name and one of `post`, `server`, or `blocks`, and triggers require `server`. The fragments are the five `forms` maps on the forms page, both `menu.items` samples on the menu-actions page, and the `triggers` object on the triggers page. The same script then tries a location, a `forUserType`, an endpoint, a trigger name, and a form key that those pages do not allow. Two processes. No upload. `fallstack`, `ReviewLock`, and `modmirror` were not modified.

## Expected

Every documented fragment parses. `feed`, `admin`, `/api/...`, `onNope`, and a form key that starts with a digit fail.

## Actual

Both processes printed the same lines. The five forms maps parse. The triggers sample parses. The menu page's second sample parses. The menu page's first sample fails with `menu.items[0] requires property "label"`. That sample has `description`, `endpoint`, and `location`, and no `label`. Adding `label` makes the same item parse. The menu page's property table lists `location`, `postFilter`, and `forUserType`. It does not list `label`.

`feed`, `admin`, a non-`/internal/` endpoint, `onNope`, and `1bad` are rejected. A bad location fails as `not exactly one from [subschema 0],[subschema 1]` and the message does not name `comment`, `post`, or `subreddit`.

An older Discord thread said this menu page's `forUserType` default was everyone. The page retrieved today says the default is `moderator`, and the schema default is `moderator`. That mismatch is not present on the current page.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

Devvit docs for the sample that omits `label`. The schema's required fields match the second sample and reject the values the pages exclude.
