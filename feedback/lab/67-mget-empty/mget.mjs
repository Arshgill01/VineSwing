import { runWithContext } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/server/index.js';
import { redis } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/redis/index.js';

const calls = [];

globalThis.devvit = {
  config: {
    getPermissions() {
      return [{ asUserScopes: [] }];
    },
    uses() {
      return true;
    },
    use() {
      return {
        async Get() {
          calls.push('Get');
          return { value: '' };
        },
        async MGet() {
          calls.push('MGet');
          return { values: ['', 'kept'] };
        },
        async HMGet() {
          calls.push('HMGet');
          return { values: [''] };
        },
      };
    },
  },
};

function show(value) {
  if (value === '') return 'empty-string';
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';
  return JSON.stringify(value);
}

try {
  const result = await runWithContext(
    { metadata: { lab: 'breaklab' }, subredditName: 'testsub' },
    async () => {
      const single = await redis.get('blank');
      const many = await redis.mGet(['blank', 'name']);
      const hash = await redis.hMGet('profile', ['blank']);
      return { single, many, hash };
    },
  );
  console.log(
    `OK calls=${JSON.stringify(calls)} get=${show(result.single)} mGet=${result.many.map(show).join(',')} hMGet=${result.hash.map(show).join(',')}`,
  );
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.log(`AFTER calls=${JSON.stringify(calls)} ${message}`);
}
