import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { selectFullShard } from '../tools/ci-full-shard.mjs';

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
  const matrix = m3.match(/shard: \[([^\]]+)\]/)?.[1]?.split(', ');
  assert.deepEqual(matrix, ['1', '2', '3', '4', 'finale', 'interactions-early', 'interactions-late']);
  assert.match(m3, /run: node tools\/ci-full-shard\.mjs "\$SHARD"/);
  assert.match(m3, /needs: narrative-shard/);
  assert.match(m3, /SHARD_RESULT: \$\{\{ needs\.narrative-shard\.result \}\}/);
  assert.match(m3, /test "\$SHARD_RESULT" = success/);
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

test('full CI assigns every test file exactly once and fails closed if finale is missing', () => {
  const files = readdirSync(new URL('../tests/', import.meta.url), { withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name.endsWith('.test.mjs'))
    .map(entry => 'tests/' + entry.name);
  const sets = ['1', '2', '3', '4', 'finale', 'interactions-early', 'interactions-late'].map(shard => selectFullShard(files, shard));
  assert.ok(sets.every(set => set.length));
  assert.deepEqual(sets.flat().sort(), [...files].sort());
  assert.deepEqual(sets[4], ['tests/m4-finale-pacing.test.mjs']);
  assert.deepEqual(sets[5], ['tests/m4-s06-s07-original-interactions.test.mjs']);
  assert.deepEqual(sets[6], ['tests/m4-s18-s61-original-interactions.test.mjs']);
  for (const [shard, name] of [['interactions-early', sets[5][0]], ['interactions-late', sets[6][0]]]) {
    assert.throws(() => selectFullShard(files.filter(file => file !== name), shard), /missing/);
  }
  assert.match(m3, /timeout-minutes: \$\{\{ matrix\.shard == 'interactions-early' && 240 \|\| matrix\.shard == 'interactions-late' && 180 \|\| 90 \}\}/);
  assert.throws(() => selectFullShard(files.filter(file => file !== sets[4][0]), '1'), /missing finale/);
  assert.throws(() => selectFullShard([...files, files[0]], '2'), /duplicate files/);
  assert.throws(() => selectFullShard(files, '5'), /Invalid full CI shard/);
});

// The new policy and persistence regressions are deliberate small draft gates;
// the expensive branch matrices remain reserved for explicit full CI.
test('draft keeps trusted input, autosave, episode quality and audio proof regressions',async()=>{
 const { selectDraftTests } = await import('../tools/ci-draft-tests.mjs');
 const required=['tests/z-m4-autosave.test.mjs','tests/z-m4-first-episode-quality-profile.test.mjs','tests/z-m4-first-episode-audio-alternatives.test.mjs'];
 assert.deepEqual(selectDraftTests(required,[]),[...required].sort());
 assert.match(m4,/run: node tests\/m4-input-browser-qa\.mjs/);
});
