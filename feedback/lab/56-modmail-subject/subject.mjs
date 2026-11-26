import { runWithContext } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/server/index.js';
import { reddit } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/web/server/index.js';

const calls = [];
const subject = 's'.repeat(101);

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
        async CreateConversation(request) {
          calls.push({
            keys: Object.keys(request).sort(),
            srName: request.srName ?? null,
            subjectLength: typeof request.subject === 'string' ? request.subject.length : null,
            body: request.body ?? null,
            to: request.to === undefined ? 'undefined' : request.to,
            hasTo: Object.prototype.hasOwnProperty.call(request, 'to'),
            isAuthorHidden: request.isAuthorHidden ?? null,
          });
          return {
            conversation: { state: 0, objIds: [] },
            messages: {},
            modActions: {},
            user: {},
          };
        },
      };
    },
  },
};

try {
  await runWithContext(
    { metadata: { lab: 'breaklab' }, subredditName: 'testsub' },
    () => reddit.modMail.createConversation({
      subredditName: 'askReddit',
      subject,
      body: 'hello',
      to: null,
    }),
  );
  console.log(`OK calls=${JSON.stringify(calls)}`);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.log(`AFTER calls=${JSON.stringify(calls)} ${message}`);
}
