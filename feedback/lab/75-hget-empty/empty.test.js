import { createDevvitTest } from '@devvit/test/server/vitest';
import { redis } from '@devvit/redis';
import { expect } from 'vitest';

const test = createDevvitTest();

test('empty hash field stays empty on hGet and hGetAll', async () => {
  await redis.hSet('note', { body: '' });
  const one = await redis.hGet('note', 'body');
  const all = await redis.hGetAll('note');
  const multi = await redis.hMGet('note', ['body']);
  expect(one).toBe('');
  expect(all).toEqual({ body: '' });
  expect(multi).toEqual([null]);
});
