# 14 — Media upload limits and display URLs

## Hypothesis

The page's `media.upload({ url: 'https://example.com/my-image.png', type: 'image' })` returns a Reddit URL. A type outside `image` and `gif`, a data URL over 20 MB, and an image whose `mediaUrl` is not on Reddit are rejected. `permissions.media: true` parses.

## Steps

[`parse-media.mjs`](parse-media.mjs) parses the page's permission with CLI 0.15.6 `parseAppConfigJson`. Two processes.

[`media.test.js`](media.test.js) was run from lab 03's harness and is stored here so that suite stays the original five tests. Two vitest processes. It uploads the documented image, then `type: 'video'`, `type: 'pdf'`, and a `data:image/png;base64,` URL of 20,971,543 bytes. It also builds a rich-text image with `mediaUrl: 'https://example.com/not-reddit.png'`. No upload to Reddit.

## Expected

The documented image upload returns `mediaId` and an `i.redd.it` URL. `pdf` throws. The oversized data URL throws, and the error names 20 MB. The rich-text image throws because the URL is not hosted on Reddit. `permissions.media: true` parses.

## Actual

Both processes agreed. `permissions.media: true` parses. The documented upload returns `media-1` and `https://i.redd.it/bogus-for-testing/media-1.png`. That sample does not throw.

`type: 'video'` returns an `i.redd.it` `.mp4` URL. The page's input type is `'image' | 'gif'`. The published `UploadMediaOptions` also allows `'video'`. `type: 'pdf'` returns an `i.redd.it` `.png` URL. The client forwards the type. The harness mock maps an unknown type to png.

The 20,971,543-byte data URL is recorded and returns an `i.redd.it` URL. The page's maximum is 20 MB, which is 20,971,520 bytes. `MediaClient.upload` does not measure the URL.

`RichTextBuilder.image` stores `https://example.com/not-reddit.png` in the document. The page says apps can only display media hosted on Reddit. `makeImage` only checks that `mediaUrl` is non-empty.

The host was not asked. A hosted upload may still reject `pdf` and a file over 20 MB.

## Evidence

[evidence/results.txt](evidence/results.txt)

## Ownership

Devvit media client, rich-text builder, and the test mock. Host enforcement was not measured.
