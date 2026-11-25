import { parseAppConfigJson } from '/home/deskline/.npm-global/lib/node_modules/devvit/node_modules/@devvit/shared-types/schemas/config-file.v1.js';

function wrap(extra) {
  return { name: 'breaklab-cfg', server: {}, ...extra };
}

const cases = [
  [
    'forms-name-and-review',
    wrap({
      forms: {
        nameForm: '/internal/form/name-submit',
        reviewForm: '/internal/form/review-submit',
      },
    }),
  ],
  [
    'forms-dynamic',
    wrap({ forms: { dynamicForm: '/internal/form/dynamic-submit' } }),
  ],
  [
    'forms-steps',
    wrap({
      forms: {
        step1Form: '/internal/form/step1-submit',
        step2Form: '/internal/form/step2-submit',
        step3Form: '/internal/form/step3-submit',
      },
    }),
  ],
  [
    'forms-everything',
    wrap({ forms: { everythingForm: '/internal/form/everything-submit' } }),
  ],
  [
    'forms-image',
    wrap({ forms: { imageForm: '/internal/form/image-submit' } }),
  ],
  [
    'menu-basic-as-documented',
    wrap({
      menu: {
        items: [
          {
            description: 'Show user information',
            endpoint: '/internal/menu/show-info',
            location: 'post',
          },
        ],
      },
    }),
  ],
  [
    'menu-basic-plus-label',
    wrap({
      menu: {
        items: [
          {
            label: 'Show user information',
            description: 'Show user information',
            endpoint: '/internal/menu/show-info',
            location: 'post',
          },
        ],
      },
    }),
  ],
  [
    'menu-server-processing',
    wrap({
      menu: {
        items: [
          {
            label: 'Process and validate data',
            endpoint: '/internal/menu/complex-action',
            forUserType: 'moderator',
            location: 'subreddit',
          },
        ],
      },
    }),
  ],
  [
    'triggers-doc',
    wrap({
      triggers: {
        onAppUpgrade: '/internal/on-app-upgrade',
        onCommentCreate: '/internal/on-comment-create',
        onPostSubmit: '/internal/on-post-submit',
      },
    }),
  ],
  [
    'menu-location-feed',
    wrap({
      menu: {
        items: [
          {
            label: 'Nope',
            endpoint: '/internal/menu/nope',
            location: 'feed',
          },
        ],
      },
    }),
  ],
  [
    'menu-for-user-admin',
    wrap({
      menu: {
        items: [
          {
            label: 'Nope',
            endpoint: '/internal/menu/nope',
            location: 'post',
            forUserType: 'admin',
          },
        ],
      },
    }),
  ],
  [
    'menu-endpoint-not-internal',
    wrap({
      menu: {
        items: [
          {
            label: 'Nope',
            endpoint: '/api/menu/nope',
            location: 'post',
          },
        ],
      },
    }),
  ],
  [
    'trigger-unknown',
    wrap({ triggers: { onNope: '/internal/on-nope' } }),
  ],
  [
    'form-endpoint-not-internal',
    wrap({ forms: { nameForm: '/api/form/name-submit' } }),
  ],
  [
    'form-key-starts-with-digit',
    wrap({ forms: { '1bad': '/internal/form/name-submit' } }),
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
