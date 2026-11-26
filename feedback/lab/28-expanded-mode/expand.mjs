import { parseAppConfigJson } from '/home/deskline/.npm-global/lib/node_modules/devvit/node_modules/@devvit/shared-types/schemas/config-file.v1.js';

const documented = {
  name: 'breaklab-cfg',
  server: {},
  post: {
    dir: 'dist/client',
    entrypoints: {
      default: {
        entry: 'src/client/preview.html',
        height: 'regular',
        inline: true,
      },
      game: {
        entry: 'src/client/game.html',
      },
      leaderboard: {
        entry: 'src/client/leaderboard.html',
      },
      settings: {
        entry: 'src/client/settings.html',
      },
    },
  },
};

try {
  const parsed = parseAppConfigJson(documented);
  const entries = parsed.post?.entrypoints ?? {};
  const brief = Object.fromEntries(Object.entries(entries).map(([name, entry]) => [name, {
    entry: entry.entry,
    height: entry.height,
    inline: entry.inline,
  }]));
  console.log(`PARSE ok ${JSON.stringify(brief)}`);
} catch (error) {
  const label = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
  console.log(`PARSE fail ${label}`);
}

const messages = [];
globalThis.parent = {
  postMessage(message) {
    messages.push(structuredClone(message));
  },
};

globalThis.devvit = {
  entrypoints: {
    default: 'https://example.invalid/preview.html',
    game: 'https://example.invalid/game.html',
    leaderboard: 'https://example.invalid/leaderboard.html',
    settings: 'https://example.invalid/settings.html',
  },
  token: 'stub-token',
  webViewMode: undefined,
};

const { requestExpandedMode } = await import('/home/deskline/.t3/worktrees/RedditGame/overnight-devvit-break-lab/feedback/lab/03-devvit-test/node_modules/@devvit/client/effects/web-view-mode.js');

function trustedClick() {
  return { isTrusted: true, type: 'click' };
}

function summarize() {
  return messages.map((message) => ({
    type: message.type,
    effectType: message.type === 'devvit-internal' ? message.type : message.type,
    webView: message.immersiveMode ?? null,
    telemetryEvent: message.telemetry?.event ?? null,
  }));
}

function check(name, event, entry, options) {
  messages.length = 0;
  try {
    requestExpandedMode(event, entry, options);
    console.log(`OK ${name} messages=${JSON.stringify(summarize())}`);
  } catch (error) {
    const label = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    console.log(`FAIL ${name} messages=${JSON.stringify(summarize())} ${label}`);
  }
}

check('documented-settings', trustedClick(), 'settings', { title: 'Settings' });
check('configured-game', trustedClick(), 'game', { title: 'Game' });
check('invalid-name', trustedClick(), 'not-an-entry', { title: 'Missing' });
check('untrusted-settings', { isTrusted: false, type: 'click' }, 'settings', { title: 'Settings' });
