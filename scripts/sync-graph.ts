/**
 * Usage: npm run graph:sync <tag>
 * Downloads the public bundle and manifest of a graph release with the gh CLI, validates
 * them, copies the bundle byte for byte into src/data/graph and rebuilds graph-lite.json.
 * Repo: $GRAPH_REPO, else "<your gh login>/ai-obligation-graph".
 */
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { buildLite } from '../src/lib/graphCore';
import type { GraphBundle } from '../src/lib/graphCore';
import { BUNDLE_FILE, validateRelease } from '../src/lib/graphSync';
import type { ReleaseManifest } from '../src/lib/graphSync';

const tag = process.argv[2];
if (!tag) {
  console.error('Usage: npm run graph:sync <tag>');
  process.exit(1);
}

const gh = (args: string[]) => execFileSync('gh', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
const repo = process.env.GRAPH_REPO || `${gh(['api', 'user', '-q', '.login']).trim()}/ai-obligation-graph`;

const dir = mkdtempSync(join(tmpdir(), 'graph-sync-'));
try {
  console.log(`Downloading ${tag} from ${repo}`);
  gh(['release', 'download', tag, '-R', repo, '-p', BUNDLE_FILE, '-p', 'manifest.json', '-D', dir]);
  const bytes = readFileSync(join(dir, BUNDLE_FILE));
  const manifest = JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8')) as ReleaseManifest;
  const problems = validateRelease(bytes, manifest);
  if (problems.length) {
    console.error('Release rejected, nothing copied:\n- ' + problems.join('\n- '));
    process.exit(1);
  }
  const out = resolve('src/data/graph');
  copyFileSync(join(dir, BUNDLE_FILE), join(out, 'graph-bundle.json'));
  const bundle = JSON.parse(bytes.toString('utf8')) as GraphBundle;
  writeFileSync(join(out, 'graph-lite.json'), JSON.stringify(buildLite(bundle)) + '\n');
  console.log(`Synced graph ${bundle.graphVersion} (as of ${bundle.asOf}).`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
