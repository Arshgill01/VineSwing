import { runWithContext } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/server/index.js';
import { reddit } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/web/server/index.js';

const calls = [];
const richtext = { document: [{ e: 'par', c: [{ e: 'text', t: 'Hello' }] }] };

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
            keys: Object.keys(request).sort(),
            kind: request.kind ?? null,
            sr: request.sr ?? null,
            subredditName: request.subredditName ?? null,
            title: request.title ?? null,
            hasRichtext: Object.prototype.hasOwnProperty.call(request, 'richtext'),
            richtextJson: request.richtextJson ?? null,
            runAs: request.runAs ?? null,
          });
          return { json: { data: { id: 'abc' } } };
        },
      };
    },
  },
};

try {
  await runWithContext({ metadata: { lab: 'breaklab' }, subredditName: 'testsub' }, () => reddit.submitPost({
    subredditName: 'devvit',
    title: 'Hello World',
    richtext,
  }));
  console.log(`OK calls=${JSON.stringify(calls)}`);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.log(`AFTER calls=${JSON.stringify(calls)} ${message}`);
}
