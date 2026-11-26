# Break lab log

Unattended Devvit break lab on `overnight/devvit-break-lab`. No `devvit publish`. No public posts. No credentials in the repo.

## 2026-11-25 16:10 UTC — Start

Read the July Fallstack package (execplan, evidence matrix, feedback log, form submission) and the 2026 survey questions. CLI on this VM is `devvit` 0.15.6 (Node v22.23.5, npm 10.9.9, Linux x86_64), logged in as u/BrightyBrainiac. There is no logged-in Reddit browser session, so iframe playtest visuals are out of scope until that changes.

July findings treated as re-test leads, not copy-paste results.

## 2026-11-25 16:17 UTC — Lab 01 contract recheck

Compared the live changelog, config schema, Redis guide, quickstart, and the React/Phaser/bare templates with the published `@devvit/redis@0.15.6` client.

Kept five findings. The two clearest: transaction reads return the client and the documented balance parse becomes `NaN` (twice); the starter README, engines field, and quickstart disagree on Node, Express vs Hono, and `npm run type-check`. Name length 16-vs-20 is fixed. `devvit build` is no longer documented. Changelog history through 0.14 exists on versioned URLs, but 0.15.6 (published 2026-11-23) is not on the current page.

Details: `feedback/lab/01-contract-recheck/README.md` and `feedback/FINDINGS.md`.

## 2026-11-25 16:25 UTC — Lab 02 starter installs

Clean `npm install` of the three current templates on Node v22.23.5. All three warned `EBADENGINE` (`>=24`) and then installed, typechecked, and built. Bare's audit is 2 high / 2 moderate / 2 low, all through `@devvit/cli`: `tmp@0.0.33` (still the July path) and `isomorphic-git@1.33.1` (additional). The same packages are in the global CLI 0.15.6. `npm audit fix --force` offers `devvit@1.0.0` from 2022-02-15. `isomorphic-git` is only called as `git.init` in the CLI dist. Phaser's build printed no sizes; `dist/` is 21 MB and the maps dominate. That upload-selection question is not a finding yet.

Details: `feedback/lab/02-template-install/README.md`. Ranked as F6.

## 2026-11-25 16:30 UTC — Lab 03 `@devvit/test`

`@devvit/test@0.15.6` installs with 0 advisories and `ioredis-mock`. No Redis download. The July native-build finding is fixed. The testing guide's `{ redis }` fixture is undefined. A Hono route keeps `postId: null` after `headers['devvit-post']` is set, while username and user id from the config show up. `txn.get` before `multi()` throws in the harness. Two vitest processes agreed. `vitest@4.1.0` crashes npm 10.9.9; that is an npm peer walk, and the guide's unpinned install gets vitest 5.1.2, which works.

Details: `feedback/lab/03-devvit-test/README.md`. Ranked as F7 and F8.

## 2026-11-25 16:40 UTC — Lab 04 cron schema, and the upload boundary

`parseAppConfigJson` accepts `cron: "not a cron"` and `cron: ""`. It rejects `/api/...` endpoints with a subschema message that does not mention `/internal/`. Strict tsc rejects the Redis guide's `Number.parseInt(await txn.get(...))` because the value is `TxClientLike`. Recorded as F9, and added to F1.

Did not upload. `devvit list apps` shows `fallstack`, `ReviewLock`, and `modmirror`. Those stay untouched. `devvit new` without a portal code waits on a browser redirect to the creation wizard. This VM has no logged-in Reddit browser, so a new playtest app cannot be created tonight. `devvit create` is a hidden command and is not a headless app creator.

## 2026-11-25 16:45 UTC — Lab 05 scheduler harness

`scheduler.runJob` stores `not a cron` and `""` and lists them. A valid cron is listed and not executed. The testing guide already says time does not advance, so this is not a new finding. It does mean the harness will not catch F9.

## 2026-11-25 16:55 UTC — Lab 06 TTL and lab 07 zRange

`redis.set` with a Date ten seconds in the past still returns the value and sets a 1-second TTL. The clamp is in `RedisClient.set` before the plugin call. `expire(0)` and `expire(-1)` delete the key in the mock only. Score `zRange` of 1005 members returns 1000 unless the caller passes a limit. Rank `zRange` returns 1005. Both repeated. Filed as F10 and F11.

## 2026-11-25 16:52 UTC — Lab 08 realtime

Fifty `realtime.send` calls on one channel came back in order, twice, and the testing-guide sample stored `data.msg`. That half is not a finding. `connectRealtime` throws on the overview's hyphenated samples (`my-channel`, `user-updates`, `live-chat`, `game-updates`) and delivers by `endsWith`, so a `room` listener takes `gameroom` and `darkroom` messages and can leave `gameroom` with none. The `send` JSDoc example is one argument and does not typecheck. Filed as F12. Docs rating stays 2/5. No upload.

Details: `feedback/lab/08-realtime/README.md`.

## 2026-11-25 16:55 UTC — Lab 09 forms, menu, triggers

The five forms maps and the triggers sample parse. The menu-actions page's second sample parses. Its first sample has `description` and no `label`, and the schema answers `menu.items[0] requires property "label"`. Adding `label` makes it parse. Locations, user types, endpoints, and trigger names the pages exclude are rejected. Filed as F13. Docs rating stays 2/5. No upload.

Details: `feedback/lab/09-forms-menu-triggers/README.md`.

## 2026-11-25 16:58 UTC — Lab 10 settings

The settings page's help-text and number samples parse. The opening sample and the complete example do not: `isSecret: true` together with `defaultValue: ""` fails the oneOf, and the message does not mention `defaultValue`. Removing the default makes the opening sample parse. `settings.get` in the harness returned the configured string, welcome text, and feature array. `cleanAppSettings` assigns `Boolean(stringValue)`, so `"false"`, `"true"`, and `"0"` all become `true`. Filed as F14 and F15. Ratings stay 6/10, 2/5, 2/5, 3/5. No upload.

Details: `feedback/lab/10-settings/README.md`.

## 2026-11-25 17:03 UTC — Lab 11 HTTP allowlist

`permissions.http: true` fails with `permissions.http is not of a type(s) object`. The page says that form still works. `*.example.com`, `https://api.example.com`, `api.example.com/webhooks`, and an empty domain string all parse. The server fetch polyfill forwarded `https://example.com`, an unlisted host, and `http://example.com`. The webview `fetch` forwarded an external URL and a same-origin `/user-data`, and the latter carried the bearer token. The harness throws the same documented test error for both hosts, so that throw is not a new finding. The two global lists match. Filed as F16. Ratings unchanged. No upload.

Details: `feedback/lab/11-http-allowlist/README.md`.

## 2026-11-25 17:05 UTC — Lab 12 post data

