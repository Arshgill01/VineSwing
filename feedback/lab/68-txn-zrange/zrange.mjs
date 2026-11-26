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
        async Watch() {
          return { id: 'tx1' };
        },
        async ZRange(request) {
          calls.push({
            count: request.count,
            byScore: request.byScore,
            byLex: request.byLex,
            offset: request.offset,
            start: request.start,
            stop: request.stop,
          });
          return { members: ['a'] };
        },
      };
    },
  },
};

function show(value, txn) {
  if (value === txn) return 'this';
  if (Array.isArray(value)) return `array:${value.length}`;
  return typeof value;
}

try {
  await runWithContext(
    { metadata: { lab: 'breaklab' }, subredditName: 'testsub' },
    async () => {
      const plain = await redis.zRange('board', 0, -1);
      const txn = await redis.watch('board');
      const inside = await txn.zRange('board', 0, -1);
      console.log(
        `OK plain=${show(plain, txn)} inside=${show(inside, txn)} calls=${JSON.stringify(calls)}`,
      );
    },
  );
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.log(`AFTER calls=${JSON.stringify(calls)} ${message}`);
}
