// Generates custom-elements.json with modules sorted by path, so output is stable between runs.
// With --check, fails when the committed-to-disk manifest was stale (it is regenerated either way).
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const file = 'custom-elements.json';
const before = readFileSync(file, 'utf8');
// The analyzer runs through node, not npx: on Windows npx is a .cmd file that execFileSync cannot start.
const cem = fileURLToPath(import.meta.resolve('@custom-elements-manifest/analyzer/cem.js'));
execFileSync(process.execPath, [cem, 'analyze', '--litelement'], { stdio: 'ignore' });

const manifest = JSON.parse(readFileSync(file, 'utf8'));
manifest.modules.sort((a, b) => a.path.localeCompare(b.path));
const after = `${JSON.stringify(manifest, null, 2)}\n`;
writeFileSync(file, after);

if (process.argv.includes('--check') && after !== before) {
  console.error(`Manifest: ${file} was stale and has been regenerated; include it in the change.`);
  process.exit(1);
}