`submitCustomPost` with `{ challengeNumber: 42 }` read back that object. `setPostData` stored a 2048-byte JSON object and a 2049-byte JSON object. Neither write threw. `Post.setPostData` and the harness mock have no length check. The only `2048` constant outside generated protos is the ad payload cap. Filed as F17. The host was not asked. Ratings unchanged. No upload.

Details: `feedback/lab/12-post-data/README.md`.

## 2026-11-25 17:19 UTC — Lab 13 cache helper

The page's `cache()` call returned `testsub` twice and ran the loader once. `ttl: 0` and `ttl: 1` warn that the TTL cannot be less than 5 seconds, store an expiry 5000ms out, and still return the first value two seconds later. About eight seconds after the `ttl: 0` call, the loader runs again. The page states no value size, so there was no size case. The route around the sample still depends on `postId`, which is F7, so the test called `cache()` directly. Filed as F18. Ratings unchanged. No upload.

Details: `feedback/lab/13-cache/README.md`.

## 2026-11-25 17:32 UTC — Lab 14 media

`permissions.media: true` parses. The documented image upload returns `media-1` and an `i.redd.it` URL. `type: 'video'` and `type: 'pdf'` also return `i.redd.it` URLs. A 20,971,543-byte data URL is stored. The page's cap is 20 MB. `RichTextBuilder.image` accepts `https://example.com/not-reddit.png`. Filed as F19. The host was not asked. Ratings unchanged. No upload to Reddit.

Details: `feedback/lab/14-media/README.md`.

## 2026-11-25 17:49 UTC — Lab 15 payments config

The payments add page's `devvit.json` sample contains a `//` comment. `parseAppConfig` throws `cannot parse config JSON`. With the comment removed, the product example loads sku `god_mode`. The schema accepts a 150-character description, a 50-character display name, metadata key `devvit-flag`, a 31-character key and value, a key with a space, two products with the same sku, a product with no description, and a `.jpg` icon. Eleven metadata keys and a price of 10 are rejected. Filed as F20. Ratings unchanged. No product was created and no payment API was called.

Details: `feedback/lab/15-payments/README.md`.

## 2026-11-25 17:51 UTC — Lab 16 Reddit API reads

`getCurrentSubreddit()` returned `id` `t5_testsub` and `name` `testsub`. `getPostById('t3_abc123')` threw `no post t3_abc123` before the harness seed and returned `id` `t3_abc123` and `title` `Hello` after it. `getCommentById('t1_xyz789')` threw `not found`. The harness stores posts only, so `parentId` was not observed. `permissions.reddit: true` parses. Not filed: the page's ids are placeholders, and the seeded post has the fields the page uses. Ratings unchanged. No submit, comment, vote, or message.

Details: `feedback/lab/16-reddit-read/README.md`.

## 2026-11-25 18:01 UTC — Lab 17 search posts

`subreddit.searchPosts` and `reddit.searchPosts` with the page's announcement options both return a `Listing`. The first `for await` step throws `Reddit API plugin Listings is not implemented in the test harness`. The testing guide already says Listings is not yet supported. Not filed. No post id or title was returned. Ratings unchanged. No submit, comment, vote, or message.

Details: `feedback/lab/17-search-posts/README.md`.

## 2026-11-25 18:04 UTC — Lab 18 text fallback

The text, markdown, and rich-text shapes all produce a fallback string. A 40,000-character string and a 40,001-character string are both returned. `submitCustomPost` and `setTextFallback` pass that string to the plugin with no length check. The plugin was not called. Both permissions samples parse. Filed as F21. Ratings unchanged. No post was submitted.

Details: `feedback/lab/18-text-fallback/README.md`.

## 2026-11-25 18:17 UTC — Lab 19 external endpoints

The documented `externalEndpoints` object parses. `onCommentProcessed` hydrates to install and `onImageGenerated` hydrates to global. A path outside `/external/`, scope `callback`, a spaced name, and `/external/` with no path are rejected. An explicit empty `scopes` list parses; the page does not forbid it, so that was not filed. All three fetch samples call `msg.text()` when the response variable is `rsp`. Both runs throw `ReferenceError: msg is not defined`. Filed as F22. Ratings unchanged. No request was sent.

Details: `feedback/lab/19-external-endpoints/README.md`.

## 2026-11-25 18:31 UTC — Lab 20 wiki reads

`context.subredditName` is `testsub`. `isWikiV2Enabled`, `getWikiPage` with `wikiVersion: 'v2'`, and the two-argument v1 read each throw `Reddit API plugin Wiki is not implemented in the test harness`. The testing guide already says Wiki is not yet supported. Not filed. No page content was returned. Ratings unchanged. No wiki page was created, edited, or deleted.

Details: `feedback/lab/20-wiki-read/README.md`.

## 2026-11-25 18:33 UTC — Lab 21 navigation

The YouTube URL and both Reddit URLs are posted unchanged when `parent.postMessage` is stubbed. `ftp://example.com/file` and `javascript:alert(1)` are posted too. `http://` and `not a url` throw `TypeError: Invalid URL`. Filed as F23. The host dialog was not observed. Ratings unchanged. No browser was opened.

Details: `feedback/lab/21-navigation/README.md`.

## 2026-11-25 18:47 UTC — Lab 22 notifications

The overview has no code sample, so the best-practices samples were used. `optInCurrentUser` returns success. `listOptedInUsers()` throws `TypeError: Cannot read properties of undefined (reading 'after')` before and after opt-in. The page's cursor throws `Expected account id to start with t2_`. `enqueue` of the three documented recipients does not throw and returns three opt-in failures. Filed as F24. Ratings unchanged. No notification was sent to a real user.

Details: `feedback/lab/22-notifications/README.md`.

## 2026-11-25 19:01 UTC — Lab 23 streak day length

The adding-streaks expression divides age by `1000 * 60 * 60 * 26` and skips the update when the ceiling is greater than 1. Ages of 23, 24, 25, and 26 hours all produce `diffDays` 1 and are not skipped. 27 hours produces `diffDays` 2 and is skipped. A post created 25 hours earlier is still treated as current. A post from the last 24 hours is not skipped. Filed as F25. Ratings unchanged. No notification was sent.

Details: `feedback/lab/23-streak-day/README.md`.

## 2026-11-25 19:16 UTC — Lab 24 toasts

The documented string and success object are emitted. `appearance: 'success'` is `1`. `appearance: 'neutral'`, `'error'`, and `'warning'` are all `0`. The client uses `appearance === 'success' ? 1 : 0`. Filed as F26. The host did not render a toast. Ratings unchanged. No browser was opened.

Details: `feedback/lab/24-toasts/README.md`.

## 2026-11-25 19:34 UTC — Lab 25 blob path length

