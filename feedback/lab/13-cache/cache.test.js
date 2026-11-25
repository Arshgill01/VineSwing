import { createDevvitTest } from '@devvit/test/server/vitest';
import { cache } from '@devvit/cache';
import { redis } from '@devvit/redis';
import { reddit } from '@devvit/web/server';
import { expect, vi } from 'vitest';

const test = createDevvitTest();

test('documented cache sample returns the subreddit once', async () => {
  let calls = 0;
  const load = () =>
    cache(
      async () => {
        calls += 1;
        const subreddit = await reddit.getCurrentSubreddit();
        if (!subreddit) {
          throw new Error('Subreddit is required but missing from context');
        }
        return subreddit.name;
      },
      { key: 'current_subreddit_lab13', ttl: 24 * 60 * 60 },
    );

  const first = await load();
  const second = await load();
  expect(first).toBe('testsub');
  expect(second).toBe('testsub');
  expect(calls).toBe(1);
});

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

test('ttl of 0 and 1 stay cached past one second', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  let calls = 0;
  const load = (key, ttl) =>
    cache(
      async () => {
        calls += 1;
        return `${key}-${calls}`;
      },
      { key, ttl },
    );

  const started = Date.now();
  const first = await load('ttl-zero', 0);
  const second = await load('ttl-zero', 0);
  const stored = JSON.parse(await redis.get('__devvit_cache_val__ttl-zero'));
  const expireAt = await redis.expireTime('__devvit_cache_val__ttl-zero');
  await wait(2000);
  const afterTwo = await load('ttl-zero', 0);
  const one = await load('ttl-one', 1);
  await wait(2000);
  const oneAfterTwo = await load('ttl-one', 1);
  await wait(4000);
  const afterFloor = await load('ttl-zero', 0);

  console.log(JSON.stringify({
    first,
    second,
    afterTwo,
    one,
    oneAfterTwo,
    afterFloor,
    calls,
    valueTtlMs: stored.expires - started,
    expireAt,
    expireInSeconds: Math.round((expireAt - Date.now()) / 1000),
    warnings: warn.mock.calls.map((call) => String(call[0])),
  }));

  expect(first).toBe('ttl-zero-1');
  expect(second).toBe('ttl-zero-1');
  expect(afterTwo).toBe('ttl-zero-1');
  expect(one).toBe('ttl-one-2');
  expect(oneAfterTwo).toBe('ttl-one-2');
  expect(afterFloor).toBe('ttl-zero-3');
  warn.mockRestore();
}, 20000);
