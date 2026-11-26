import { runWithContext } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/server/index.js';
import { User } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/reddit/models/User.js';

const calls = [];
const note = 'n'.repeat(301);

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
            banReason: request.banReason ?? null,
            noteLength: typeof request.note === 'string' ? request.note.length : null,
            hasNote: Object.prototype.hasOwnProperty.call(request, 'note'),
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
      duration: 1,
      banReason: 'spam',
      note,
    }),
  );
  console.log(`OK calls=${JSON.stringify(calls)}`);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.log(`AFTER calls=${JSON.stringify(calls)} ${message}`);
}
