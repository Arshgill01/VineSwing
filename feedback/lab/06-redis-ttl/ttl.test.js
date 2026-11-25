import { createDevvitTest } from '@devvit/test/server/vitest';
import { redis } from '@devvit/redis';

const test = createDevvitTest();

async function probe(label, setup) {
  const key = `ttl:${label}`;
  await setup(key);
  const value = await redis.get(key);
  let expireTime = null;
  let expireTimeError = null;
  try {
    expireTime = await redis.expireTime(key);
  } catch (error) {
    expireTimeError = error instanceof Error ? error.message : String(error);
  }
  console.log(JSON.stringify({ label, value: value ?? null, expireTime, expireTimeError }));
}

test('ttl edges run 1', async () => {
  await probe('no-ttl', async (key) => {
    await redis.set(key, 'v');
  });
  await probe('future-1h', async (key) => {
    await redis.set(key, 'v', { expiration: new Date(Date.now() + 3600_000) });
  });
  await probe('past-10s', async (key) => {
    await redis.set(key, 'v', { expiration: new Date(Date.now() - 10_000) });
  });
  await probe('expire-0', async (key) => {
    await redis.set(key, 'v');
    await redis.expire(key, 0);
  });
  await probe('expire-neg', async (key) => {
    await redis.set(key, 'v');
    await redis.expire(key, -1);
  });
  await probe('expire-1', async (key) => {
    await redis.set(key, 'v');
    await redis.expire(key, 1);
  });
});

test('ttl edges run 2', async () => {
  await probe('past-10s', async (key) => {
    await redis.set(key, 'v', { expiration: new Date(Date.now() - 10_000) });
  });
  await probe('expire-0', async (key) => {
    await redis.set(key, 'v');
    await redis.expire(key, 0);
  });
  await probe('expire-neg', async (key) => {
    await redis.set(key, 'v');
    await redis.expire(key, -1);
  });
});
