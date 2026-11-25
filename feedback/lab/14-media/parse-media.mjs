import { parseAppConfigJson } from '/home/deskline/.npm-global/lib/node_modules/devvit/node_modules/@devvit/shared-types/schemas/config-file.v1.js';

const config = {
  name: 'breaklab-cfg',
  server: {},
  permissions: { media: true },
};

try {
  parseAppConfigJson(config);
  console.log('OK media-true');
} catch (error) {
  console.log('FAIL media-true');
  console.log(error instanceof Error ? error.message : String(error));
}
