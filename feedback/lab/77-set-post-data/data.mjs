import { runWithContext } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/server/index.js';
import { reddit } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/web/server/index.js';

const stored = {
  developerData: { score: 1 },
  splash: { entry: 'default' },
  clientData: { keep: true },
};
let sent = null;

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
                  },
                },
              ],
              after: '',
            },
          };
        },
        async PersistedQuery() {
          return {
            data: {
              postInfoById: {
                devvit: { postData: JSON.stringify(stored) },
              },
            },
            errors: [],
          };
        },
        async EditCustomPost(request) {
          sent = request.postData ?? null;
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
const before = await runWithContext(
  { metadata: { lab: 'breaklab' }, subredditName: 'testsub' },
  () => post.getPostData(),
);
await runWithContext(
  { metadata: { lab: 'breaklab' }, subredditName: 'testsub' },
  () => post.setPostData({ score: 2 }),
);
console.log(`OK before=${JSON.stringify(before)} sent=${JSON.stringify(sent)}`);
