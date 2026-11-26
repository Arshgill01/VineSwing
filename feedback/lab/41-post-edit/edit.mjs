import { runWithContext } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/server/index.js';
import { Comment } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/reddit/models/Comment.js';
import { Post } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/reddit/models/Post.js';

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
        async EditUserText(request) {
          calls.push({
            keys: Object.keys(request).sort(),
            thingId: request.thingId ?? null,
            text: request.text ?? null,
            hasText: Object.prototype.hasOwnProperty.call(request, 'text'),
            richtextJson: request.richtextJson ?? null,
            hasRichtextJson: Object.prototype.hasOwnProperty.call(request, 'richtextJson'),
            runAs: request.runAs ?? null,
          });
          return { json: { data: { things: [] } } };
        },
      };
    },
  },
};

async function check(name, run) {
  calls.length = 0;
  try {
    await runWithContext(
      { metadata: { lab: 'breaklab' }, subredditName: 'testsub' },
      run,
    );
    console.log(`OK ${name} calls=${JSON.stringify(calls)}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.log(`AFTER ${name} calls=${JSON.stringify(calls)} ${message}`);
  }
}

await check('post-both', () => Post.edit({
  id: 't3_abc',
  text: 'plain',
  richtext,
}));
await check('post-neither', () => Post.edit({
  id: 't3_abc',
}));
await check('comment-both', () => Comment.edit({
  id: 't1_abc',
  text: 'plain',
  richtext,
}));
await check('comment-neither', () => Comment.edit({
  id: 't1_abc',
}));
