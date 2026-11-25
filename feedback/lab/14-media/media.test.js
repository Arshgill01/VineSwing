import { createDevvitTest } from '@devvit/test/server/vitest';
import { media } from '@devvit/web/server';
import { RichTextBuilder } from '@devvit/reddit';
import { expect } from 'vitest';

const test = createDevvitTest();
const maxBytes = 20 * 1024 * 1024;

test('documented image upload returns a Reddit URL', async ({ mocks }) => {
  const uploaded = await media.upload({
    url: 'https://example.com/my-image.png',
    type: 'image',
  });
  expect(uploaded.mediaId).toBe('media-1');
  expect(uploaded.mediaUrl).toBe('https://i.redd.it/bogus-for-testing/media-1.png');
  expect(mocks.media.uploads).toHaveLength(1);
});

test('type and size limits are not applied', async ({ mocks }) => {
  const video = await media.upload({
    url: 'https://example.com/clip.mp4',
    type: 'video',
  });
  const other = await media.upload({
    url: 'https://example.com/notes.pdf',
    type: 'pdf',
  });
  const oversized = `data:image/png;base64,${'A'.repeat(maxBytes + 1)}`;
  const big = await media.upload({
    url: oversized,
    type: 'image',
  });
  const richtext = new RichTextBuilder().paragraph((paragraph) => {
    paragraph.image({ mediaUrl: 'https://example.com/not-reddit.png' });
  });
  const built = richtext.build();

  console.log(JSON.stringify({
    video,
    other,
    big: { mediaId: big.mediaId, mediaUrl: big.mediaUrl },
    oversizedUrlBytes: Buffer.byteLength(oversized),
    recordedUrlBytes: Buffer.byteLength(mocks.media.uploads.at(-1).url),
    externalImage: built.includes('https://example.com/not-reddit.png'),
  }));

  expect(video.mediaUrl).toContain('i.redd.it');
  expect(other.mediaUrl).toContain('i.redd.it');
  expect(big.mediaUrl).toContain('i.redd.it');
  expect(Buffer.byteLength(oversized)).toBeGreaterThan(maxBytes);
  expect(built).toContain('https://example.com/not-reddit.png');
}, 20000);
