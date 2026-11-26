import { runWithContext } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/server/index.js';
import { reddit } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/web/server/index.js';

const calls = [];

function child(n) {
  return {
    data: {
      id: `abc${n}`,
      title: `title ${n}`,
      createdUtc: 1,
      author: 'tester',
      subreddit: 'testsub',
      subredditId: 't5_abc',
      url: 'https://www.reddit.com/r/testsub/',
      permalink: `/r/testsub/comments/abc${n}/`,
    },
  };
}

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
          const page = calls.length;
          calls.push({
            g: request.g ?? null,
            subreddit: request.subreddit ?? null,
            after: request.after ?? null,
            limit: request.limit ?? null,
          });
          return {
            data: {
              children: [child(page)],
              after: page === 0 ? 't3_next' : '',
            },
          };
        },
      };
    },
  },
};

try {
  const posts = await runWithContext(
    { metadata: { lab: 'breaklab' }, subredditName: 'testsub' },
    () => reddit.getHotPosts({ subredditName: 'testsub', location: 'US', pageSize: 1 }).get(2),
  );
  console.log(`OK posts=${posts.length} calls=${JSON.stringify(calls)}`);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.log(`AFTER calls=${JSON.stringify(calls)} ${message}`);
}
