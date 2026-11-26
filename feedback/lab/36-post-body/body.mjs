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
        async Submit(request) {
          calls.push({
            kind: request.kind ?? null,
            sr: request.sr ?? null,
            title: request.title ?? null,
            text: request.text ?? null,
            hasText: Object.prototype.hasOwnProperty.call(request, 'text'),
            richtextJson: request.richtextJson ?? null,
            hasRichtextJson: Object.prototype.hasOwnProperty.call(request, 'richtextJson'),
          });
          return { json: { data: { id: 'abc' } } };
        },
      };
    },
  },
};

async function check(name, options) {
  calls.length = 0;
  try {
    await runWithContext({ metadata: { lab: 'breaklab' }, subredditName: 'testsub' }, () => reddit.submitPost(options));
    console.log(`OK ${name} calls=${JSON.stringify(calls)}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.log(`AFTER ${name} calls=${JSON.stringify(calls)} ${message}`);
  }
}

await check('both', {
  subredditName: 'devvit',
  title: 'Hello World',
  text: 'plain',
  richtext,
});
await check('neither', {
  subredditName: 'devvit',
  title: 'Hello World',
});
