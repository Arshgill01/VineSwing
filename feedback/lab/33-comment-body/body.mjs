import { runWithContext } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/server/index.js';
import { reddit } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/web/server/index.js';

const calls = [];
const richtext = { document: [{ e: 'par', c: [{ e: 'text', t: 'Rich' }] }] };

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
        async Comment(request) {
          calls.push({
            thingId: request.thingId ?? null,
            text: request.text ?? null,
            hasText: Object.prototype.hasOwnProperty.call(request, 'text'),
            richtextJson: request.richtextJson ?? null,
            hasRichtext: Object.prototype.hasOwnProperty.call(request, 'richtextJson'),
          });
          return {
            json: {
              data: {
                things: [
                  {
                    data: {
                      id: 'reply',
                      body: request.text || 'rich',
                      createdUtc: 1700000000,
                      author: 'breaklab',
                      parentId: request.thingId,
                      linkId: 't3_post',
                      permalink: '/r/test/comments/post/reply',
                      subreddit: 'test',
                      subredditId: 't5_test',
                    },
                  },
                ],
              },
            },
          };
        },
      };
    },
  },
};

async function check(name, options) {
  calls.length = 0;
  try {
    await runWithContext({ metadata: { lab: 'breaklab' }, subredditName: 'testsub' }, () => reddit.submitComment(options));
    console.log(`OK ${name} calls=${JSON.stringify(calls)}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.log(`FAIL ${name} calls=${JSON.stringify(calls)} ${message}`);
  }
}

await check('both', {
  id: 't1_1qgif',
  text: 'Hello world!',
  richtext,
  runAs: 'APP',
});
await check('neither', { id: 't1_1qgif', runAs: 'APP' });
await check('richtext-only', { id: 't1_1qgif', richtext, runAs: 'APP' });
