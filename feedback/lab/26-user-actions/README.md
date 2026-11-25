# 26 — User actions

## Hypothesis

The documented `asUser` values parse. `submitCustomPost({ runAs: 'USER' })` forwards `runAs` to the user-actions plugin.

## Steps

[`run-as.mjs`](run-as.mjs) parses the page's `permissions.reddit.asUser` list and prints the schema description of that field. It then calls the page's `submitCustomPost` example with the plugin stubbed. A second call omits `userGeneratedContent`. A third call uses the same example while `asUser` scopes are empty. The stub records the request and returns no post id. Two processes. No post was submitted.

## Expected

The three permission strings parse. The documented call reaches the plugin with `runAs` set to the user. Omitting `userGeneratedContent` throws before the plugin. An empty `asUser` list throws before the plugin. The schema description names those permission strings.

## Actual

Both processes agreed. The three strings parse as `[1, 2, 3]`, and `scope` defaults to `user`. The documented call reaches the plugin with `runAs` 1, title `Post Title`, subreddit `testsub`, and the documented text. The stub returned no post id, so the client then threw `post submission failed`. Omitting `userGeneratedContent` throws `userGeneratedContent must be set when runAs is USER` and does not call the plugin. An empty scope list throws before the plugin and names `SUBMIT_POST`.

The schema description of `asUser` says the values are not currently in use and tells you to set `scope` to `user` instead. `scope` is already `user` on the parsed config, and the client still requires `asUser`.

The host was not called.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

Devvit config schema description, and the `submitCustomPost` client check. The permission values are accepted. `runAs: 'USER'` is not dropped.
