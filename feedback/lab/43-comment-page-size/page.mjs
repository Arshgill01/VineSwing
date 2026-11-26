import { runWithContext } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/server/index.js';
import { Comment } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/reddit/models/Comment.js';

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
        async Comments(request) {
          calls.push({
            keys: Object.keys(request).sort(),
            article: request.article ?? null,
            limit: request.limit ?? null,
            hasLimit: Object.prototype.hasOwnProperty.call(request, 'limit'),
            depth: request.depth ?? null,
            sort: request.sort ?? null,
            truncate: request.truncate ?? null,
            hasTruncate: Object.prototype.hasOwnProperty.call(request, 'truncate'),
          });
          return { listings: [{}, { data: { children: [] } }] };
        },
      };
    },
  },
};

calls.length = 0;
try {
  const comments = await runWithContext(
    { metadata: { lab: 'breaklab' }, subredditName: 'testsub' },
    () => Comment.getComments({ postId: 't3_abc', pageSize: 101, limit: 1 }).get(1),
  );
  console.log(`OK comments=${comments.length} calls=${JSON.stringify(calls)}`);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.log(`AFTER calls=${JSON.stringify(calls)} ${message}`);
}
