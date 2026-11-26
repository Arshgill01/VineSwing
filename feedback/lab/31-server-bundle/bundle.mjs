import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { parseAppConfigJson } from '/home/deskline/.npm-global/lib/node_modules/devvit/node_modules/@devvit/shared-types/schemas/config-file.v1.js';
import { validateConfig } from '/home/deskline/.npm-global/lib/node_modules/devvit/node_modules/@devvit/cli/dist/util/project.js';

const documented = {
  name: 'breaklab-cfg',
  server: {
    dir: 'dist/server',
    entry: 'index.ts',
  },
};

const defaultsOnly = {
  name: 'breaklab-cfg',
  server: {},
};

const root = mkdtempSync(path.join(tmpdir(), 'breaklab-server-'));
mkdirSync(path.join(root, 'dist/server'), { recursive: true });
writeFileSync(path.join(root, 'dist/server/index.cjs'), 'module.exports = {};\n');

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
  console.log(`SERVER ${JSON.stringify({ dir: config.server?.dir ?? null, entry: config.server?.entry ?? null })}`);
  console.log(`STATIC ${JSON.stringify(validateConfig(config, fileExists, 'Static'))}`);
  console.log(`DYNAMIC ${JSON.stringify(validateConfig(config, fileExists, 'Dynamic'))}`);
  for (const probe of probed) {
    console.log(`PROBE hit=${probe.hit} ${probe.filename}`);
  }
  console.log(`CJS ${existsSync('dist/server/index.cjs')}`);
  console.log(`TS ${existsSync('dist/server/index.ts')}`);
  console.log(`JS ${existsSync('dist/server/index.js')}`);
  const defaults = parseAppConfigJson(defaultsOnly);
  console.log(`DEFAULT_SERVER ${JSON.stringify({ dir: defaults.server?.dir ?? null, entry: defaults.server?.entry ?? null })}`);
  console.log(`DEFAULT_STATIC ${JSON.stringify(validateConfig(defaults, fileExists, 'Static'))}`);
} finally {
  process.chdir(previous);
  rmSync(root, { recursive: true, force: true });
}
