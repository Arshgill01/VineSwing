import { runWithContext } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/server/index.js';
import { Subreddit } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/reddit/models/Subreddit.js';

const calls = [];
const title = 't'.repeat(101);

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
        async SiteAdmin(request) {
          calls.push({
            sr: request.sr ?? null,
            name: request.name ?? null,
            titleLength: typeof request.title === 'string' ? request.title.length : null,
            type: request.type ?? null,
          });
          return {};
        },
      };
    },
  },
};

const subreddit = new Subreddit({
  id: '2qjpg',
  displayName: 'testsub',
  createdUtc: 1,
  subredditType: 'public',
  title: 'Old',
  submissionType: 'any',
});

try {
  await runWithContext(
    { metadata: { lab: 'breaklab' }, subredditName: 'testsub' },
    () => subreddit.updateSettings({ title }),
  );
  console.log(`OK calls=${JSON.stringify(calls)}`);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.log(`AFTER calls=${JSON.stringify(calls)} ${message}`);
}