A caller-supplied Bucket is replaced with the stubbed installation bucket. `notes/today.txt` is prefixed. A 900-byte key is forwarded as 915 bytes, and a 901-byte key is forwarded as 916 bytes. The middleware never reads the byte length. Filed as F27. `permissions.blob: true` parses. The host was not called. No object was uploaded. Ratings unchanged.

Details: `feedback/lab/25-blob/README.md`.

## 2026-11-25 19:37 UTC — Lab 26 user actions

The documented `asUser` strings parse as `[1, 2, 3]`. `submitCustomPost({ runAs: 'USER' })` reaches the stubbed plugin with `runAs` 1. The pre-stated bar, rejected permissions or a dropped `runAs`, was not met. The schema description still says those values are not in use and tells you to set `scope` to `user`. `scope` already defaults to `user`, and an empty `asUser` list throws before the plugin. Filed as F28 because that description points developers away from the permission the client requires. The host was not called. No post was submitted. Ratings unchanged.

Details: `feedback/lab/26-user-actions/README.md`.

## 2026-11-25 19:48 UTC — Lab 27 forms

The first `showForm` sample throws `TypeError: fields is not iterable` and emits nothing. The client reads `fields` on the argument, and the sample nests them under `form`. A top-level string is emitted. A required string and the page's required image keep `required: true`, so that half of the bar was not a defect. Cancel resolves to `{ action: 'CANCELED' }`, not `null`. Filed as F29. No browser was opened. Ratings unchanged.

Details: `feedback/lab/27-forms/README.md`.

## 2026-11-26 12:35 UTC — Lab 28 expanded mode

The view-modes page's `post.entrypoints` sample parses, including `settings`. `requestExpandedMode` with a trusted click and `settings` emits immersive mode 2, the settings URL, and title `Settings`. It does not throw. `not-an-entry` throws `no entrypoint named "not-an-entry"` and no effect contains that name. An untrusted click throws `Untrusted event` and does not emit a web-view effect. Not filed. Ratings unchanged. No browser was opened.

Details: `feedback/lab/28-expanded-mode/README.md`.

## 2026-11-26 12:39 UTC — Lab 29 entry path

The view-modes sample sets `settings.entry` to `src/client/settings.html` and draws `dist/client/settings.html`. Static `validateConfig` looks for `dist/client/src/client/settings.html` and reports the entry missing while the flat file exists. `devvit logs` exits 1 with `Your devvit.json references files that don't exist`. Dynamic mode, which upload, playtest, and publish use, returns an empty list. Basename entries pass. Filed as F30. Ratings unchanged. No upload. No browser.

Details: `feedback/lab/29-entry-path/README.md`.

## 2026-11-26 12:41 UTC — Lab 30 default client directory

Omitting `post.dir` parses as `public`. Static `validateConfig` reports `public` and `splash.html` missing. The probes are `public` and `public/splash.html`. `dist/client/splash.html` exists and is not probed. Dynamic mode returns an empty list. `server.dir` defaults to `dist/server`. Filed as F31. Ratings unchanged. No upload. No browser.

Details: `feedback/lab/30-default-client-dir/README.md`.

## 2026-11-26 12:43 UTC — Lab 31 server bundle name

The Vite guide's server sample stays `dir` `dist/server` and `entry` `index.ts`. Static `validateConfig` reports `dist/server/index.ts` missing. `dist/server/index.cjs` exists and is not probed. `server: {}` parses as entry `index.js` and Static mode reports that path missing too. Dynamic mode returns an empty list. Filed as F32. Ratings unchanged. No upload. No browser.

Details: `feedback/lab/31-server-bundle/README.md`.

## 2026-11-26 12:53 UTC — Lab 32 comment submit

The JSDoc sample `submitComment({ id: 't1_1qgif', text: 'Hello world!', runAs: 'APP' })` reaches the stubbed plugin. The request has `thingId` `t1_1qgif`, `text` `Hello world!`, and `runAs` `0` (`APP`). It does not throw. The returned comment id is `t1_reply`. Not filed. Ratings unchanged. No comment was submitted. No browser was opened.

Details: `feedback/lab/32-comment-submit/README.md`.

## 2026-11-26 12:54 UTC — Lab 33 comment text and richtext

The `submitComment` JSDoc says to pass `text` or `richtext`, but not both. A call with both reaches the stubbed plugin with `text` `Hello world!` and `richtextJson` set to the document. A call with neither reaches the plugin with `text` `''`. A richtext-only call still sends the document. Filed as F33. Ratings unchanged. No comment was submitted. No browser was opened.

Details: `feedback/lab/33-comment-body/README.md`.

## 2026-11-26 12:55 UTC — Lab 34 post submit fields

`submitPost` with `subredditName`, `title`, and a richtext object reaches `Submit` with `sr` `devvit`, `richtextJson` set, and also `subredditName` and `richtext`. `SubmitRequest` does not declare those two extra names, and `fromJSON` copies only declared fields. The request was not encoded. Not filed. Ratings unchanged. No post was submitted. The stub then threw `client.Info is not a function` on the follow-up read.

Details: `feedback/lab/34-post-submit/README.md`.

## 2026-11-26 13:01 UTC — Lab 35 submitPost sample type

The `submitPost` JSDoc sample passes `richtext: new RichTextBuilder()....build()`. `tsc --strict` reports `Type 'string' is not assignable to type 'undefined'`. The same call without `.build()` exits 0. Filed as F34. Ratings unchanged. No post was submitted. No browser was opened.

Details: `feedback/lab/35-submit-post-type/README.md`.

## 2026-11-26 13:03 UTC — Lab 36 post text and richtext

`SubmitRequest` says `text` and `richtext_json` cannot both be set. `submitPost` with both reaches the stubbed plugin with `text` `plain` and `richtextJson` set. A title and no body also reaches the plugin as `kind` `self`. Filed as F35. The "neither reaches the plugin" clause is read as in lab 33: a body-less call that still arrives is the break. Ratings unchanged. No post was submitted. No browser was opened.

Details: `feedback/lab/36-post-body/README.md`.

## 2026-11-26 13:05 UTC — Lab 37 getTopPosts JSDoc

The `getTopPosts` comment in `@devvit/reddit@0.15.6` says "controversial posts". The example calls `reddit.getControversialPosts`. `Post.getTopPosts` still passes `sort: 'top'`. Filed as F36. `getRisingPosts` says "hot posts" and its example calls `getRisingPosts`. Ratings unchanged. No posts were fetched. No browser was opened.

Details: `feedback/lab/37-top-posts-jsdoc/README.md`.

## 2026-11-26 13:06 UTC — Lab 38 hot and rising examples

The `getHotPosts` example passes `timeframe: 'day'`. `tsc --strict` reports that property does not exist on `GetHotPostsOptions`. The `getRisingPosts` example passes the same property. `tsc` reports it does not exist on `GetPostsOptions`. Filed as F37. Ratings unchanged. No posts were fetched. No browser was opened.

