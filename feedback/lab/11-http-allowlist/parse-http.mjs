import { parseAppConfigJson } from '/home/deskline/.npm-global/lib/node_modules/devvit/node_modules/@devvit/shared-types/schemas/config-file.v1.js';

function wrap(permissions) {
  return { name: 'breaklab-cfg', server: {}, permissions };
}

const cases = [
  [
    'documented-domains',
    wrap({
      http: {
        enable: true,
        domains: ['my-site.com', 'another-domain.net'],
      },
    }),
  ],
  [
    'http-true',
    wrap({ http: true }),
  ],
  [
    'wildcard',
    wrap({ http: { enable: true, domains: ['*.example.com'] } }),
  ],
  [
    'protocol',
    wrap({ http: { enable: true, domains: ['https://api.example.com'] } }),
  ],
  [
    'path',
    wrap({ http: { enable: true, domains: ['api.example.com/webhooks'] } }),
  ],
  [
    'empty-domain',
    wrap({ http: { enable: true, domains: [''] } }),
  ],
  [
    'enable-without-domains',
    wrap({ http: { enable: true } }),
  ],
];

for (const [name, config] of cases) {
  try {
    parseAppConfigJson(config);
    console.log(`OK ${name}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.log(`FAIL ${name}`);
    console.log(message);
  }
}
