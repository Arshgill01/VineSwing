import { runWithContext } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/server/index.js';
import { User } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/reddit/models/User.js';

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
        async Friend(request) {
          calls.push({
            keys: Object.keys(request).sort(),
            type: request.type ?? null,
            name: request.name ?? null,
            duration: request.duration ?? null,
            hasDuration: Object.prototype.hasOwnProperty.call(request, 'duration'),
            banReason: request.banReason ?? null,
          });
          return {};
        },
      };
    },
  },
};

try {
  await runWithContext(
    { metadata: { lab: 'breaklab' }, subredditName: 'testsub' },
    () => User.createRelationship({
      type: 'banned',
      subredditName: 'testsub',
      username: 'spez',
      banReason: 'spam',
      duration: 0,
    }),
  );
  console.log(`OK calls=${JSON.stringify(calls)}`);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.log(`AFTER calls=${JSON.stringify(calls)} ${message}`);
}
