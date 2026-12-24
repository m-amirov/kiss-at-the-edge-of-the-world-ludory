import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { prepareHistoricalRightsSource } from './ci-historical-rights-source.mjs';

const finaleFile = 'tests/m4-finale-pacing.test.mjs';

export function selectFullShard(testFiles, shard) {
  const files = [...testFiles].sort();
  if (new Set(files).size !== files.length || !files.includes(finaleFile)) {
    throw new Error('Invalid full CI inventory: duplicate files or missing finale');
  }
  if (shard === 'finale') return [finaleFile];
  if (!/^[1-4]$/.test(shard)) throw new Error('Invalid full CI shard: ' + shard);
  return files.filter((file, index) => index % 4 === Number(shard) - 1 && file !== finaleFile);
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
