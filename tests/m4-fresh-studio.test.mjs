import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { assertCanonicalSplit, s24s25Splits, s24s25AddedIds, s58s26s27Splits, s58s26s27AddedIds, day14Splits, day14AddedIds, day15Splits, day15Redirects, day15AddedIds, day18Splits, day18Redirects, day18AddedIds, day18PriorSplitOverrides, finaleSplits, finaleRedirects, finaleAddedIds, s65s03CorrectionSplits, s65s03CorrectionAddedIds, s01s02CorrectionSplits, s01s02CorrectionAddedIds, s05CorrectionSplits, s05CorrectionAddedIds, s04CorrectionSplits, s04CorrectionAddedIds, s06CorrectionSplits, s06CorrectionAddedIds, s07CorrectionSplits, s07CorrectionAddedIds, s08CorrectionSplits, s08CorrectionAddedIds, s66s09s10CorrectionSplits, s66s09s10CorrectionAddedIds, s11CorrectionSplits, s11CorrectionAddedIds, s12CorrectionSplits, s12CorrectionAddedIds, s13CorrectionSplits, s13CorrectionAddedIds, s14CorrectionSplits, s14CorrectionAddedIds, s15CorrectionSplits, s15CorrectionAddedIds, s16CorrectionSplits, s16CorrectionAddedIds, s17CorrectionSplits, s17CorrectionAddedIds } from './helpers/canonical-scene-preservation.mjs';

const repoRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const original = join(repoRoot, 'game');
const studio = join(repoRoot, 'game-studio');
const textSha = file => createHash('sha256')
  .update(readFileSync(file, 'utf8').replace(/\r\n?/g, '\n'))
  .digest('hex');

