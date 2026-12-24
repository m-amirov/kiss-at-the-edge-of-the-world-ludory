import { execFileSync, spawnSync } from 'node:child_process';

export const historicalRightsSource = 'fe1b821554a71e37bcaa5520d7dadb4cf98482eb';

// Fetch only when the selected suite needs the pinned historical rights packet.
// Normal draft runs and other full shards avoid downloading the old art tree.
export function prepareHistoricalRightsSource(files) {
  if (!files.includes('tests/f6e-platform-rights.test.mjs')) return;
  const ref = `${historicalRightsSource}^{commit}`;
  if (spawnSync('git', ['cat-file', '-e', ref], { stdio: 'ignore' }).status !== 0) {
    execFileSync('git', ['fetch', '--no-tags', '--depth=1', 'origin', historicalRightsSource], { stdio: 'inherit' });
  }
  execFileSync('git', ['cat-file', '-e', ref], { stdio: 'inherit' });
}