Details: `feedback/lab/38-hot-rising-type/README.md`.

## 2026-11-26 13:16 UTC — Lab 39 hot listing request

`getHotPosts` with `location: 'US'` reaches `Listings.Hot` with `g` `US`, `subreddit` `memes`, and `show` `all`. A second call that also passes `timeframe: 'day'` sends the same keys. `timeframe` and `t` are absent. Not filed. Ratings unchanged. The stub returned an empty listing. No posts were fetched. No browser was opened.

Details: `feedback/lab/39-hot-listing/README.md`.

## 2026-11-26 13:17 UTC — Lab 40 user listing sort

`getPostsByUser`, `getCommentsByUser`, and `getCommentsAndPostsByUser` were each called with `sort` `new` and `timeframe` `day`. The `UserWhere` requests carry `username`, `where`, and `limit` only. `sort`, `timeframe`, and `t` are absent. `where` is `submitted`, `comments`, and `overview` respectively. Filed as F38. The same three methods were run because they share `UserWhere` and the same two options. Ratings unchanged. The stub returned an empty listing. No posts were fetched. No browser was opened.

Details: `feedback/lab/40-user-posts-sort/README.md`.

## 2026-11-26 13:19 UTC — Lab 41 post and comment edit

`Post.edit` with both `text` and `richtext` reaches `EditUserText` with `text` `plain` and `richtextJson` set. A call with only the id reaches it with `text` `''`. `Comment.edit` does the same for `t1_abc`. `Comment.edit` was included because it builds the same request. `CommentRequest` says `text` is ignored when `richtext_json` is set, so the both-body call is precedence, and the empty call is the break. Filed as F39. `runAs` is `0`. The post docs say the edit runs as the app account, and the comment type says edit ignores `runAs`. That value is not part of the finding. After the plugin call, the post path throws `client.Info is not a function` and the comment path throws `Expected nonnullish value.` Ratings unchanged. No post or comment was edited. No browser was opened.

Details: `feedback/lab/41-post-edit/README.md`.

## 2026-11-26 13:21 UTC — Lab 42 listing page size

`getHotPosts` with `pageSize` 101 reaches `Listings.Hot` with `limit` 101. `GetHotRequest` says the maximum is 100. `Listing` forwards `pageSize` as `limit` and does not clamp it. Filed as F40. `MoreChildren` clamps a comment page to 100. That path was not called. Ratings unchanged. The stub returned an empty listing. No posts were fetched. No browser was opened.

Details: `feedback/lab/42-listing-page-size/README.md`.

## 2026-11-26 13:30 UTC — Lab 43 comment listing page size

`Comment.getComments` with `postId` `t3_abc` and `pageSize` 101 reaches `Listings.Comments` with `article` `abc` and `limit` 101. `truncate` is absent. Added to F40. No new finding id. `GetCommentsRequest` does not say `limit` maximum is 100. It says `limit` is per sub-tree and `truncate` (range 0-50) is the total. `MoreChildren` still clamps to 100. That path was not called. Ratings unchanged. The stub returned an empty listing. No comments were fetched. No browser was opened.

Details: `feedback/lab/43-comment-page-size/README.md`.

## 2026-11-26 13:32 UTC — Lab 44 comment truncate

`Comment.getComments` with `pageSize` 10 reaches `Listings.Comments` with `limit` 10. `truncate` is absent. The JSDoc says `pageSize` is the number of comments per request. `GetCommentsRequest` says `limit` is the maximum in each sub-tree and `truncate` (range 0-50) is the total. Filed as F41. The example `pageSize` of 100 cannot be `truncate`. Ratings unchanged. The stub returned an empty listing. No comments were fetched. No browser was opened.

Details: `feedback/lab/44-comment-truncate/README.md`.

## 2026-11-26 13:33 UTC — Lab 45 modmail temp ban duration

`tempBanConversation({ conversationId: 'abcdef', duration: 1000 })` reaches `TempBan` with `conversationId` `abcdef` and `duration` 1000. The method and `TempBanRequest` both say the maximum is 999 days. Filed as F42. Ratings unchanged. No user was banned. No browser was opened.

Details: `feedback/lab/45-temp-ban-duration/README.md`.

## 2026-11-26 13:34 UTC — Lab 46 modmail mute hours

`muteConversation({ conversationId: 'abcdef', numHours: 24 })` reaches `MuteConversation` with `numHours` 24. The method, the type, and `MuteConversationRequest` allow only 72, 168, or 672. Filed as F43. The type rejects 24, so this is the JavaScript path. Ratings unchanged. No user was muted. No browser was opened.

Details: `feedback/lab/46-mute-hours/README.md`.

## 2026-11-26 13:45 UTC — Lab 47 subreddit ban limits

`User.createRelationship` with `type` `banned`, `duration` 1000, and a 101-character `banReason` reaches `Friend` with `duration` 1000 and `banReason` length 101. `FriendRequest` says duration is an integer between 1 and 999, and `banReason` is no longer than 100 characters. Filed as F44. `reddit.banUser` copies `duration` and `reason` onto those fields. Ratings unchanged. No user was banned. No browser was opened.

Details: `feedback/lab/47-ban-limits/README.md`.

## 2026-11-26 13:46 UTC — Lab 48 ban note length

`User.createRelationship` with `duration` 1, `banReason` `spam`, and a 301-character `note` reaches `Friend` with `note` length 301. `FriendRequest` says `note` is no longer than 300 characters. Filed as F45. The duration and reason on this call are inside their documented limits. Ratings unchanged. No user was banned. No browser was opened.

Details: `feedback/lab/48-ban-note/README.md`.

## 2026-11-26 13:47 UTC — Lab 49 ban duration lower bound

`User.createRelationship` with `duration` 0 and `banReason` `spam` reaches `Friend` with `duration` 0. `FriendRequest` says duration is an integer between 1 and 999. Added to F44. No new finding id. Ratings unchanged. No user was banned. No browser was opened.

Details: `feedback/lab/49-ban-duration-zero/README.md`.

## 2026-11-26 13:48 UTC — Lab 50 flair template text

`FlairTemplate.createUserFlairTemplate` with `text` of 65 characters reaches `Flair.FlairTemplate` with `text` length 65. The request says `text` is no longer than 64 characters. `flairType` is `USER_FLAIR` and `maxEmojis` is 10. Filed as F46. Ratings unchanged. The stub returned a local template. No template was created on the host. No browser was opened.

Details: `feedback/lab/50-flair-text/README.md`.

## 2026-11-26 14:00 UTC — Lab 51 flair emoji cap

