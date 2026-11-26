import { createDevvitTest } from '@devvit/test/server/vitest';
import { redis } from '@devvit/redis';
import { expect } from 'vitest';

const test = createDevvitTest();

test('getRange 1 to 3 of hello is ell', async () => {
  await redis.set('word', 'hello');
  const slice = await redis.getRange('word', 1, 3);
  const tail = await redis.getRange('word', -3, -1);
  const length = await redis.setRange('word', 1, 'i');
  const stored = await redis.get('word');
  expect(slice).toBe('ell');
  expect(tail).toBe('llo');
  expect(length).toBe(5);
  expect(stored).toBe('hillo');
});
