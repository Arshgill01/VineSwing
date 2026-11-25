/**
 * Repro for the documented Redis read-check-write example on @devvit/redis 0.15.6.
 *
 * The Redis guide does:
 *   const currentRaw = await txn.get(key);
 *   const current = currentRaw ? Number.parseInt(currentRaw, 10) : 0;
 *
 * TxClient.get calls plugin.Get and then returns `this`, dropping the response.
 * Run twice in one process to show the drop is deterministic.
 */
import { TxClientImplementation } from '@devvit/redis';
import { runWithContext } from '@devvit/server';

const metadata = { repro: { values: ['txn-get'] } };
const requestContext = { metadata };

function pluginReturning(value) {
  const calls = [];
  return {
    calls,
    async Get(request) {
      calls.push('Get');
      return { value };
    },
    async HGet(request) {
      calls.push('HGet');
      return { value };
    },
    async MGet(request) {
      calls.push('MGet');
      return { values: { values: [value] } };
    },
  };
}

async function once(label, stored) {
  const plugin = pluginReturning(stored);
  await runWithContext(requestContext, async () => {
    const txn = new TxClientImplementation(plugin, { id: label }, metadata);
    const currentRaw = await txn.get('user:1:balance');
    const hashRaw = await txn.hGet('profile', 'balance');
    const multiRaw = await txn.mGet(['user:1:balance']);
    const current = currentRaw ? Number.parseInt(currentRaw, 10) : 0;
    console.log(JSON.stringify({
      label,
      pluginReturned: stored,
      pluginCalls: plugin.calls,
      getReturnedConstructor: currentRaw?.constructor?.name ?? null,
      getReturnedSameObject: currentRaw === txn,
      hGetReturnedSameObject: hashRaw === txn,
      mGetReturnedSameObject: multiRaw === txn,
      documentedParseInt: Number.isNaN(current) ? 'NaN' : current,
      documentedParseIsNaN: Number.isNaN(current),
    }));
  });
}

await once('run-1', '42');
await once('run-2', '42');
