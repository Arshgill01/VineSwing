import { createDevvitTest } from '@devvit/test/server/vitest';
import { redis } from '@devvit/redis';
import { context } from '@devvit/web/server';
import { Hono } from 'hono';
import { expect } from 'vitest';

const app = new Hono();
app.get('/who', (c) =>
  c.json({
    postId: context.postId ?? null,
    userId: context.userId ?? null,
    username: context.username ?? null,
  }),
);

const test = createDevvitTest({
  username: 'breaklab',
  userId: 't2_breaklab',
});

test('the guide redis fixture is absent', async ({ redis: redisFixture, mocks }) => {
  expect(redisFixture).toBeUndefined();
  expect(mocks.redis.constructor.name).toBe('RedisMock');
});

async function postHeaderDoesNotStick(ctx) {
  const before = await (await app.request('http://example.test/who')).json();
  ctx.headers['devvit-post'] = 't3_breaklab';
  const after = await (await app.request('http://example.test/who')).json();
  expect(before).toEqual({ postId: null, userId: 't2_breaklab', username: 'breaklab' });
  expect(after).toEqual({ postId: null, userId: 't2_breaklab', username: 'breaklab' });
}

test('post id stays null after header mutation, run 1', postHeaderDoesNotStick);
test('post id stays null after header mutation, run 2', postHeaderDoesNotStick);

async function transactionReadThrows() {
  await redis.set('bal', '42');
  expect(await redis.get('bal')).toBe('42');
  const txn = await redis.watch('bal');
  await expect(txn.get('bal')).rejects.toThrow(/must call multi\(\) before executing commands/);
  await txn.unwatch();
}

test('txn.get before multi throws, run 1', transactionReadThrows);
test('txn.get before multi throws, run 2', transactionReadThrows);
