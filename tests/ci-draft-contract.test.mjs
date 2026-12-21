import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const m3 = read('.github/workflows/m3-narrative-qa.yml');
const m4 = read('.github/workflows/m4-browser-qa.yml');

test('both workflows reopen their exact-head full gates on ready or explicit full-ci label', () => {
  for (const workflow of [m3, m4]) {
    assert.match(workflow, /types: \[opened, synchronize, reopened, ready_for_review, converted_to_draft, labeled, unlabeled\]/);
    assert.match(workflow, /pull_request\.draft == true && !contains\(github\.event\.pull_request\.labels\.\*\.name, 'full-ci'\)/);
    assert.match(workflow, /pull_request\.draft != true \|\| contains\(github\.event\.pull_request\.labels\.\*\.name, 'full-ci'\)/);
    assert.match(workflow, /git rev-parse HEAD/);
  }
});

test('full narrative suite runs once and Chromium has independent full and draft evidence', () => {
  assert.match(m3, /--test-shard="\$SHARD\/4" tests\/\*\.test\.mjs/);
  assert.match(m3, /node tools\/ci-draft-tests\.mjs/);
  assert.doesNotMatch(m4, /--test-shard|static-shard:/);
  assert.match(m4, /qa:m4:browser -- --smoke/);
  assert.match(m4, /run: npm run qa:m4:browser\r?\n/);
});

test('draft selection stays narrow and only uses tracked available tests', async () => {
  const { selectDraftTests } = await import('../tools/ci-draft-tests.mjs');
  const files = ['tests/ci-draft-contract.test.mjs','tests/m4-fresh-studio.test.mjs',
    'tests/m4-original-choice-placement.test.mjs','tests/m4-source-timing.test.mjs',
    'tests/m4-s05-source-timing.test.mjs','tests/m3-s06.test.mjs','tests/m4-s06-s07.test.mjs',
    'tests/m4-heavy.test.mjs'];
  const selected = selectDraftTests(files, ['tests/m4-source-timing.test.mjs',
    'tests/deleted.test.mjs','game-studio/src/scenes/s06.js',
    'game-studio/src/correct-s05-pacing.js', 'docs/notes.md']);
  assert.deepEqual(selected, files.slice(0,7).sort());
});

test('draft excludes only explicit full matrices, not focused regressions', async () => {
  const { draftSkipPattern } = await import('../tools/ci-draft-tests.mjs');
  const skip = new RegExp(draftSkipPattern);
  assert.equal(skip.test('[full] multi-chapter matrix'), true);
  assert.equal(skip.test('S06 times both extra choices for every original weather'), false);
  assert.equal(skip.test('original choices preserve full authored text'), false);
});
