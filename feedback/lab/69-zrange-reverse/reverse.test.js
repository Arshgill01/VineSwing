import { createDevvitTest } from '@devvit/test/server/vitest';
import { redis } from '@devvit/redis';
import { expect } from 'vitest';

const test = createDevvitTest();

test('reverse rank and score pages stay 25 items', async () => {
  const key = 'board';
  const members = Array.from({ length: 997 }, (_, i) => ({ member: `p${i}`, score: i }));
  await redis.zAdd(key, ...members);
  const card = await redis.zCard(key);
  const first = await redis.zRange(key, 0, 24, { by: 'rank', reverse: true });
  const second = await redis.zRange(key, 25, 49, { by: 'rank', reverse: true });
  const scoreFirst = await redis.zRange(key, '-inf', '+inf', {
    by: 'score',
    reverse: true,
    limit: { offset: 0, count: 25 },
  });
  const scoreSecond = await redis.zRange(key, '-inf', '+inf', {
    by: 'score',
    reverse: true,
    limit: { offset: 25, count: 25 },
  });
  expect(card).toBe(997);
  expect(first).toHaveLength(25);
  expect(second).toHaveLength(25);
  expect(first[0]).toEqual({ member: 'p996', score: 996 });
  expect(second[0]).toEqual({ member: 'p971', score: 971 });
  expect(scoreFirst).toHaveLength(25);
  expect(scoreSecond).toHaveLength(25);
  expect(scoreFirst[0]).toEqual({ member: 'p996', score: 996 });
  expect(scoreSecond[0]).toEqual({ member: 'p971', score: 971 });
});
