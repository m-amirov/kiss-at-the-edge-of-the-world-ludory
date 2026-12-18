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
  const original = { id: 's24-synthetic', beats: [b1,b2,b3] };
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
