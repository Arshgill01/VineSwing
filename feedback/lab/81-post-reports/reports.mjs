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
                    modReports: [['spam', 'mod1']],
                    userReports: [['rude', 3]],
                  },
                },
              ],
              after: '',
            },
          };
        },
      };
    },
  },
};

const [post] = await runWithContext(
  { metadata: { lab: 'breaklab' }, subredditName: 'testsub' },
  () => reddit.getHotPosts({ subredditName: 'testsub', pageSize: 1 }).get(1),
);
console.log(
  `OK modReports=${JSON.stringify(post.modReports)} modReasons=${JSON.stringify(post.modReportReasons)} userReasons=${JSON.stringify(post.userReportReasons)}`,
);
