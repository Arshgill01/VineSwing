import { createDevvitTest } from '@devvit/test/server/vitest';
import { notifications } from '@devvit/notifications';
import { expect } from 'vitest';

const test = createDevvitTest();

function describe(error) {
  return error instanceof Error ? `${error.name}: ${error.message}` : String(error);
}

test('documented notification list and enqueue', async () => {
  let noArg = 'no-throw';
  try {
    noArg = JSON.stringify(await notifications.listOptedInUsers());
  } catch (error) {
    noArg = describe(error);
  }

  const optedIn = await notifications.optInCurrentUser();

  let afterOptIn = 'no-throw';
  try {
    const recipients = await notifications.listOptedInUsers();
    afterOptIn = JSON.stringify({
      keys: Object.keys(recipients),
      userIds: recipients.userIds,
      hasUsernames: Object.hasOwn(recipients, 'usernames'),
    });
  } catch (error) {
    afterOptIn = describe(error);
  }

  let unknownCursor = 'no-throw';
  try {
    unknownCursor = JSON.stringify(await notifications.listOptedInUsers({
      after: '1764876078573:t2_ltrlsg7l',
      limit: 100,
    }));
  } catch (error) {
    unknownCursor = describe(error);
  }

  let queued = 'no-throw';
  try {
    queued = JSON.stringify(await notifications.enqueue({
      title: 'Hello {{name}}!',
      body: 'You have {{score}} new points.',
      recipients: [
        { userId: 't2_abc123', link: 't3_xyz987', data: { name: 'Alex', score: '42' } },
        { userId: 't2_def456', link: 't3_xyz987', data: { name: 'Jordan', score: '7' } },
        { userId: 't2_ghi789', link: 't3_xyz987', data: { name: 'Sam', score: '13' } },
      ],
    }));
  } catch (error) {
    queued = describe(error);
  }

  console.log(JSON.stringify({ noArg, optedIn, afterOptIn, unknownCursor, queued }));

  expect(noArg).toContain('after');
  expect(afterOptIn).toContain('after');
});