`FlairTemplate.createUserFlairTemplate` with `text` `hi` and `maxEmojis` 11 reaches `Flair.FlairTemplate` with `maxEmojis` 11. `FlairTemplateRequest` says `maxEmojis` is an integer between 1 and 10. The type is `number`. Filed as F47. The default of 10 applies only when `maxEmojis` is omitted. Ratings unchanged. The stub returned a local template. No template was created on the host. No browser was opened.

Details: `feedback/lab/51-flair-emojis/README.md`.

## 2026-11-26 14:01 UTC — Lab 52 flair emoji lower bound

`FlairTemplate.createUserFlairTemplate` with `maxEmojis` 0 reaches `Flair.FlairTemplate` with `maxEmojis` 0. The default of 10 does not replace 0. `FlairTemplateRequest` says `maxEmojis` is an integer between 1 and 10. Added to F47. No new finding id. Ratings unchanged. The stub returned a local template. No template was created on the host. No browser was opened.

Details: `feedback/lab/52-flair-emoji-zero/README.md`.

## 2026-11-26 14:02 UTC — Lab 53 flair background color

`FlairTemplate.createUserFlairTemplate` with `backgroundColor` `nope` reaches `Flair.FlairTemplate` with `backgroundColor` `nope`. `FlairTemplateRequest` says the color is a 6-digit hex value. `asFlairBackgroundColor` accepts `transparent` or `#` plus six hex digits, and it runs on the response. The option type is `string`. Filed as F48. Ratings unchanged. The stub returned `transparent` so the constructor could finish. No template was created on the host. No browser was opened.

Details: `feedback/lab/53-flair-color/README.md`.

## 2026-11-26 14:02 UTC — Lab 54 flair text color

`FlairTemplate.createUserFlairTemplate` with `textColor` `blue` reaches `Flair.FlairTemplate` with `textColor` `blue`. `asFlairTextColor` allows only `light` and `dark`, and it runs on the response. The type is `'light' | 'dark'`, so this is the JavaScript path. Filed as F49. Ratings unchanged. The stub returned `dark` so the constructor could finish. No template was created on the host. No browser was opened.

Details: `feedback/lab/54-flair-text-color/README.md`.

## 2026-11-26 14:14 UTC — Lab 55 private message subject

`reddit.sendPrivateMessage` with `to` `spez`, `text` `hello`, and a 101-character `subject` reaches `Compose` with `subject` length 101. `ComposeRequest` says `subject` is no longer than 100 characters. `fromSr` is `''`. Filed as F50. Ratings unchanged. No message was sent. No browser was opened.

Details: `feedback/lab/55-pm-subject/README.md`.

## 2026-11-26 14:17 UTC — Lab 56 modmail subject

`reddit.modMail.createConversation` with `subredditName` `askReddit`, `body` `hello`, `to` `null`, and a 101-character `subject` reaches `CreateConversation` with `subject` length 101. The method and `CreateConversationRequest` both say the maximum is 100. `to` is present and `undefined`, because `null` is written that way. Filed as F51. Ratings unchanged. No message was sent. No browser was opened.

Details: `feedback/lab/56-modmail-subject/README.md`.

## 2026-11-26 14:18 UTC — Lab 57 modmail conversation list limit

`reddit.modMail.getConversations({ limit: 101 })` reaches `GetConversations` with `limit` 101. `GetConversationsRequest` says `limit` is an integer between 1 and 100. Filed as F52. `after`, `entity`, `sort`, and `state` are present and `undefined`. Ratings unchanged. The stub returned no conversations. No browser was opened.

Details: `feedback/lab/57-modmail-limit/README.md`.

## 2026-11-26 14:18 UTC — Lab 58 modmail list limit lower bound

`reddit.modMail.getConversations({ limit: 0 })` reaches `GetConversations` with `limit` 0. `GetConversationsRequest` says `limit` is an integer between 1 and 100. Added to F52. No new finding id. Ratings unchanged. The stub returned no conversations. No browser was opened.

Details: `feedback/lab/58-modmail-limit-zero/README.md`.

## 2026-11-26 14:19 UTC — Lab 59 modmail list sort

`reddit.modMail.getConversations({ sort: 'hot' })` reaches `GetConversations` with `sort` `hot`. The type and `GetConversationsRequest` allow only `recent`, `mod`, `user`, and `unread`. Filed as F53. This is the JavaScript path. Ratings unchanged. The stub returned no conversations. No browser was opened.

Details: `feedback/lab/59-modmail-sort/README.md`.

## 2026-11-26 14:20 UTC — Lab 60 modmail list state

`reddit.modMail.getConversations({ state: 'nope' })` reaches `GetConversations` with `state` `nope`. The type and `GetConversationsRequest` allow a fixed set of state names, and `nope` is not in it. Filed as F54. This is the JavaScript path. Ratings unchanged. The stub returned no conversations. No browser was opened.

Details: `feedback/lab/60-modmail-state/README.md`.

## 2026-11-26 14:21 UTC — Lab 61 subreddit title length

`Subreddit.updateSettings` with a 101-character `title` reaches `SiteAdmin` with `title` length 101. The request says `title` is no longer than 100 characters. `sr` is `t5_2qjpg` and `name` is `testsub`. Filed as F55. Ratings unchanged. No subreddit was changed. No browser was opened.

Details: `feedback/lab/61-subreddit-title/README.md`.

## 2026-11-26 14:21 UTC — Lab 62 subreddit type

`Subreddit.updateSettings({ type: 'nope' })` reaches `SiteAdmin` with `type` `nope`. The request lists `gold_restricted`, `archived`, `restricted`, `private`, `employees_only`, `gold_only`, `public`, and `user`. TypeScript's `SubredditType` union rejects `nope`, so this is the JavaScript path. Filed as F56. Ratings unchanged. No subreddit was changed. No browser was opened.

Details: `feedback/lab/62-subreddit-type/README.md`.

## 2026-11-26 14:22 UTC — Lab 63 subreddit header title length

`Subreddit.updateSettings` with a 501-character `headerTitle` reaches `SiteAdmin` with `headerTitle` length 501. The request says `header_title` is no longer than 500 characters. `sr` is `t5_2qjpg`. Filed as F57. A search of the 2026-11-25 Discord export found no `headerTitle` mention. Ratings unchanged. No subreddit was changed. No browser was opened.

Details: `feedback/lab/63-header-title/README.md`.

## 2026-11-26 14:30 UTC — Course correction

Arsh stopped the per-field validation run. One mechanism gets one finding. Stub-only "forwards X" labs stop. High means a real app is visibly wrong or a guide sample fails. A client-only result with the host unmeasured is Low or Moderate.

Step 1 is this commit. F17, F19, F21, F27, F33, F35, F39, F40, and F42–F57 are rows of F58, including lab 61, which no longer has its own id. F1–F16, F18, F20, F22–F26, F28–F32, F34, F36, F37, F38, and F41 stay separate. The rank table is those 33 findings plus F58. The keep list is 33, so the table is 34 rather than 25–30. Ratings stay 6/10, 2/5, 2/5, 3/5.

