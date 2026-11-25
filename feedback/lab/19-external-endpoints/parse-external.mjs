import { parseAppConfigJson } from '/home/deskline/.npm-global/lib/node_modules/devvit/node_modules/@devvit/shared-types/schemas/config-file.v1.js';

const literal = ` "server": {
    "externalEndpoints": {
      "onCommentProcessed": {"endpoint": "/external/on/comment/processed"},
      "onImageGenerated": {
    "endpoint": "/external/on/image/generated",
     "scopes": ["global"]
    }
    }
  },`;

function wrap(server) {
  return { name: 'breaklab-cfg', server };
}

function check(name, fn) {
  try {
    const value = fn();
    const endpoints = value?.server?.externalEndpoints;
    const summary = endpoints
      ? Object.entries(endpoints).map(([key, item]) => `${key}:${item.endpoint}:scopes=${JSON.stringify(item.scopes)}`).join(' ')
      : 'ok';
    console.log(`OK ${name} ${summary}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.log(`FAIL ${name} ${message.replaceAll('\n', ' ')}`);
  }
}

check('literal-snippet', () => parseAppConfigJson(JSON.parse(literal)));

check('documented-example', () => parseAppConfigJson(wrap({
  externalEndpoints: {
    onCommentProcessed: { endpoint: '/external/on/comment/processed' },
    onImageGenerated: {
      endpoint: '/external/on/image/generated',
      scopes: ['global'],
    },
  },
})));

check('endpoint-not-external', () => parseAppConfigJson(wrap({
  externalEndpoints: {
    onCommentProcessed: { endpoint: '/api/on/comment/processed' },
  },
})));

check('scope-callback', () => parseAppConfigJson(wrap({
  externalEndpoints: {
    onCommentProcessed: { endpoint: '/external/on/comment/processed', scopes: ['callback'] },
  },
})));

check('empty-scopes', () => parseAppConfigJson(wrap({
  externalEndpoints: {
    onCommentProcessed: { endpoint: '/external/on/comment/processed', scopes: [] },
  },
})));

check('both-scopes', () => parseAppConfigJson(wrap({
  externalEndpoints: {
    onImageGenerated: { endpoint: '/external/on/image/generated', scopes: ['install', 'global'] },
  },
})));

check('omitted-scopes', () => parseAppConfigJson(wrap({
  externalEndpoints: {
    onCommentProcessed: { endpoint: '/external/on/comment/processed' },
  },
})));

check('name-with-space', () => parseAppConfigJson(wrap({
  externalEndpoints: {
    'on comment': { endpoint: '/external/on/comment/processed' },
  },
})));

check('external-root-only', () => parseAppConfigJson(wrap({
  externalEndpoints: {
    onCommentProcessed: { endpoint: '/external/' },
  },
})));
