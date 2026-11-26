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
        async Comment(request) {
          calls.push({
            keys: Object.keys(request),
            id: request.id ?? null,
            thingId: request.thingId ?? null,
            text: request.text ?? null,
            runAs: request.runAs ?? null,
            hasRunAs: Object.prototype.hasOwnProperty.call(request, 'runAs'),
          });
          return {
            json: {
              data: {
                things: [
                  {
                    data: {
                      id: 'reply',
                      body: request.text,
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

const sample = {
  id: 't1_1qgif',
  text: 'Hello world!',
  runAs: 'APP',
};

try {
  const comment = await runWithContext({ metadata: { lab: 'breaklab' }, subredditName: 'testsub' }, () => reddit.submitComment(sample));
  console.log(`OK id=${comment.id} body=${comment.body} calls=${JSON.stringify(calls)}`);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.log(`FAIL calls=${JSON.stringify(calls)} ${message}`);
}