Lab 64 had already run twice before this note: `updateSettings({ keyColor: 'nope' })` reached `SiteAdmin` with `keyColor` `nope`. It was not filed. It does not change F58's severity. The script was removed.

## 2026-11-26 14:40 UTC — Host deploy is blocked on the app wizard

`devvit new` with no portal code, in an empty directory, prints a `developers.reddit.com/new` URL and waits. Exit was 124 after 12 seconds because the process was still waiting. Enter was not pressed. The `state` value is redacted in `feedback/lab/65-host-boundary/README.md`. This machine is not a web container, so the CLI uses the localhost redirect, not copy-paste. `devvit playtest` can create `r/[app-name]_dev`, and `devvit upload` can target a subreddit under 200 subscribers, but playtest refuses until `devvit init` has registered the app. `devvit list apps` shows only `fallstack`, `ReviewLock`, and `modmirror`. Those were not touched. No host result was recorded.

The top 15 findings were checked against the 2026-11-25 Discord export. F6 is Known (npm audit high, developer message 2026-11-10, tmp override note 2026-05-22). F1, F8, F11, F12, F15, F16, F7, F2, F14, F38, F41, F18, F10, and F29 are New. Nearby messages about other zRange, HTTP, form, and TTL issues are not these bugs. The export has no role field. Details are in `feedback/FINDINGS.md` under "Discord, top 15".

## 2026-11-26 14:36 UTC — Top-15 repros, except the docs and the audit

Re-ran the committed scripts. No new finding id. Symlinks used to reach `feedback/lab/03-devvit-test/node_modules` were removed and not committed.

- F1 matched twice. `txn.get` returns `TxClient`. The guide's parse is `NaN`.
- F8 and F7 matched. `post-context.test.js` passed 5 tests, including `must call multi()` and `postId` null.
- F11 matched. `zrange.test.js` passed 3 tests. Score range is 1000. Rank range is 1005.
- F12 matched twice. Hyphenated overview names throw. A `room` listener takes `gameroom` when it subscribed first.
- F15 matched twice. String `"false"` becomes boolean `true`.
- F16 matched twice. `http: true` fails the schema. Wildcard, protocol, path, and empty domain strings parse. Server fetch forwards an unlisted host and an `http://` URL.
- F14 matched once. The secret samples fail the oneOf list, and that list does not mention `defaultValue`.
- F38 matched twice. `sort` and `timeframe` are absent on submitted, comments, and overview.
- F41 matched twice. `pageSize` 10 arrives as `limit` 10. `truncate` is absent.
- F10 matched. `ttl.test.js` passed 2 tests.
- F18 matched. `cache.test.js` passed 2 tests.
- F29 matched twice. The documented `showForm` sample throws `fields is not iterable`.

## 2026-11-26 14:49 UTC — F2 and F6 still match. `mGet` drops `""`

F2 matches on the same template commits (`a080d86`, `537cb84`, `51e9aab`). React and Phaser still say Node 22, Hono, and `npm run type-check`. That script is missing. Engines are `>=24`. The quickstart still says Node 24.18.0+ and Express. Bare's readme also says Node 22 and does not name `type-check`. `npm install` on Node v22.23.5 warned `EBADENGINE` and exited 0. This pass used `--ignore-scripts` and did not repeat `test:types` or `build`.

F6 matches. Bare is 2 high. React and Phaser are 2 high and 10 moderate. The highs are `tmp@0.0.33` and `isomorphic-git@1.33.1` through `devvit@0.15.4`. The audit fix is still `devvit@1.0.0`, created 2022-02-15. The global CLI 0.15.6 has the same two packages. No new id. Details: `feedback/lab/66-recheck-docs-audit/README.md`.

`redis.get` of a plugin value `""` stays `""`. `redis.mGet` of `["", "kept"]` returns `null` then `"kept"`. `redis.hMGet` of `[""]` returns `null`. Both runs agreed. Filed as F59. The mapping is `value || null` on those two methods. A search of the 2026-11-25 Discord export found no `mGet` mention. Ratings unchanged. The host was not called. Details: `feedback/lab/67-mget-empty/README.md`.

## 2026-11-26 14:50 UTC — Transaction rank `zRange` still sends `count` 1000

`redis.zRange('board', 0, -1)` reaches `ZRange` with `count` 0 and returns the member array. The same call on the client returned by `redis.watch` reaches `ZRange` with `count` 1000 and `byScore` false, then returns the transaction client. Both runs agreed. Added to F11. No new id. The `this` return stays F1. The host was not called. Ratings unchanged. Details: `feedback/lab/68-txn-zrange/README.md`.

## 2026-11-26 14:52 UTC — Reverse rank pages are 25 and 25 on the harness

997 members. `zRange` rank pages `0..24` and `25..49` with `reverse: true` are both length 25. The first member is `p996`. The second page starts at `p971`. Two score pages of 25 with `reverse: true` match. Both vitest runs agreed. The reported long second page does not show up on `@devvit/test`. Not filed. Details: `feedback/lab/69-zrange-reverse/README.md`.

## 2026-11-26 14:55 UTC — Hot page two keeps location. `updateSettings` is F60

`getHotPosts` page two still sends `g` `US` and `subreddit` `testsub`. Not filed. Details: `feedback/lab/70-hot-page-location/README.md`.

`updateSettings({ title, communityIcon })` sends `publicDescription` equal to the sidebar text, sets `crowdControlLevel` 0, `allowTop` false, `showMedia` false, `welcomeMessageEnabled` false, `wikiEditKarma` 0, and `wikimode` `""`, and leaves `communityIcon` off the request. The local settings object keeps the icon URL. Filed as F60, rank 16, moderate. Host not called. Known from the export by ticket title only. Details: `feedback/lab/71-update-settings-defaults/README.md`. Ratings unchanged.

## 2026-11-26 15:00 UTC — Prefixed subreddit id doubles, and that is not a finding

`id` `abc` becomes `t5_abc`. `id` `t5_abc` becomes `t5_t5_abc` and does not throw. Not filed. About data has `id` and `name`. The constructor prefixes `id`, which is the raw id on Reddit's about payload. `name` is the `t5_` id. Details: `feedback/lab/72-subreddit-id-prefix/README.md`.

## 2026-11-26 15:01 UTC — Score 0 stays 0. `edited` is F61

`zScore` and `zRank` of a member with score 0 are both `0`. A missing member is `undefined`. Not filed. Details: `feedback/lab/73-zscore-zero/README.md`.

