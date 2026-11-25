import { ListObjectsV2Command, PutObjectCommand } from '@aws-sdk/client-s3';
import { newS3Client } from '@devvit/blob';
import { parseAppConfigJson } from '/home/deskline/.npm-global/lib/node_modules/devvit/node_modules/@devvit/shared-types/schemas/config-file.v1.js';

const client = await newS3Client();
client.middlewareStack.add(
  () => async (args) => {
    const key = typeof args.input.Key === 'string' ? args.input.Key : '';
    const prefix = typeof args.input.Prefix === 'string' ? args.input.Prefix : '';
    console.log(`CAPTURE ${JSON.stringify({
      bucket: args.input.Bucket,
      keyBytes: Buffer.byteLength(key),
      prefixBytes: Buffer.byteLength(prefix),
      keyHasInstallPrefix: key.startsWith('install-prefix/'),
      prefixHasInstallPrefix: prefix.startsWith('install-prefix/'),
    })}`);
    throw new Error('STOP_BEFORE_NETWORK');
  },
  { step: 'serialize', name: 'stopBeforeNetwork', priority: 'high' },
);

async function check(name, command) {
  try {
    await client.send(command);
    console.log(`SENT ${name}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.log(`${message === 'STOP_BEFORE_NETWORK' ? 'OK' : 'FAIL'} ${name} ${message}`);
  }
}

await check('short-key', new PutObjectCommand({
  Bucket: 'caller-supplied-bucket',
  Key: 'notes/today.txt',
  Body: 'hello',
}));
await check('key-900', new PutObjectCommand({
  Bucket: 'caller-supplied-bucket',
  Key: 'a'.repeat(900),
  Body: 'x',
}));
await check('key-901', new PutObjectCommand({
  Bucket: 'caller-supplied-bucket',
  Key: 'a'.repeat(901),
  Body: 'x',
}));
await check('list-prefix', new ListObjectsV2Command({
  Bucket: 'caller-supplied-bucket',
  Prefix: 'notes/',
}));

try {
  const config = parseAppConfigJson({
    name: 'breaklab-cfg',
    server: {},
    permissions: { blob: true },
  });
  console.log(`OK blob-permission ${JSON.stringify(config.permissions?.blob)}`);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.log(`FAIL blob-permission ${message.replaceAll('\n', ' ')}`);
}
