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
        async UserWhere(request) {
          calls.push({
            keys: Object.keys(request).sort(),
            username: request.username ?? null,
            where: request.where ?? null,
            sort: request.sort ?? null,
            hasSort: Object.prototype.hasOwnProperty.call(request, 'sort'),
            timeframe: request.timeframe ?? null,
            hasTimeframe: Object.prototype.hasOwnProperty.call(request, 'timeframe'),
            t: request.t ?? null,
            hasT: Object.prototype.hasOwnProperty.call(request, 't'),
            limit: request.limit ?? null,
          });
          return { data: { children: [] } };
        },
      };
    },
  },
};

const options = {
  username: 'spez',
  sort: 'new',
  timeframe: 'day',
  limit: 1,
  pageSize: 1,
};

async function check(name, run) {
  calls.length = 0;
  try {
    const items = await runWithContext(
      { metadata: { lab: 'breaklab' }, subredditName: 'testsub' },
      run,
    );
    console.log(`OK ${name} items=${items.length} calls=${JSON.stringify(calls)}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.log(`AFTER ${name} calls=${JSON.stringify(calls)} ${message}`);
  }
}

await check('posts', () => reddit.getPostsByUser(options).get(1));
await check('comments', () => reddit.getCommentsByUser(options).get(1));
await check('overview', () => reddit.getCommentsAndPostsByUser(options).get(1));
