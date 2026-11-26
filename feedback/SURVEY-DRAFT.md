# Survey draft

For the 2026 developer feedback form (`/home/deskline/work/data/survey-questions-2026.md`). Grounded in labs 01–63 on Devvit 0.15.6. Arsh sends this; nothing here has been submitted. Do not raise the ratings to sound more positive, and do not drop them without a new reproduction.

Evidence cutoff: 2026-11-25. CLI 0.15.6. No hosted iframe session on this VM.

## 1. How likely are you to recommend Reddit's Developer Platform? (1–10)

**6/10**

## 2. Why or why not?

I would recommend it to someone building an app that needs Reddit identity, a subreddit, and a persistent shared board. The client/server split and `devvit.json` are a coherent model, and the parts of the July report that were wrong have been fixed: app names are 3–20 characters in both the configuration page and the schema, and the page no longer tells you to run `devvit build`.

I would not recommend it yet for a game that spends balances, claims a single reward, or enforces one action per user. The Redis guide's example is:

```ts
const currentRaw = await txn.get(key);
const current = currentRaw ? Number.parseInt(currentRaw, 10) : 0;
```

On `@devvit/redis@0.15.6`, `txn.get` calls the plugin and returns the transaction client. `Number.parseInt` of that object is `NaN`. The same drop happens for `hGet` and `mGet`. A typed app does not compile the example. An untyped app writes `NaN` into the balance. That is the API the guide tells every shared-state app to use. Two local runs against the published client both produced `NaN` from a plugin value of `"42"`.

The first-run docs are also split. The quickstart requires Node 24.18.0+ and says the React starter uses Express. The React and Phaser READMEs say Node 22 and Hono. Their `package.json` engines say Node >=24, and `npm run type-check` is missing. The live changelog stops at 0.15.4 while npm latest is 0.15.6, published 2026-11-23 with no notes. I can work around a docs typo. I cannot trust a transaction read that throws away the value.

## 3. If we ran another hackathon, what category would you like?

**Shared-state games with a server-authoritative economy.** One board, inventory, or vote that many players mutate, where correctness depends on Redis transactions, idempotency, and a visible storage budget. That category forces the platform to make transaction reads, limits, and quota errors real, which is the gap this pass actually hit.

## 4. How did you hear about the hackathon?

Leave this for Arsh. I do not know which of the form's channels he saw, and I will not guess.

## 5. Developer experience (1–5)

**2/5**

## 6. Why this rating?

This score is the pre-upload contract, not a hosted playtest. I have not uploaded an app yet, and this VM cannot open a logged-in Reddit iframe, so I am not judging runtime playtest quality.

What I did judge is the path a new app hits before upload. The Redis transaction client cannot return a read. The three current starters disagree with the quickstart on Node and on Express versus Hono, and their READMEs invoke a script that npm says is missing. On Node 22, which those READMEs name, `npm install` warns that engines require Node >=24, then `test:types` and `build` succeed anyway. The same clean installs audit high: `tmp@0.0.33` and `isomorphic-git@1.33.1` through `@devvit/cli`, on the 0.15.4 template pin and on the global 0.15.6 CLI. `npm audit fix --force` offers `devvit@1.0.0` from 2022. Templates are pinned to 0.15.4 while the CLI here is 0.15.6, and 0.15.6 has no changelog entry. Those are the first things a developer copies.

`@devvit/test@0.15.6` is better than it was in July: a clean install audits 0 vulnerabilities and uses `ioredis-mock` instead of downloading Redis. The testing guide's first sample still throws, because the `{ redis }` fixture is undefined (`mocks.redis` is the mock). `txn.get` before `multi()` throws `must call multi()` in that harness, which is a different failure from the production client returning itself. A Hono route sees the configured username and still sees `postId: null` after the test sets `devvit-post`. `connectRealtime` rejects the hyphenated channel names in the realtime overview, and a listener on a short channel can take a longer channel's messages. `cleanAppSettings` turns the string `"false"` into boolean `true`. The HTTP page still says `permissions.http: true` works, and the schema rejects that boolean. The fetch wrappers forward an unlisted host, an `http://` URL, and a client request to an external origin.

