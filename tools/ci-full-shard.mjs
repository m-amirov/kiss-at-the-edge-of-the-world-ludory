import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { prepareHistoricalRightsSource } from './ci-historical-rights-source.mjs';

// Long cross-chapter matrices run separately; each file still runs in full,
// exactly once. Keep the four ordinary modulo assignments stable.
const dedicatedFiles = new Map([
  ['finale', 'tests/m4-finale-pacing.test.mjs'],
  ['interactions-early', 'tests/m4-s06-s07-original-interactions.test.mjs'],
  ['interactions-late', 'tests/m4-s18-s61-original-interactions.test.mjs'],
]);

export function selectFullShard(testFiles, shard) {
  const files = [...testFiles].sort();
  if (new Set(files).size !== files.length) {
    throw new Error('Invalid full CI inventory: duplicate files');
  }
  for (const [name, file] of dedicatedFiles) {
    if (!files.includes(file)) throw new Error('Invalid full CI inventory: missing ' + name);
  }
  if (dedicatedFiles.has(shard)) return [dedicatedFiles.get(shard)];
  if (!/^[1-4]$/.test(shard)) throw new Error('Invalid full CI shard: ' + shard);
  return files.filter((file, index) => index % 4 === Number(shard) - 1 && ![...dedicatedFiles.values()].includes(file));
}

function main() {
  const all = readdirSync('tests', { withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name.endsWith('.test.mjs'))
    .map(entry => 'tests/' + entry.name);
  const files = selectFullShard(all, process.argv[2]);
  if (!files.length) throw new Error('Full CI shard has no test files');
  console.log('FULL_NARRATIVE_TESTS:', files.join(' '));
  prepareHistoricalRightsSource(files);
  const result = spawnSync(process.execPath, ['--test', '--test-concurrency=2', ...files],
    { stdio: 'inherit' });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) main();
