import { runWithContext } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/server/index.js';
import { FlairTemplate } from '/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/reddit/models/Flair.js';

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
        async FlairTemplate(request) {
          calls.push({
            keys: Object.keys(request).sort(),
            subreddit: request.subreddit ?? null,
            flairType: request.flairType ?? null,
            text: request.text ?? null,
            maxEmojis: request.maxEmojis ?? null,
            hasMaxEmojis: Object.prototype.hasOwnProperty.call(request, 'maxEmojis'),
          });
          return {
            id: 'flair-1',
            text: request.text,
            textColor: 'dark',
            backgroundColor: 'transparent',
            allowableContent: 'all',
            modOnly: false,
            maxEmojis: request.maxEmojis,
            textEditable: false,
          };
        },
      };
    },
  },
};

try {
  const template = await runWithContext(
    { metadata: { lab: 'breaklab' }, subredditName: 'testsub' },
    () => FlairTemplate.createUserFlairTemplate({
      subredditName: 'testsub',
      text: 'hi',
      maxEmojis: 11,
    }),
  );
  console.log(`OK id=${template.id} calls=${JSON.stringify(calls)}`);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.log(`AFTER calls=${JSON.stringify(calls)} ${message}`);
}
