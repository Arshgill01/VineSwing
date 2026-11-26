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
        async Compose(request) {
          calls.push({
            keys: Object.keys(request).sort(),
            to: request.to ?? null,
            subjectLength: typeof request.subject === 'string' ? request.subject.length : null,
            text: request.text ?? null,
            fromSr: request.fromSr ?? null,
          });
          return {};
        },
      };
    },
  },
};

try {
  await runWithContext(
    { metadata: { lab: 'breaklab' }, subredditName: 'testsub' },
    () => reddit.sendPrivateMessage({
      to: 'spez',
      subject,
      text: 'hello',
    }),
  );
  console.log(`OK calls=${JSON.stringify(calls)}`);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.log(`AFTER calls=${JSON.stringify(calls)} ${message}`);
}
