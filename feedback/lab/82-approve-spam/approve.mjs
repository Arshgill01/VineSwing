import { Comment } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/reddit/models/Comment.js';
import { runWithContext } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/server/index.js';
import { reddit } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/web/server/index.js';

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
        async Hot() {
          return {
            data: {
              children: [
                {
                  data: {
                    id: 'abc',
                    title: 'title',
                    createdUtc: 1,
                    author: 'tester',
                    subreddit: 'testsub',
                    subredditId: 't5_abc',
                    url: 'https://www.reddit.com/r/testsub/',
                    permalink: '/r/testsub/comments/abc/',
                    spam: true,
                    removed: true,
                    approved: false,
                  },
                },
              ],
              after: '',
            },
          };
        },
        async Approve() {
          return {};
        },
      };
    },
  },
};

const [post] = await runWithContext(
  { metadata: { lab: 'breaklab' }, subredditName: 'testsub' },
  () => reddit.getHotPosts({ subredditName: 'testsub', pageSize: 1 }).get(1),
);
await runWithContext(
  { metadata: { lab: 'breaklab' }, subredditName: 'testsub' },
  () => post.approve(),
);
console.log(`OK approved=${post.approved} removed=${post.removed} spam=${post.spam}`);

const comment = new Comment({
  id: 'c1',
  body: 'hi',
  createdUtc: 1,
  author: 'tester',
  parentId: 't3_abc',
  linkId: 't3_abc',
  permalink: '/r/testsub/comments/abc/c1/',
  subreddit: 'testsub',
  subredditId: 't5_abc',
  spam: true,
  removed: true,
  approved: false,
});
await runWithContext(
  { metadata: { lab: 'breaklab' }, subredditName: 'testsub' },
  () => comment.approve(),
);
console.log(`OK comment approved=${comment.approved} removed=${comment.removed} spam=${comment.spam}`);
