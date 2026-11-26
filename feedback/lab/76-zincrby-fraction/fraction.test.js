import { createDevvitTest } from '@devvit/test/server/vitest';
import { redis } from '@devvit/redis';
import { expect } from 'vitest';

const test = createDevvitTest();

test('zIncrBy keeps a half point', async () => {
  await redis.zAdd('board', { member: 'p', score: 0 });
  const next = await redis.zIncrBy('board', 'p', 0.5);
  const score = await redis.zScore('board', 'p');
  expect(next).toBe(0.5);
  expect(score).toBe(0.5);
});
