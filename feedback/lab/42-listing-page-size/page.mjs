import { runWithContext } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/server/index.js';
import { reddit } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/web/server/index.js';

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
        async Hot(request) {
          calls.push({
            keys: Object.keys(request).sort(),
            subreddit: request.subreddit ?? null,
            limit: request.limit ?? null,
            hasLimit: Object.prototype.hasOwnProperty.call(request, 'limit'),
          });
          return { data: { children: [] } };
        },
      };
    },
  },
};

async function check(name, options) {
  calls.length = 0;
  try {
    const posts = await runWithContext(
      { metadata: { lab: 'breaklab' }, subredditName: 'testsub' },
      () => reddit.getHotPosts(options).get(1),
    );
    console.log(`OK ${name} posts=${posts.length} calls=${JSON.stringify(calls)}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.log(`AFTER ${name} calls=${JSON.stringify(calls)} ${message}`);
  }
}

await check('over', {
  subredditName: 'memes',
  pageSize: 101,
  limit: 1,
});
