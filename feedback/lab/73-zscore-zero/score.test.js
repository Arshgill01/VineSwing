import { createDevvitTest } from '@devvit/test/server/vitest';
import { redis } from '@devvit/redis';
import { expect } from 'vitest';

const test = createDevvitTest();

test('score 0 stays 0', async () => {
  await redis.zAdd('board', { member: 'zero', score: 0 });
  const score = await redis.zScore('board', 'zero');
  const missing = await redis.zScore('board', 'absent');
  const rank = await redis.zRank('board', 'zero');
  expect(score).toBe(0);
  expect(missing).toBeUndefined();
  expect(rank).toBe(0);
});