A 3 would fit if the documented balance example worked and the starter commands matched the repo. A 4 or 5 needs a harness that can run that example, plus a playtest loop I have not exercised yet.

## 7. Documentation (1–5)

**2/5**

## 8. Why this rating?

The configuration reference is in better shape than it was in July: name length matches the schema (3–20), and the nonexistent `devvit build` instruction is gone. The schema itself rejects bad config with a specific message (`additional property "menuActions"`, `maximum length of 20`).

The schema also accepts `cron: "not a cron"` and an empty cron string. An endpoint that is not under `/internal/` fails, and the error names subschemas instead of the pattern. The Redis guide is not safe to copy. It parses `txn.get` as a string, the client returns `TxClient`, and the same page lists the transaction cap as both 30 and 20. Its menu sample uses `menuActions`, which the CLI schema rejects. The quickstart still says Express. Starter READMEs describe Node 22 and `npm run type-check`. The changelog a developer opens for "what changed in latest" ends at 0.15.4.

The realtime overview's client samples use `my-channel`, `user-updates`, `live-chat`, and `game-updates`. `connectRealtime` throws on each of those. The page only forbids `:`. A listener on `room` also receives `gameroom` and `darkroom`, and if it subscribed first the `gameroom` listener gets nothing. The `send` JSDoc example omits the channel argument and does not typecheck. The menu-actions page's first `devvit.json` sample has no `label`, and the schema rejects it with `requires property "label"`. The settings page's first secret sample sets `isSecret: true` and `defaultValue: ""`, and the schema rejects that combination with a subschema list that does not mention `defaultValue`. The HTTP page forbids wildcard, protocol, and path domain entries, and `parseAppConfigJson` accepts all three. It also says apps can still set `http: true`, which fails type `object`. The cache page says a TTL of about one second works. `cache()` rewrites anything under five seconds to five seconds and only warns. The media page caps uploads at 20 MB and says apps can only display Reddit-hosted media. The client uploads a larger data URL and a `pdf`, and rich text stores an `example.com` image URL. The payments add page's `devvit.json` sample contains a `//` comment, so it is not JSON. The product schema also accepts a 150-character description, a metadata key starting with `devvit-`, a duplicate sku, and a `.jpg` icon, all of which that page forbids. The text-fallback page caps the body at 40,000 characters. The client forwards 40,001. The external-endpoints page's three fetch samples handle a failed response by calling `msg.text()`, and `msg` is not defined. The navigation page says a URL must be http or https and must have a domain. `navigateTo` still emits `ftp://example.com/file` and `javascript:alert(1)`. The notifications best-practices page's `listOptedInUsers()` throws before it returns users, and the printed cursor is rejected because it is not a bare `t2_` id. The adding-streaks page divides a post's age by 26 hours, so a post created 25 hours earlier is still updated. The toasts page allows `neutral` and `success`. `showToast` emits `error` and `warning` as neutral. The blob page caps an object path at 900 bytes. The client forwards a 901-byte key after prefixing it, and it does not check the length. A caller-supplied Bucket is replaced. The config schema says `permissions.reddit.asUser` is not in use and tells you to set `scope` to `user` instead. `submitCustomPost({ runAs: 'USER' })` still throws unless that list includes `SUBMIT_POST`. The forms page's first `showForm` sample passes `{ form, data }`. The client reads `fields` on the argument and throws `fields is not iterable`. A string and an image marked `required: true` are still included in the effect. The view-modes sample sets each entry to `src/client/...html` and draws the built files as `dist/client/settings.html`. Static validation looks for `dist/client/src/client/settings.html`, and `devvit logs` exits 1 while `dist/client/settings.html` exists. The Vite guide already says to omit the `src/` prefix. Upload, playtest, and publish skip that file check. Omitting `post.dir` parses as `public`. Static validation then looks for `public/splash.html` while `dist/client/splash.html` exists. The Vite guide says the plugin always writes `dist/client`. `server.dir` already defaults to `dist/server`. That guide's server sample sets `entry` to `index.ts`, and the schema default is `index.js`. The same page says the server build writes `dist/server/index.cjs`. Static validation reports `index.ts` and `index.js` missing while `index.cjs` exists. The `submitComment` JSDoc says to pass `text` or `richtext`, but not both. The client forwards both, and a call with neither still reaches the plugin with an empty text. The `submitPost` JSDoc sample calls `RichTextBuilder.build()`. That returns a string, and `tsc --strict` rejects it with `Type 'string' is not assignable to type 'undefined'`. The same call without `.build()` typechecks. `submitPost` with both `text` and `richtext` reaches `Submit` with both bodies. A title and no body still reaches `Submit` as a self post. `SubmitRequest` says those two fields cannot both be set. The `getTopPosts` JSDoc says "controversial posts" and its example calls `getControversialPosts`. `Post.getTopPosts` still passes `sort: 'top'`. `getRisingPosts` says "hot posts" while its example calls `getRisingPosts`. That example, and the `getHotPosts` example, pass `timeframe: 'day'`. `tsc --strict` rejects both: `timeframe` is not on `GetHotPostsOptions` or `GetPostsOptions`. `getPostsByUser`, `getCommentsByUser`, and `getCommentsAndPostsByUser` accept `sort` and `timeframe`. Each `UserWhere` request omits both, while `UserWhereRequest` has `sort` and `t`. `Post.edit` and `Comment.edit` with both `text` and `richtext` reach `EditUserText` with both bodies. A call with neither body still reaches it with `text` `''`. `getHotPosts` with `pageSize` 101 reaches `Listings.Hot` with `limit` 101. `GetHotRequest` says the maximum is 100. `Comment.getComments` with `pageSize` 101 reaches `Listings.Comments` with `limit` 101. A `pageSize` of 10 also arrives as `limit` 10, and `truncate` is omitted. The JSDoc says `pageSize` is the number of comments per request. `GetCommentsRequest` says `limit` is per sub-tree and `truncate` (range 0-50) is the total. `tempBanConversation` says the maximum duration is 999 days. A call with `duration` 1000 reaches `TempBan` with `duration` 1000. `muteConversation` allows only 72, 168, or 672 hours. A JavaScript call with `numHours` 24 reaches `MuteConversation` with `numHours` 24. `FriendRequest` says a ban `duration` is 1–999 and `banReason` is at most 100 characters. A banned relationship with `duration` 1000 and a 101-character `banReason` reaches `Friend` with both. `duration` 0 reaches `Friend` as well. A `note` of 301 characters also reaches `Friend`. `FriendRequest` says `note` is at most 300 characters. `createUserFlairTemplate` with `text` of 65 characters reaches `Flair.FlairTemplate`. That request says `text` is at most 64 characters. The same method with `maxEmojis` 11 reaches `Flair.FlairTemplate` with `maxEmojis` 11. `maxEmojis` 0 reaches it as well. `FlairTemplateRequest` says `maxEmojis` is an integer from 1 to 10. The default of 10 does not replace 0. `createUserFlairTemplate` with `backgroundColor` `nope` reaches `Flair.FlairTemplate` with that color. `asFlairBackgroundColor` accepts `transparent` or a 6-digit hex color, and that check runs on the response. A JavaScript call with `textColor` `blue` also reaches `Flair.FlairTemplate`. `asFlairTextColor` allows only `light` and `dark`, and that check runs on the response. `sendPrivateMessage` with a 101-character `subject` reaches `Compose`. `ComposeRequest` says a subject is at most 100 characters. `modMail.createConversation` with a 101-character `subject` reaches `CreateConversation`. That request also says the maximum is 100. `modMail.getConversations({ limit: 101 })` reaches `GetConversations` with `limit` 101. `limit` 0 reaches it as well. That request says `limit` is an integer from 1 to 100. A JavaScript call with `sort` `hot` reaches `GetConversations` with `sort` `hot`. The allowed sorts are `recent`, `mod`, `user`, and `unread`. A JavaScript call with `state` `nope` reaches `GetConversations` with `state` `nope`. That name is not in the state list. `subreddit.updateSettings` with a 101-character `title` reaches `SiteAdmin`. That request says `title` is at most 100 characters. A JavaScript call with `type` `nope` reaches `SiteAdmin` with `type` `nope`. That name is not in the type list. `updateSettings` with a 501-character `headerTitle` reaches `SiteAdmin`. That request says `header_title` is at most 500 characters.

