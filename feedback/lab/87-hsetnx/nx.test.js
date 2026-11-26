import { createDevvitTest } from '@devvit/test/server/vitest';
import { redis } from '@devvit/redis';
import { expect } from 'vitest';

const test = createDevvitTest();

test('hSetNX on an existing field returns 0', async () => {
  await redis.hSet('note', { body: 'first' });
  const again = await redis.hSetNX('note', 'body', 'second');
  const stored = await redis.hGet('note', 'body');
  expect(again).toBe(0);
  expect(stored).toBe('first');
});
