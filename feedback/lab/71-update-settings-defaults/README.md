# 71 — updateSettings does not send the merged settings

## Hypothesis

`updateSettings` sends only the fields the caller passed.

## Steps

[`settings.mjs`](settings.mjs) stubs `SubredditAbout` and `SiteAdmin`. About returns `allowImages: true`, title `Old Title`, and description `sidebar text`. The call is `updateSettings({ title: 'New Title', communityIcon: 'https://example.com/icon.png' })`. Two runs. No browser was opened. The host was not called. Nothing was changed on a real subreddit.

## Expected

The method comment says omitted fields stay unchanged, and only the passed fields change. `communityIcon` is on the settings object the caller can set.

## Actual

Both runs agreed. The request title is `New Title`. `description` and `publicDescription` are both `sidebar text`. `allowImages` stays `true`. The same request sets `allowTop` false, `crowdControlLevel` 0, `showMedia` false, `welcomeMessageEnabled` false, `wikiEditKarma` 0, and `wikimode` `""`. `communityIcon` is not a request field. After the call, `subreddit.settings.communityIcon` is the URL that was passed.

Filed as F60.

## Evidence

[evidence/results.txt](evidence/results.txt)