That is a 2 because the highest-traffic correctness examples are wrong, not because the docs are empty. Contract-testing the guide samples, README scripts, and changelog headings against the published packages would catch every item above.

## 9. Community and tech support (1–5)

**3/5**

## 10. Why this rating?

I did not ask a question in Discord or r/Devvit. A neutral 3 is the honest score. The public support channel is active enough that a November export contains same-week threads, including Redis quota conversations, but I am not grading response time or quality from an export I did not participate in. I would move this number only after we file something and see what comes back.

## 11. Do you plan on continuing to develop your project?

**Maybe**

## 12. Why or why not?

This pass is a platform lab, not a shipped game. I would keep building on Devvit for a shared-board app, because identity, posts, and Redis are the right primitives. I would not build an economy on `txn.get` until the read returns a value or the guide shows a pattern that typechecks and round-trips. Continuing depends on that fix more than on new API surface.

## 13. What database features would you like? Was Redis sufficient?

Redis is the right shape for this platform, and it is not sufficient as it behaves today.

The blocking gap is transactions. The guide's read-check-write example does not observe the current value: `@devvit/redis@0.15.6` `TxClient.get`, `hGet`, and `mGet` return the client after calling the plugin. In `@devvit/test` the same call throws `must call multi() before executing commands`, so the harness does not reproduce production. Plain `set`/`get` does work in the harness, and the install no longer compiles Redis. Two further client behaviors showed up there. `set` with an expiration `Date` ten seconds in the past keeps the value and rewrites the TTL to one second. `zRange` by score with no limit returns 1000 members out of 1005, while a rank range of the same set returns all 1005. Shared-state apps need transaction reads to return the same types as the non-transaction client, at least before `multi()`, in both places.

