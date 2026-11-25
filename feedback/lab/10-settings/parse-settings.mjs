import { parseAppConfigJson } from '/home/deskline/.npm-global/lib/node_modules/devvit/node_modules/@devvit/shared-types/schemas/config-file.v1.js';

function wrap(settings) {
  return { name: 'breaklab-cfg', server: {}, settings };
}

const cases = [
  [
    'intro-global-and-subreddit',
    wrap({
      global: {
        apiKey: {
          type: 'string',
          label: 'API Key',
          defaultValue: '',
          isSecret: true,
        },
        environment: {
          type: 'select',
          label: 'Environment',
          options: [
            { label: 'Production', value: 'production' },
            { label: 'Development', value: 'development' },
          ],
          defaultValue: 'production',
        },
      },
      subreddit: {
        welcomeMessage: {
          type: 'string',
          label: 'Welcome Message',
          validationEndpoint: '/internal/settings/validate-message',
          defaultValue: 'Welcome to our community!',
        },
        enabledFeatures: {
          type: 'multiSelect',
          label: 'Enabled Features',
          options: [
            { label: 'Auto-moderation', value: 'automod' },
            { label: 'Welcome posts', value: 'welcome' },
            { label: 'Statistics tracking', value: 'stats' },
          ],
          defaultValue: ['welcome'],
        },
      },
    }),
  ],
  [
    'help-text',
    wrap({
      subreddit: {
        welcomeMessage: {
          type: 'string',
          label: 'Welcome Message',
          defaultValue: 'Welcome to the community!',
          helpText: 'Shown to new members.\nKeep the message short.\n\nDo not include private information.',
        },
      },
    }),
  ],
  [
    'validation-number',
    wrap({
      subreddit: {
        minimumAge: {
          type: 'number',
          label: 'Minimum Account Age (days)',
          validationEndpoint: '/internal/settings/validate-age',
          defaultValue: 7,
        },
      },
    }),
  ],
  [
    'complete-example',
    wrap({
      global: {
        openaiApiKey: {
          type: 'string',
          label: 'OpenAI API Key',
          isSecret: true,
          defaultValue: '',
        },
      },
      subreddit: {
        aiModel: {
          type: 'select',
          label: 'AI Model',
          options: [
            { label: 'GPT-4', value: 'gpt-4' },
            { label: 'GPT-3.5', value: 'gpt-3.5-turbo' },
          ],
          defaultValue: 'gpt-3.5-turbo',
        },
        maxTokens: {
          type: 'number',
          label: 'Max Response Tokens',
          validationEndpoint: '/internal/settings/validate-tokens',
          defaultValue: 150,
        },
      },
    }),
  ],
  [
    'intro-without-secret-default',
    wrap({
      global: {
        apiKey: {
          type: 'string',
          label: 'API Key',
          isSecret: true,
        },
        environment: {
          type: 'select',
          label: 'Environment',
          options: [
            { label: 'Production', value: 'production' },
            { label: 'Development', value: 'development' },
          ],
          defaultValue: 'production',
        },
      },
      subreddit: {
        welcomeMessage: {
          type: 'string',
          label: 'Welcome Message',
          validationEndpoint: '/internal/settings/validate-message',
          defaultValue: 'Welcome to our community!',
        },
        enabledFeatures: {
          type: 'multiSelect',
          label: 'Enabled Features',
          options: [
            { label: 'Auto-moderation', value: 'automod' },
            { label: 'Welcome posts', value: 'welcome' },
            { label: 'Statistics tracking', value: 'stats' },
          ],
          defaultValue: ['welcome'],
        },
      },
    }),
  ],
  [
    'secret-false-with-empty-default',
    wrap({
      global: {
        apiKey: {
          type: 'string',
          label: 'API Key',
          defaultValue: '',
          isSecret: false,
        },
      },
    }),
  ],
  [
    'secret-without-default',
    wrap({
      global: {
        apiKey: {
          type: 'string',
          label: 'API Key',
          isSecret: true,
        },
      },
    }),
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
