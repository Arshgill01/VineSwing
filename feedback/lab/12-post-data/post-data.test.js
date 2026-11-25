import { createDevvitTest } from '@devvit/test/server/vitest';
import { reddit } from '@devvit/web/server';
import { expect } from 'vitest';

const test = createDevvitTest();

function payload(bytes) {
  const fixed = '{"v":""}'.length;
  const obj = { v: 'x'.repeat(bytes - fixed) };
  const size = Buffer.byteLength(JSON.stringify(obj));
  if (size !== bytes) {
    throw new Error(`payload size ${size} !== ${bytes}`);
  }
  return obj;
}

test('2048 and 2049 byte post data are both stored', async () => {
  const post = await reddit.submitCustomPost({
    subredditName: 'testsub',
    title: 'post data size',
    entry: 'default',
    postData: { challengeNumber: 42 },
  });
  const small = await reddit.getPostById(post.id);
  const created = await small.getPostData();
  expect(created).toEqual({ challengeNumber: 42 });

  const exact = payload(2048);
  await small.setPostData(exact);
  const afterExact = await small.getPostData();
  expect(Buffer.byteLength(JSON.stringify(afterExact))).toBe(2048);

  const over = payload(2049);
  await small.setPostData(over);
  const afterOver = await small.getPostData();
  expect(Buffer.byteLength(JSON.stringify(afterOver))).toBe(2049);
});
