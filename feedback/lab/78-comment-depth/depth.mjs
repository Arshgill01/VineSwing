import { Comment } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/reddit/models/Comment.js';
import { runWithContext } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/server/index.js';

function thing(id, depth, parentId) {
  return {
    kind: 't1',
    data: {
      id,
      name: `t1_${id}`,
      depth,
      body: id,
      createdUtc: 1,
      author: 'tester',
      parentId,
      linkId: 't3_abc',
      permalink: `/r/testsub/comments/abc/${id}/`,
      subreddit: 'testsub',
      subredditId: 't5_abc',
    },
  };
}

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
          calls.push({ depth: request.depth ?? null });
          return {
            listings: [
              { data: { children: [] } },
              {
                data: {
                  children: [
                    thing('c0', 0, 't3_abc'),
                    thing('c1', 1, 't1_c0'),
                    thing('c2', 2, 't1_c1'),
                  ],
                },
              },
            ],
            requestDepth: request.depth ?? null,
          };
        },
      };
    },
  },
};

function walk(comments, out) {
  for (const comment of comments) {
    out.push(comment.id);
    if (comment.replies?.children?.length) {
      walk(comment.replies.children, out);
    }
  }
}

const listing = await runWithContext(
  { metadata: { lab: 'breaklab' }, subredditName: 'testsub' },
  () => Comment.getComments({ postId: 't3_abc', depth: 2, pageSize: 10 }).get(10),
);
const ids = [];
walk(listing, ids);
console.log(`OK ids=${JSON.stringify(ids)} calls=${JSON.stringify(calls)}`);
