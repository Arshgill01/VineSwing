import { createDevvitTest } from '@devvit/test/server/vitest';
import { redis } from '@devvit/redis';
import { expect } from 'vitest';

const test = createDevvitTest();

test('del of one key', async () => {
  await redis.set('note', 'kept');
  const removed = await redis.del('note');
  const after = await redis.get('note');
  await redis.set('ttl', 'kept');
  const expired = await redis.expire('ttl', 60);
  const still = await redis.get('ttl');
  expect(removed).toBeUndefined();
  expect(after).toBeUndefined();
  expect(expired).toBeUndefined();
  expect(still).toBe('kept');
  expect(await redis.del('missing')).toBeUndefined();
});
