globalThis.parent = { postMessage() {} };
const listeners = [];
globalThis.addEventListener = (_type, fn) => {
  listeners.push(fn);
};
globalThis.removeEventListener = (_type, fn) => {
  const index = listeners.indexOf(fn);
  if (index >= 0) listeners.splice(index, 1);
};

const { connectRealtime, disconnectRealtime, __clearConnections } = await import(
  './node_modules/@devvit/realtime/client/realtime.js'
);

function deliver(channel, msg) {
  const event = {
    data: {
      type: 'devvit-message',
      data: {
        realtimeEvent: {
          event: { channel, data: msg === undefined ? undefined : { msg } },
        },
      },
    },
  };
  for (const listener of [...listeners]) listener(event);
}

function listen(channel) {
  const got = [];
  connectRealtime({
    channel,
    onMessage(msg) {
      got.push(msg);
    },
  });
  return got;
}

function scenario(order) {
  __clearConnections();
  listeners.length = 0;
  const got = {};
  for (const name of order) got[name] = listen(name);
  deliver('gameroom', { n: 1 });
  deliver('room', { n: 2 });
  deliver('darkroom', { n: 3 });
  for (const name of order) disconnectRealtime(name);
  return got;
}

const shortFirst = scenario(['room', 'gameroom']);
const longFirst = scenario(['gameroom', 'room']);

function tryChannel(channel) {
  try {
    connectRealtime({ channel, onMessage() {} });
    disconnectRealtime(channel);
    return 'accepted';
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

const docChannels = Object.fromEntries(
  ['my-channel', 'user-updates', 'live-chat', 'game-updates', 'notifications', 'scores'].map(
    (channel) => [channel, tryChannel(channel)],
  ),
);

const postId = tryChannel('t3_abc123');

console.log(JSON.stringify({
  shortFirst,
  longFirst,
  docChannels,
  postId,
  listenerCount: listeners.length,
}));
