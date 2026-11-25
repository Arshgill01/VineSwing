import { createDevvitTest } from '@devvit/test/server/vitest';
import { redis } from '@devvit/redis';
import { expect } from 'vitest';

const test = createDevvitTest();

async function lengths() {
  const key = 'board';
  const members = Array.from({ length: 1005 }, (_, i) => ({ member: `p${i}`, score: i }));
  await redis.zAdd(key, ...members);
  const byScore = await redis.zRange(key, '-inf', '+inf', { by: 'score' });
  const byRank = await redis.zRange(key, 0, -1);
  return { byScore: byScore.length, byRank: byRank.length, card: await redis.zCard(key) };
}

test('zRange by score stops at 1000, run 1', async () => {
  const result = await lengths();
  console.log(JSON.stringify(result));
  expect(result.card).toBe(1005);
  expect(result.byRank).toBe(1005);
  expect(result.byScore).toBe(1000);
});

test('zRange by score stops at 1000, run 2', async () => {
  const result = await lengths();
  expect(result.card).toBe(1005);
  expect(result.byRank).toBe(1005);
  expect(result.byScore).toBe(1000);
});

test('explicit limit returns the rest', async () => {
  const key = 'board-limit';
  const members = Array.from({ length: 1005 }, (_, i) => ({ member: `p${i}`, score: i }));
  await redis.zAdd(key, ...members);
  const rows = await redis.zRange(key, '-inf', '+inf', {
    by: 'score',
    limit: { offset: 0, count: 1005 },
  });
  expect(rows.length).toBe(1005);
});
