import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { parseAppConfigJson } from '/home/deskline/.npm-global/lib/node_modules/devvit/node_modules/@devvit/shared-types/schemas/config-file.v1.js';
import { Project, validateConfig } from '/home/deskline/.npm-global/lib/node_modules/devvit/node_modules/@devvit/cli/dist/util/project.js';

const documented = {
  name: 'breaklab-cfg',
  post: {
    dir: 'dist/client',
    entrypoints: {
      default: {
        entry: 'src/client/preview.html',
        height: 'regular',
        inline: true,
      },
      game: { entry: 'src/client/game.html' },
      leaderboard: { entry: 'src/client/leaderboard.html' },
      settings: { entry: 'src/client/settings.html' },
    },
  },
};

const root = mkdtempSync(path.join(tmpdir(), 'breaklab-entry-'));
const built = ['preview.html', 'game.html', 'leaderboard.html', 'settings.html'];
mkdirSync(path.join(root, 'dist/client'), { recursive: true });
for (const name of built) {
  writeFileSync(path.join(root, 'dist/client', name), '<!doctype html>\n');
}
writeFileSync(path.join(root, 'devvit.json'), `${JSON.stringify(documented, null, 2)}\n`);

const config = parseAppConfigJson(documented);
const probed = [];
function fileExists(filename) {
  const hit = existsSync(filename);
  const shown = filename.startsWith(root) ? path.relative(root, filename) : filename;
  probed.push({ filename: shown, hit });
  return hit;
}

const previous = process.cwd();
process.chdir(root);
try {
  const staticMissing = validateConfig(config, fileExists, 'Static');
  const dynamicMissing = validateConfig(config, fileExists, 'Dynamic');
  console.log(`STATIC ${JSON.stringify(staticMissing)}`);
  console.log(`DYNAMIC ${JSON.stringify(dynamicMissing)}`);
  for (const probe of probed) {
    console.log(`PROBE hit=${probe.hit} ${probe.filename}`);
  }
  console.log(`BUILT_SETTINGS ${existsSync('dist/client/settings.html')}`);
  console.log(`JOINED_SETTINGS ${existsSync('dist/client/src/client/settings.html')}`);

  const flat = structuredClone(documented);
  for (const entry of Object.values(flat.post.entrypoints)) {
    entry.entry = path.posix.basename(entry.entry);
  }
  const flatMissing = validateConfig(parseAppConfigJson(flat), existsSync, 'Static');
  console.log(`FLAT_STATIC ${JSON.stringify(flatMissing)}`);

  try {
    await Project.new(root, 'devvit.json', 'Static');
    console.log('PROJECT ok');
  } catch (error) {
    const label = error instanceof Error ? error.message : String(error);
    console.log(`PROJECT ${label}`);
  }

  const logs = spawnSync('devvit', ['logs'], { cwd: root, encoding: 'utf8', timeout: 15000 });
  const logsText = `${logs.stdout ?? ''}${logs.stderr ?? ''}`.replaceAll(root, '.');
  console.log(`LOGS exit=${logs.status} signal=${logs.signal ?? 'none'}`);
  console.log(logsText.trim());
} finally {
  process.chdir(previous);
  rmSync(root, { recursive: true, force: true });
}
