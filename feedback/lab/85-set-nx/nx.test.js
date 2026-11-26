import { createDevvitTest } from '@devvit/test/server/vitest';
import { redis } from '@devvit/redis';
import { expect } from 'vitest';

const test = createDevvitTest();

test('conditional set turns a nil reply into an empty string', async () => {
  const created = await redis.set('note', 'first');
  const nx = await redis.set('note', 'second', { nx: true });
  const stored = await redis.get('note');
  const xx = await redis.set('absent', 'second', { xx: true });
  const absent = await redis.get('absent');
  expect(created).toBe('OK');
  expect(nx).toBe('');
  expect(stored).toBe('first');
  expect(xx).toBe('');
  expect(absent).toBeUndefined();
});
