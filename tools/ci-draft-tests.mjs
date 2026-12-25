import { execFileSync, spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { prepareHistoricalRightsSource } from './ci-historical-rights-source.mjs';

const contracts = [
  'tests/ci-draft-contract.test.mjs',
  'tests/m4-fresh-studio.test.mjs',
  'tests/m4-original-choice-placement.test.mjs',
  'tests/z-m4-autosave.test.mjs',
  'tests/z-m4-first-episode-quality-profile.test.mjs',
  'tests/z-m4-first-episode-audio-alternatives.test.mjs',
];

export function selectDraftTests(tracked, paths) {
  const tests = tracked.filter(path => /^tests\/[\w.-]+\.test\.mjs$/.test(path));
  const affected = new Set(paths);
  const sceneIds = new Set(paths
    .filter(path => /^game-studio\/src\/.+\.js$/.test(path))
    .flatMap(path => path.match(/(?<![a-z0-9])s\d{2}(?![a-z0-9])/g) || []));
  return tests.filter(path => contracts.includes(path) || affected.has(path) ||
    [...sceneIds].some(id => path.split(/[-./]/).includes(id))).sort();
}

// Explicitly reserve only diagnosed long, cross-chapter matrices for full CI.
export const draftSkipPattern = String.raw`^\[full\] `;

function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8' });
}

function main() {
  const before = process.env.CI_BEFORE || '';
  // For a commit push use the entire newly pushed range; for events such as
  // reopening an unchanged draft, fall back to the tip's parent.
  const base = /^[a-f0-9]{40}$/.test(before) && !/^0+$/.test(before) ? before : 'HEAD^';
  const tracked = git('ls-files', '-z', '--', 'tests').split('\0');
  const changed = git('diff', '--name-only', '--no-renames', '-z', base, 'HEAD', '--').split('\0');
  const tests = selectDraftTests(tracked, changed);
  if (!contracts.every(path => tests.includes(path))) throw new Error('Missing draft CI contract');
  console.log('DRAFT_NARRATIVE_TESTS (not full release QA):', tests.join(' '));
  prepareHistoricalRightsSource(tests);
  const result = spawnSync(process.execPath, ['--test', '--test-concurrency=2', '--test-skip-pattern', draftSkipPattern, ...tests], { stdio: 'inherit' });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) main();