The second gap is that the limits are not one story. Prose says 30 concurrent transaction blocks. The table says 20. Published storage is documented as 5 GB and unpublished as 100 MB, request size as 5 MB, throughput as 40,000 commands per second, and pipelining as unsupported. I have not measured those numbers yet. Please publish one table and the exact error string when a cap is hit, plus a way to read how many bytes an installation is using. Developers are already operating against a quota they cannot see from the client.

Sets and lists are documented as unsupported. That is fine if hashes and sorted sets stay correct. `redisCompressed` is a reasonable answer for large JSON, as long as mixing clients on one key stays a hard error rather than a silent corrupt read.

I do not need a second database. I need transaction reads that return values, one published limit, and byte usage for the installation.

## 14. Open to a feedback session?

**Yes**, if the session can walk through F1 (transaction reads) on 0.15.6. Arsh should confirm before anyone is booked.

## 15. Username

`BrightyBrainiac` is the account this lab is logged in as. Arsh should replace it if the award entry needs a different username.

## 16. What would get you most excited to start a new app?

A transaction client whose `get` returns the stored string, a single page of limits with the real error text, and a starter whose README commands run on the Node version it names. `@devvit/test@0.15.6` already installs cleanly on `ioredis-mock` (0 advisories, no Redis download). It still needs a `postId` config field and a `redis` fixture that matches the testing guide. I ran that guide's first sample. The fixture is undefined.

## 17. Anything else?

Please treat the July "name length is 16" and "changelog ends at 0.13.6" notes as outdated. Names are 20. The 0.13 and 0.14 changelogs exist at their versioned URLs. What is still open, and what I can re-run:

