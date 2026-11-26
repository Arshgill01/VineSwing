import { createDevvitTest } from '@devvit/test/server/vitest';
import { redis } from '@devvit/redis';
import { expect } from 'vitest';

const test = createDevvitTest();

test('fractional integer increments become 1', async () => {
  const hash = await redis.hIncrBy('counts', 'n', 1.5);
  const hashStored = await redis.hGet('counts', 'n');
  const plain = await redis.incrBy('counter', 1.5);
  const plainStored = await redis.get('counter');
  expect(hash).toBe(1);
  expect(hashStored).toBe('1');
  expect(plain).toBe(1);
  expect(plainStored).toBe('1');
});
