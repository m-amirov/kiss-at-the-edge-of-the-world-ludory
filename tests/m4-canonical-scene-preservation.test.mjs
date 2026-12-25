import test from 'node:test';
import assert from 'node:assert/strict';
import { assertCanonicalSplit } from './helpers/canonical-scene-preservation.mjs';

test('canonical split guard accepts only the documented ordered fragments', () => {
  const b1 = { id: 's24-synthetic-01', type: 'dialogue', text: { ru: 'Первый', en: 'First' } };
  const b2 = { id: 's24-synthetic-02', type: 'dialogue', text: { ru: 'Второй', en: 'Second' } };
  const b3 = { id: 's24-synthetic-choice', type: 'choice', choices: [
    { id: 'a', label: { ru: 'Да', en: 'Yes' }, targetSceneId: 'target',
      when: { flag: 'original-guard' }, effects: [{ op: 'flag_set', id: 'original-effect', value: true }] },
  ] };
  // Match the historical migration contract: the canonical graph had Russian
  // placeholders in en; the live fragments now contain real English. Build the
  // fixture independently, without using the projection under test.
  const legacy1 = structuredClone(b1), legacy2 = structuredClone(b2), legacy3 = structuredClone(b3);
  legacy1.text.en = legacy1.text.ru;
  legacy2.text.en = legacy2.text.ru;
  legacy3.choices[0].label.en = legacy3.choices[0].label.ru;
  const original = { id: 's24-synthetic', beats: [legacy1,legacy2,legacy3] };
  const contract = [['s24-synthetic', 1, 'insert'], ['s24-synthetic-tail', 2, null]];
  const fresh = () => new Map([
    ['s24-synthetic', { id: 's24-synthetic', beats: [structuredClone(b1)], nextSceneId: 'insert' }],
    ['s24-synthetic-tail', { id: 's24-synthetic-tail', beats: [structuredClone(b2),structuredClone(b3)] }],
  ]);
  assert.doesNotThrow(() => assertCanonicalSplit(original, fresh(), contract));
  const mutations = [
    graph => graph.delete('s24-synthetic-tail'),
    graph => graph.get('s24-synthetic-tail').beats.pop(),
    graph => graph.get('s24-synthetic-tail').beats.reverse(),
    graph => graph.get('s24-synthetic-tail').beats[0].text.ru = 'Подмена',
    graph => delete graph.get('s24-synthetic-tail').beats[0].text.en,
    graph => graph.get('s24-synthetic-tail').beats[0].text.en = null,
    graph => graph.get('s24-synthetic-tail').beats[1].choices[0].label.ru = 'changed',
    graph => delete graph.get('s24-synthetic-tail').beats[1].choices[0].label.en,
    graph => graph.get('s24-synthetic-tail').beats[1].choices[0].effects[0].value = false,
    graph => graph.get('s24-synthetic-tail').beats[1].choices[0].when.flag = 'other-guard',
    graph => graph.get('s24-synthetic-tail').beats[1].choices[0].targetSceneId = 'other-target',
    graph => graph.get('s24-synthetic').nextSceneId = 'skip-insert',
    graph => graph.get('s24-synthetic-tail').beats.unshift(structuredClone(b1)),
  ];
  for (const mutate of mutations) {
    const graph = fresh();
    mutate(graph);
    assert.throws(() => assertCanonicalSplit(original, graph, contract), /canonical fragment|approved canonical fragment|fragment transition/);
  }
  assert.throws(() => assertCanonicalSplit(original, fresh(), [contract[0]]), /omitted original beats/);
});