- `TxClient` reads return `this` and the guide's balance parse becomes `NaN` (`feedback/lab/01-contract-recheck`).
- Quickstart, starter READMEs, and `engines` disagree, and `npm run type-check` is missing.
- The Redis guide's `menuActions` example fails schema validation.
- The same Redis page says 30 and 20 concurrent transactions.
- `devvit@0.15.6` (2026-11-23) has no entry on the current changelog, which stops at 0.15.4.
- Clean installs of the current React, Phaser, and bare starters (and the global 0.15.6 CLI) still resolve `inquirer@9.1.4 > tmp@0.0.33` and `isomorphic-git@1.33.1`. Both are high advisories. The only `isomorphic-git` call I found is local `git.init`, not a checkout. `npm audit fix --force` points at `devvit@1.0.0` (2022-02-15).

The install work is `feedback/lab/02-template-install`. Node 22.23.5 completed `npm install`, `test:types`, and `build` for all three templates after an engines warning. The harness work is `feedback/lab/03-devvit-test`: post id stays null, the guide's `redis` fixture is missing, and `txn.get` before `multi()` throws there. `feedback/lab/08-realtime`: 50 sends stay in order, and `connectRealtime` throws on the overview's hyphenated channels and cross-delivers suffix channels. `feedback/lab/09-forms-menu-triggers`: the menu page's first sample does not parse until `label` is added. The forms and triggers samples do parse. `feedback/lab/10-settings`: the settings page's secret examples do not parse, and a global boolean string `"false"` is read back as `true`. `feedback/lab/11-http-allowlist`: `http: true` does not parse, forbidden domain strings do, and the fetch clients forward the requests the page says are not allowed. `feedback/lab/12-post-data`: a 2049-byte JSON object is stored by `setPostData`. The page says the maximum is 2KB. The client does not check. `feedback/lab/13-cache`: a cache `ttl` of 0 or 1 is still served two seconds later. The client rewrites it to five seconds and warns. `feedback/lab/14-media`: `type: 'pdf'` and a data URL over 20 MB still return an `i.redd.it` URL, and rich text accepts an image URL that is not on Reddit. `feedback/lab/15-payments`: the payments `devvit.json` sample is not valid JSON, and the product schema accepts a description, metadata key, duplicate sku, and icon the page says are invalid. `feedback/lab/16-reddit-read`: `getCurrentSubreddit()` returned `id` and `name`, and a seeded `getPostById('t3_abc123')` returned `id` and `title`. `feedback/lab/17-search-posts`: both search samples return a `Listing`, then throw the harness error the testing guide already documents for listings. `feedback/lab/18-text-fallback`: a 40,001-character fallback is returned, and the client does not check the page's 40,000-character cap. `feedback/lab/19-external-endpoints`: the documented endpoints parse, and the fetch samples' failure branch throws `ReferenceError` because it reads `msg` instead of `rsp`. `feedback/lab/20-wiki-read`: the v1 read, the v2 read, and the v2 enrollment check throw the harness error the testing guide already documents for wiki. `feedback/lab/21-navigation`: the documented https URLs are emitted, and so are an ftp URL and a `javascript:` URL. `feedback/lab/22-notifications`: `listOptedInUsers()` throws `Cannot read properties of undefined (reading 'after')`, and the page's cursor throws because the harness requires a bare `t2_` id. `feedback/lab/23-streak-day`: the old-post guard divides by 26 hours, so a post created 25 hours earlier is not skipped. `feedback/lab/24-toasts`: the documented toasts are emitted, and `appearance: 'error'` is emitted as neutral. `feedback/lab/25-blob`: a 901-byte object key is forwarded with the install prefix and no length check. The caller-supplied Bucket is replaced. `feedback/lab/26-user-actions`: the documented `asUser` list parses, `runAs: 'USER'` is forwarded, and the schema description says that list is unused. `feedback/lab/27-forms`: the first `showForm` sample throws before it emits a form. A flat string and an image with `required: true` are emitted.

The highest-leverage patch is small: return the plugin value from transaction reads, and change the guide only if that is not the intended contract. Add a test that runs the published `deductBalance` snippet.
