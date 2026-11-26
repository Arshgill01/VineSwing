import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { parseAppConfigJson } from '/home/deskline/.npm-global/lib/node_modules/devvit/node_modules/@devvit/shared-types/schemas/config-file.v1.js';
import { validateConfig } from '/home/deskline/.npm-global/lib/node_modules/devvit/node_modules/@devvit/cli/dist/util/project.js';

const documented = {
  name: 'breaklab-cfg',
  post: {
    entrypoints: {
      default: {
        entry: 'splash.html',
      },
    },
  },
};

const root = mkdtempSync(path.join(tmpdir(), 'breaklab-dir-'));
mkdirSync(path.join(root, 'dist/client'), { recursive: true });
writeFileSync(path.join(root, 'dist/client/splash.html'), '<!doctype html>\n');

const config = parseAppConfigJson(documented);
const probed = [];
function fileExists(filename) {
  const hit = existsSync(path.isAbsolute(filename) ? filename : path.join(root, filename));
  const shown = filename.startsWith(root) ? path.relative(root, filename) : filename;
  probed.push({ filename: shown, hit });
  return hit;
}

const previous = process.cwd();
process.chdir(root);
try {
  console.log(`DIR ${JSON.stringify(config.post?.dir ?? null)} ENTRY ${JSON.stringify(config.post?.entrypoints?.default?.entry ?? null)}`);
  console.log(`STATIC ${JSON.stringify(validateConfig(config, fileExists, 'Static'))}`);
  console.log(`DYNAMIC ${JSON.stringify(validateConfig(config, fileExists, 'Dynamic'))}`);
  for (const probe of probed) {
    console.log(`PROBE hit=${probe.hit} ${probe.filename}`);
  }
  console.log(`BUILT ${existsSync('dist/client/splash.html')}`);
  console.log(`PUBLIC ${existsSync('public/splash.html')}`);
} finally {
  process.chdir(previous);
  rmSync(root, { recursive: true, force: true });
}