`post.edited` and `post.isEdited()` return `1700000000` when the listing child has that `edited` value. The types say `boolean`. `false` stays `false`. A comment does the same. Filed as F61, rank 17, moderate. Host not called. No `isEdited` mention in the export. Details: `feedback/lab/74-post-edited/README.md`. Ratings unchanged.

## 2026-11-26 15:16 UTC — Empty hash field stays on `hGet` and `hGetAll`

`hSet` of `{ body: "" }` then `hGet` is `""` and `hGetAll` is `{ body: "" }`. Both vitest runs passed. `hMGet` is `[null]`, which is F59 on a stored empty string. No new method and no new id. Details: `feedback/lab/75-hget-empty/README.md`.

## 2026-11-26 15:18 UTC — Half-point scores stay. Post data keeps splash. Comment depth is F62

`zIncrBy` of `0.5` returns `0.5`, and `zScore` is `0.5`. Not filed. Details: `feedback/lab/76-zincrby-fraction/README.md`.

`setPostData({ score: 2 })` writes `developerData.score` 2 and keeps `splash` and `clientData`. `getPostData` is `{ score: 1 }` before that write. Not filed. Details: `feedback/lab/77-set-post-data/README.md`.

`getComments({ depth: 2 })` sends `depth` 2. The stub returned comments at depths 0, 1, and 2. The listing contains `t1_c0` and `t1_c1`. `t1_c2` is missing. Filed as F62, rank 13, moderate. The filter is `depth >= options.depth`. Host not called. Details: `feedback/lab/78-comment-depth/README.md`. Ratings unchanged.

## 2026-11-26 15:32 UTC — `hIncrBy` and `incrBy` of 1.5 store 1

Both calls return `1` and do not throw. `hGet` is `"1"`. `get` is `"1"`. The client forwards `1.5`. The harness `hincrby` and `incrby` add `parseInt(increment, 10)`. Protobuf encode of the same value decodes as `1` because both fields are `int64`. Filed as F63, rank 16, moderate. `zIncrBy` of `0.5` stayed `0.5` in lab 76. Host not called. No `hIncrBy` or `incrBy` mention in the export. Details: `feedback/lab/79-hincrby-fraction/README.md`. Ratings unchanged.

## 2026-11-26 15:35 UTC — Flair text is kept. Report tuples are kept. `approve()` leaves spam

Listing flair `{ e: 'text', t: 'Hello' }` becomes `{ elementType: 'text', text: 'Hello' }`. Not filed. Details: `feedback/lab/80-flair-richtext/README.md`.

`modReports: [['spam', 'mod1']]` becomes `{ reason: 'spam', author: 'mod1' }`. `userReports: [['rude', 3]]` becomes the reason `rude`. Not filed. Details: `feedback/lab/81-post-reports/README.md`.

`approve()` on a spam post and a spam comment sets `approved` true and `removed` false. `spam` stays true. Filed as F64, rank 17, moderate. Host not called. Details: `feedback/lab/82-approve-spam/README.md`. Ratings unchanged.

## 2026-11-26 15:47 UTC — `del` and `expire` return undefined

`del` of an existing key returns `undefined`, and the key is gone. `del` of a missing key also returns `undefined`. `expire` returns `undefined`, and the key is still there. The types are `Promise<void>`. The mock computes the delete count and the client ignores it. `hDel` still returns its count. Filed as F65, rank 18, moderate. Host not called. Details: `feedback/lab/83-del-count/README.md`. Ratings unchanged.

## 2026-11-26 15:49 UTC — `getRange` is inclusive. A rejected `set` returns `""`

`getRange('hello', 1, 3)` is `ell`. `getRange('hello', -3, -1)` is `llo`. `setRange` at offset 1 with `i` returns `5` and stores `hillo`. Not filed. Details: `feedback/lab/84-getrange/README.md`.

`set` with `nx` on an existing key returns `""` and leaves `first` in place. `set` with `xx` on a missing key returns `""` and does not create it. A plain `set` returns `OK`. The mock maps a nil reply with `res ?? ''`. Filed as F66, rank 16, moderate. Host not called. Details: `feedback/lab/85-set-nx/README.md`. Ratings unchanged.

## 2026-11-26 16:02 UTC — Both `nx` and `xx` overwrite. `hSetNX` returns 0

`set('note', 'second', { nx: true, xx: true })` returns `OK` and replaces `first`. The non-transaction client clears both flags. Filed as F67, rank 16, moderate. `TxClient.set` still forwards both flags. That path was not run. Host not called. Details: `feedback/lab/86-set-nx-xx/README.md`.

`hSetNX` of an existing field returns `0` and leaves `first` in place. Not filed. Details: `feedback/lab/87-hsetnx/README.md`. Ratings unchanged.

## 2026-11-26 16:10 UTC — Host probes replace part (c)

F2 and F6 were already committed in `feedback/lab/66-recheck-docs-audit`. Arsh registered `breaklab-probe` for u/BrightyBrainiac. The project is `/home/deskline/work/breaklab-host/breaklab-probe`, outside this repo. `devvit list apps` shows it with 0 installs. `fallstack`, `ReviewLock`, and `modmirror` stay untouched.

Part (c) stops here. The rename experiment is not next. The next work is the host checks below, then a status update on each finding.

## 2026-11-26 16:12 UTC — `devvit new` localhost redirect is F68

The non-web-container path listens on localhost and puts that URL in `redirect_url`. A browser on another machine cannot reach it. The portal says it is unable to connect and does not show a code. Replaying the redirect to the VM listener finished the `breaklab-probe` init. No matching Discord message. Filed as F68, rank 11, moderate. Details: `feedback/lab/65-host-boundary/README.md`. Ratings unchanged.

## 2026-11-26 16:20 UTC — F1 holds on the host

`await txn.get` inside `multi()` on `r/breaklab_probe_dev` is the `TxClient`. `exec()` returns `["42"]`. The key stays `"42"`. Two detailed lines agreed. Rank stays 1. Severity stays high. Ratings unchanged. Details: `feedback/lab/88-host-probes/README.md`.

## 2026-11-26 16:24 UTC — F11 holds on the host

`zAdd` stored 1005 members. Score `zRange` with no limit returned 1000. Two runs agreed. The key was deleted. Rank stays 3. Severity stays high. The transaction rank range was not re-run. Ratings unchanged. Details: `feedback/lab/88-host-probes/README.md`.

## 2026-11-26 16:28 UTC — F15 holds on the host

`devvit settings set flag` saved the characters `false`. `settings.get('flag')` returned boolean `true` twice. Before the command it was `undefined`. Rank stays 5. Severity stays high. Ratings unchanged. Details: `feedback/lab/88-host-probes/README.md`.

## 2026-11-26 16:36 UTC — The host denies F16's fetch

