import { readFileSync } from 'node:fs';
import { parseAppConfigJson } from '/home/deskline/.npm-global/lib/node_modules/devvit/node_modules/@devvit/shared-types/schemas/config-file.v1.js';
import { runWithContext } from '@devvit/server';
import { reddit } from '@devvit/web/server';

const schemaPath = '/home/deskline/.npm-global/lib/node_modules/devvit/node_modules/@devvit/shared-types/schemas/config-file.v1.json';
const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));
const asUserDescription = schema.properties.permissions.properties.reddit.oneOf[0].properties.asUser.description;
console.log(`SCHEMA ${asUserDescription}`);

const parsed = parseAppConfigJson({
  name: 'breaklab-cfg',
  server: {},
  post: { entrypoints: { default: { entry: 'default' } } },
  permissions: {
    reddit: {
      asUser: ['SUBMIT_POST', 'SUBMIT_COMMENT', 'SUBSCRIBE_TO_SUBREDDIT'],
    },
  },
});
console.log(`OK asUser ${JSON.stringify(parsed.permissions.reddit.asUser)} scope=${parsed.permissions.reddit.scope}`);

const calls = [];

function installConfig(asUserScopes) {
  globalThis.devvit = {
    appConfig: {
      post: {
        entrypoints: {
          default: { name: 'default', entry: 'default' },
        },
      },
    },
    config: {
      getPermissions() {
        return [{ asUserScopes }];
      },
      uses() {
        return true;
      },
      use() {
        return {
          async SubmitCustomPost(request) {
            calls.push({
              runAs: request.runAs,
              title: request.title,
              sr: request.sr,
              text: request.userGeneratedContent?.text ?? null,
            });
            return { json: {} };
          },
        };
      },
    },
  };
}

const documented = {
  runAs: 'USER',
  userGeneratedContent: {
    text: "Hello there! This is a new post from the user's account",
  },
  subredditName: 'testsub',
  title: 'Post Title',
  entry: 'default',
};

async function check(name, opts, scopes) {
  calls.length = 0;
  installConfig(scopes);
  try {
    await runWithContext({ metadata: { lab: 'breaklab' }, subredditName: 'testsub' }, () => reddit.submitCustomPost(opts));
    console.log(`SENT ${name} ${JSON.stringify(calls)}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.log(`RESULT ${name} calls=${JSON.stringify(calls)} ${message}`);
  }
}

await check('documented', documented, [1]);
await check('no-content', { ...documented, userGeneratedContent: undefined }, [1]);
await check('scope-only', documented, []);
