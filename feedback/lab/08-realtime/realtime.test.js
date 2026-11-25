import { createDevvitTest } from '@devvit/test/server/vitest';
import { realtime } from '@devvit/web/server';
import { expect } from 'vitest';

const test = createDevvitTest();

async function burst() {
  for (let i = 0; i < 50; i++) {
    await realtime.send('board', { i });
  }
}

test('50 sends keep order and count, run 1', async ({ mocks }) => {
  await burst();
  const messages = mocks.realtime.getSentMessagesForChannel('board');
  expect(messages).toHaveLength(50);
  expect(messages.map((message) => message.data.msg.i)).toEqual(
    Array.from({ length: 50 }, (_, i) => i),
  );
  const again = mocks.realtime.getSentMessagesForChannel('board');
  expect(again).toHaveLength(50);
});

test('50 sends keep order and count, run 2', async ({ mocks }) => {
  await burst();
  const messages = mocks.realtime.getSentMessagesForChannel('board');
  expect(messages).toHaveLength(50);
  expect(messages.map((message) => message.data.msg.i)).toEqual(
    Array.from({ length: 50 }, (_, i) => i),
  );
});

test('guide sample channel is stored as data.msg', async ({ mocks }) => {
  await realtime.send('my-channel', { foo: 'bar' });
  const messages = mocks.realtime.getSentMessagesForChannel('my-channel');
  expect(messages).toHaveLength(1);
  expect(messages[0].channel).toBe('my-channel');
  expect(messages[0].data.msg).toEqual({ foo: 'bar' });
});

test('jsdoc one-argument send does not use a channel string', async ({ mocks }) => {
  const payload = { x: 1, y: 2, t2: 't2_breaklab' };
  await realtime.send(payload);
  const sent = mocks.realtime.getSentMessages();
  const channels = sent.map((message) => message.channel);
  expect(channels).toContain(payload);
  expect(sent.find((message) => message.channel === payload).data.msg).toBeUndefined();
});