`https://example.com/` returned 200. That name is on the global list. `https://not-on-the-list.example/x` was `PERMISSION_DENIED` twice. `http://example.com/` was rejected as not https, twice. The client still forwards both. Severity is now moderate. Rank is 26. Ratings unchanged. Details: `feedback/lab/88-host-probes/README.md`.

## 2026-11-26 16:42 UTC — Server `realtime.send` on `my-channel` succeeds

`realtime.send('my-channel', { ok: true })` returned without throwing, twice. No browser was opened, so `connectRealtime` was not re-run. Rank stays 4. Severity stays high. Ratings unchanged. Details: `feedback/lab/88-host-probes/README.md`.

## 2026-11-26 16:50 UTC — The host rejects both post-data sizes

A JSON object of 2048 bytes was reported as size 2096. 2049 bytes was reported as 2097. Both exceed a host limit of 2000 bytes. The client stores both. Posts `t3_1y65idp` and `t3_1y65jn8` were deleted. This stays a row of F58 and does not raise it. Ratings unchanged. Details: `feedback/lab/88-host-probes/README.md`.

## 2026-11-26 16:56 UTC — Past expiration is readable, then gone. Cache `ttl: 1` holds

A `Date` ten seconds in the past left the key readable. `expireTime` was `0`. Two seconds later the key was missing. Two runs agreed. `cache()` with `ttl: 1` returned the first value again two seconds later, and the loader ran once. Ranks stay 15 and 14. Severity stays moderate. Ratings unchanged. Details: `feedback/lab/88-host-probes/README.md`.

## 2026-11-26 17:05 UTC — F58's three host calls

`getConversations({ limit: 101 })` returned 4 conversations and did not throw. `getHotPosts` with `pageSize` 101 returned 0 posts and did not throw. A post flair template with background `nope` came back `transparent` and was deleted. F58 is now moderate and stays rank 44. Ratings unchanged. Details: `feedback/lab/88-host-probes/README.md`.

The assigned host list is recorded. Playtest should be stopped after this commit so the cron does not keep calling Reddit.

## 2026-11-26 17:10 UTC — Host `hIncrBy` and `incrBy` of 1.5 store 1

Both calls returned `1`. `hGet` and `get` were `"1"`. Two runs agreed. Neither threw. The keys were deleted. F63 stays rank 18, moderate. Ratings unchanged. Details: `feedback/lab/88-host-probes/README.md`.

## 2026-11-26 17:14 UTC — `approve()` leaves `spam` on the object. A fresh read does not

One post. After `remove(true)` and `approve()`, the same object was `spam=true`. `getPostById` was `spam=false`. The post `t3_1y65vwa` was deleted. F64 stays rank 19, moderate. A comment was not approved. Ratings unchanged. Details: `feedback/lab/88-host-probes/README.md`.

## 2026-11-26 17:34 UTC — Host `nx` returns `""`. Host `xx` creates the key

`v0.0.1.28` on `r/breaklab_probe_dev`, twice:

```
PROBE F66 run=1 nx="" nxStored="first" xx="OK" xxStored="second"
PROBE F66 run=2 nx="" nxStored="first" xx="OK" xxStored="second"
```

`nx` on an existing key matches the harness, so F66 stays moderate and moves to rank 17. `xx` on a key that was never set returned `OK` and stored `second`. The harness returns `""` and does not create the key. `RedisClient.set` sends `xx: true` when `nx` is not set, so this is the host write, and it is separate from F66's empty-string reply and from F67 clearing both flags. Filed as F69, rank 6, high. A search of the 2026-11-25 Discord export found no Redis `set` `xx` message.

Cleanup on `v0.0.1.29` read `probe:f66:note` and `probe:f66:absent` as `undefined` before and after `del`, twice. Ratings stay 6/10, 2/5, 2/5, 3/5. Question 13 now includes the `xx` write. The score was already held down by Redis correctness. Details: `feedback/lab/85-set-nx/README.md` and `feedback/lab/88-host-probes/README.md`.

## 2026-11-26 17:38 UTC — Transaction `xx` also creates the key

`v0.0.1.31`, twice. The key was deleted first. `before` was `undefined`. `exec` was `["OK"]`. The stored string was `"second"`. `TxClient.set` forwards `xx: true`. This stays F69. No new id. Cleanup on `v0.0.1.32` read `probe:f69:absent` as `undefined` before and after `del`, twice. `probe:f66:note` and `probe:f66:absent` were already absent. Ratings unchanged. Details: `feedback/lab/88-host-probes/README.md`.

## 2026-11-26 17:40 UTC — Host `hSetNX` leaves the field

`v0.0.1.34`, twice. `hSetNX` returned `0` and `hGet` stayed `"first"`. That matches the harness. Not filed. Cleanup on `v0.0.1.35` read `probe:hsetnx:note` field `body` as `undefined` before and after `del`, twice. Ratings unchanged. Details: `feedback/lab/87-hsetnx/README.md`.

## 2026-11-26 17:43 UTC — Host `mGet` of `""` is null

`v0.0.1.37`, twice. `get` and `hGet` were `""`. `mGet` was `[null]`. `hMGet` was `[null]`. That matches the client. F59 stays moderate and moves to rank 21. Cleanup on `v0.0.1.38` read `probe:f59:note` and `probe:f59:hash` as `undefined` before and after `del`, twice. Ratings unchanged. Details: `feedback/lab/67-mget-empty/README.md`.

## 2026-11-26 17:45 UTC — Paused

Arsh said to stop and not start again until asked. The break-lab line was removed from `/home/deskline/work/overnight/threads.list`. The saved line is `/home/deskline/work/overnight/paused-breaklab.txt`. The other overnight threads stay on the list. The playtest process was stopped so its 30-second cron does not keep calling Reddit.

## 2026-11-26 17:46 UTC — Watchdog retired

The 15-minute cron entry for `watchdog.sh` was removed. `STOP` is in place, so the script exits even if the cron line is put back. `threads.list` is empty. The saved cron line and the three thread lines are `/home/deskline/work/overnight/crontab.saved` and `/home/deskline/work/overnight/threads.list.saved`. Restore steps are in `/home/deskline/work/overnight/RETIRED.txt`. Do not restore unless asked.

## Next step

Paused. Do not run another check until Arsh says to resume. Do not restore the watchdog unless asked.

When resumed, the next check is one only: `expire(0)` and `expire(-1)` on the host. `set` a key to `kept`, call `expire` with `0`, and `get` it. Do the same with a second key and `expire(-1)`. Log each `get`. Delete both keys after the lines are recorded. The harness deletes both (`feedback/lab/06-redis-ttl`). The client forwards the number. If the host also deletes both, record that on lab 06 and do not file. If a key remains, or the call throws, file that difference. Start one playtest for `breaklab-probe` from `/home/deskline/work/breaklab-host/breaklab-probe` against `r/breaklab_probe_dev` if none is running. Do not start a second one. Commit and push.

