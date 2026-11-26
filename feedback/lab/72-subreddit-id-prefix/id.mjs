import { runWithContext } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/server/index.js';
import { reddit } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/web/server/index.js';

const ids = [];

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
        async SubredditAbout(request) {
          return {
            data: {
              id: ids.shift(),
              displayName: 'testsub',
              createdUtc: 1,
              subredditType: 'public',
              title: 'Old Title',
              description: 'sidebar text',
              submissionType: 'any',
              url: '/r/testsub/',
            },
          };
        },
      };
    },
  },
};

async function read(id) {
  ids.push(id);
  try {
    const subreddit = await runWithContext(
      { metadata: { lab: 'breaklab' }, subredditName: 'testsub' },
      () => reddit.getSubredditByName('testsub'),
    );
    console.log(`OK in=${id} out=${subreddit.id}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.log(`THREW in=${id} ${message}`);
  }
}

await read('abc');
await read('t5_abc');
