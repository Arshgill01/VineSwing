import { createDevvitTest } from '@devvit/test/server/vitest';
import { redis } from '@devvit/redis';
import { expect } from 'vitest';

const test = createDevvitTest();

test('set with both nx and xx', async () => {
  await redis.set('note', 'first');
  const again = await redis.set('note', 'second', { nx: true, xx: true });
  const stored = await redis.get('note');
  expect(again).toBe('OK');
  expect(stored).toBe('second');
});
