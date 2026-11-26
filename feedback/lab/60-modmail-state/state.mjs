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
        async GetConversations(request) {
          calls.push({
            state: request.state === undefined ? 'undefined' : request.state,
            hasState: Object.prototype.hasOwnProperty.call(request, 'state'),
          });
          return { conversations: {}, messages: {}, conversationIds: [] };
        },
      };
    },
  },
};

try {
  const result = await runWithContext(
    { metadata: { lab: 'breaklab' }, subredditName: 'testsub' },
    () => reddit.modMail.getConversations({ state: 'nope' }),
  );
  console.log(`OK count=${Object.keys(result.conversations).length} calls=${JSON.stringify(calls)}`);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.log(`AFTER calls=${JSON.stringify(calls)} ${message}`);
}
