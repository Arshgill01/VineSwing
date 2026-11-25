import { createDevvitTest } from '@devvit/test/server/vitest';
import { settings } from '@devvit/web/server';
import { expect } from 'vitest';

const test = createDevvitTest({
  settings: {
    apiKey: 'sk-test',
    welcomeMessage: 'Welcome to our community!',
    enabledFeatures: ['welcome'],
  },
});

test('doc sample settings.get returns the harness values', async () => {
  const apiKey = await settings.get('apiKey');
  const [welcomeMessage, features] = await Promise.all([
    settings.get('welcomeMessage'),
    settings.get('enabledFeatures'),
  ]);
  expect(apiKey).toBe('sk-test');
  expect(welcomeMessage).toBe('Welcome to our community!');
  expect(features).toEqual(['welcome']);
});
