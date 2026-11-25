import { HTTPDefinition } from './node_modules/@devvit/protos/types/devvit/plugin/http/http.js';

const calls = [];
globalThis.devvit = {
  config: {
    uses(definition) {
      return definition === HTTPDefinition;
    },
    use() {
      return {
        async Fetch(request) {
          calls.push({
            url: request.url,
            method: request.data?.method,
          });
          return {
            status: 204,
            headers: {},
            body: new Uint8Array(),
            url: request.url,
          };
        },
      };
    },
  },
};

await import('./node_modules/@devvit/shared-types/polyfill/fetch.polyfill.js');

const results = [];
for (const [url, method] of [
  ['https://example.com/api/data', 'GET'],
  ['https://not-on-the-list.example/x', 'GET'],
  ['http://example.com/api/data', 'GET'],
]) {
  const response = await fetch(url, { method });
  results.push({ url, status: response.status, sent: calls.at(-1) });
}

const { fetch: clientFetch } = await import('./node_modules/@devvit/web-view-scripts/fetch.js');
const clientCalls = [];
const location = new URL('https://webview.reddit.com/');
const globalFetch = async (request) => {
  clientCalls.push({
    url: request.url,
    authorization: request.headers.get('Authorization'),
  });
  return { ok: true, url: request.url };
};
const devvit = { token: 'breaklab-token' };
for (const url of [
  'https://external-api.com/data',
  'https://webview.reddit.com/user-data',
  'https://webview.reddit.com/api/user-data',
]) {
  await clientFetch(devvit, globalFetch, location, url);
}

console.log(JSON.stringify({ server: results, client: clientCalls }));