test('fresh Studio game is independently owned and consumes native presentation', async () => {
  assert.ok(existsSync(join(studio, 'ludory.components.json')), 'new Studio project not created');
  const ownership = JSON.parse(readFileSync(join(studio, 'ludory.components.json')));
  const project = JSON.parse(readFileSync(join(studio, 'ludory.project.json')));
  assert.equal(ownership.schemaVersion, 2);
  assert.equal(ownership.template.id, 'narrative-interactive');
  assert.equal(ownership.template.version, '1.2.5');
  assert.equal(project.id, 'kiss-at-the-edge-of-the-world');
  assert.deepEqual(project.targets, ['yandex-games', 'vk-games']);
  assert.ok(ownership.authorFiles.includes('src/story.js'));
  assert.ok(ownership.authorFiles.includes('narrative-assets.json'));
  const main = readFileSync(join(studio, 'src/main.js'), 'utf8');
  assert.match(main, /defineNarrativePresentation/);
  assert.match(main, /Reflect\.get\(story, 'presentationData'\)/);
  assert.doesNotMatch(main, /defineEconomy|premiumChoice/);
  // Author-owned extensions are allowed, but the entire original graph's
  // authored beats, prose, conditions and branch effects must remain identical.
  // Redirects cover documented original C90/C91 compatibility chains, not rewritten canonical beats.
  const { graphData: baseline } = await import('../game/src/story.js');
  const { graphData: restored } = await import('../game-studio/src/story.js');
  const revised = new Map(restored.scenes.map(scene => [scene.id, scene]));
  assert.equal(revised.size, restored.scenes.length, 'duplicate scene IDs');
  const canonicalIds = new Set(baseline.scenes.map(scene => scene.id));
  const baselineBeats = baseline.scenes.flatMap(scene => scene.beats);
  const allBeats = restored.scenes.flatMap(scene => scene.beats);
  const byBeatId = new Map(allBeats.map(beat => [beat.id, beat]));
  assert.equal(byBeatId.size, allBeats.length, 'duplicate beat IDs');
  for (const beat of baselineBeats) {
    assert.deepEqual(byBeatId.get(beat.id), beat, 'canonical beat lost or changed: ' + beat.id);
  }
  const allSplits = { ...s24s25Splits, ...s58s26s27Splits, ...day14Splits, ...day15Splits, ...day18Splits, ...day18PriorSplitOverrides, ...finaleSplits, ...s65s03CorrectionSplits, ...s01s02CorrectionSplits, ...s05CorrectionSplits, ...s04CorrectionSplits, ...s06CorrectionSplits, ...s07CorrectionSplits, ...s08CorrectionSplits, ...s66s09s10CorrectionSplits, ...s11CorrectionSplits, ...s12CorrectionSplits, ...s13CorrectionSplits, ...s14CorrectionSplits, ...s15CorrectionSplits, ...s16CorrectionSplits, ...s17CorrectionSplits };
  const splitFragments = new Set(Object.keys(allSplits));
  for (const id of splitFragments) assert.ok(canonicalIds.has(id), 'unknown original split scene: ' + id);
  assert.equal(s24s25AddedIds.length, 40);
  assert.equal(new Set(s24s25AddedIds).size, 40);
  assert.equal(s58s26s27AddedIds.length, 38);
  assert.equal(day14AddedIds.length, 36);
  assert.equal(day15AddedIds.length, 57);
  assert.equal(day18AddedIds.length, 50);
  assert.equal(finaleAddedIds.length, 33);
  assert.equal(s65s03CorrectionAddedIds.length, 5);
  assert.equal(s01s02CorrectionAddedIds.length, 6);
  const allAddedIds = [...s24s25AddedIds, ...s58s26s27AddedIds, ...day14AddedIds, ...day15AddedIds, ...day18AddedIds, ...finaleAddedIds, ...s65s03CorrectionAddedIds, ...s01s02CorrectionAddedIds, ...s05CorrectionAddedIds, ...s04CorrectionAddedIds, ...s06CorrectionAddedIds, ...s07CorrectionAddedIds, ...s08CorrectionAddedIds, ...s66s09s10CorrectionAddedIds, ...s11CorrectionAddedIds, ...s12CorrectionAddedIds, ...s13CorrectionAddedIds, ...s14CorrectionAddedIds, ...s15CorrectionAddedIds, ...s16CorrectionAddedIds, ...s17CorrectionAddedIds];
  assert.equal(new Set(allAddedIds).size, allAddedIds.length);
  for (const id of allAddedIds) {
    assert.ok(!canonicalIds.has(id), 'new pacing ID conflicts with canonical scene: ' + id);
    assert.ok(revised.has(id), 'missing approved pacing scene: ' + id);
  }
  for (const originalScene of baseline.scenes) {
    const current = revised.get(originalScene.id);
    assert.ok(current, `missing original scene: ${originalScene.id}`);
    const split = allSplits[originalScene.id];
    if (split) {
      assertCanonicalSplit(originalScene, revised, split);
      continue;
    }
    assert.deepEqual(current.beats, originalScene.beats, `canonical beat changed: ${originalScene.id}`);
    const redirectedTransitions = {
      's01-common': 's02-road',
      's02-common': 's65-guesthouse',
      's15-nick-voice': 's15-c90',
      's16-room': 's16-c91',
      's17-n-a': 's17-c91',
      's17-common-a': 's17-pacing-common',
      's22-intro': 's22-s17-c90-echo-dispatch',
      's18-postcards': 's18-c90',
      's18-song': 's18-c90',
      's19-camera-free': 's19-c90',
      's19-breakfast': 's19-c90',
      's20-breakfast': 's20-c90',
      's20-waterfront': 's20-c90',
      's21-friend': 's21-c90',
      's21-bookstore': 's21-c90',
      's61-friend': 's61-c90',
      's61-bookstore': 's61-c90',
      's22-stop-group': 's22-c90',
      's22-stop-notes': 's22-c90',
      's23-stop-group': 's23-c90',
      's23-stop-notes': 's23-c90',
      's60-common': 's41-intro',
      's24-evening-nick': 's24-c90',
      's24-evening-damir': 's24-c90',
      's58-choice-alone': 's58-c90',
      's26-callback-alice-damir': 's26-c91',
      's26-callback-alice-self': 's26-c91',
      ...day15Redirects,
      ...day18Redirects,
      ...finaleRedirects,
    };
    assert.equal(current.nextSceneId,
      redirectedTransitions[originalScene.id] ?? originalScene.nextSceneId,
      `unexpected canonical transition: ${originalScene.id}`);
  }
  assert.equal(revised.size, baseline.scenes.length + 171 + allAddedIds.length, 'expected only documented original authored choices, delayed echoes and pacing fragments');
  for (const file of ['src/presentation.js', 'visuals/presentation.json', 'visuals/source-map.json', 'narrative-assets.json']) {
    assert.equal(ownership.files[file], undefined, `visual migration must not alter a managed component: ${file}`);
  }
  for (const scene of ['s02.js', 's03.js', 's17.js', 's48.js']) {
    assert.equal(textSha(join(studio, `src/scenes/${scene}`)), textSha(join(original, `src/scenes/${scene}`)));
  }
});

test('fresh Studio game contains all approved visuals, with canonical proof', () => {
  const manifest = JSON.parse(readFileSync(join(studio, 'narrative-assets.json')));
  const authored = JSON.parse(readFileSync(join(studio, 'visuals/presentation.json')));
  assert.equal(manifest.storySha256, textSha(join(studio, 'src/story.js')));
  const admitted = readdirSync(join(studio, 'assets'))
    .filter(name => /^vis-.*\.png$/i.test(name) && !/-portrait(?:-v2)?\.png$/i.test(name))
    .sort();
  assert.equal(admitted.length, 60);
  assert.ok(existsSync(join(studio, 'assets/branding/kiss-at-the-edge-icon.png')));
  assert.ok(admitted.includes('vis-s02-roadside-cafe.png'));
  assert.ok(admitted.includes('vis-s03-guesthouse-morning.png'));
  assert.ok(admitted.includes('vis-s03-damir.png'));
  assert.equal(Object.keys(manifest.assets).length, 83);
  assert.ok(existsSync(join(studio, 'assets/vis-s01-airport-arrivals.webp')));
  assert.ok(existsSync(join(studio, 'assets/vis-s01-road-trip-van-interior.webp')));
  assert.deepEqual(Object.keys(authored.media).sort(), Object.keys(manifest.assets).sort());
  for (const demo of ['lighthouse.svg', 'shoreline.svg']) {
    assert.equal(existsSync(join(studio, 'assets', demo)), false, `unreferenced starter artwork must be excluded: ${demo}`);
  }
});
