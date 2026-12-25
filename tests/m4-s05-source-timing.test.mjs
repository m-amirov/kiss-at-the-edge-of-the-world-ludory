import test from 'node:test';
import assert from 'node:assert/strict';
import { graphData, catalogData } from '../game-studio/src/story.js';
import { defineNarrativeGraph, defineNarrativeCatalog, createNarrativeState,
  createNarrativeRuntimeUpdate } from '../game-studio/assets/ludory-narrative.js';

test('S05 exposes source paragraphs 31/63 for every weather route and keeps its continuation', () => {
  // Start at the real S05 entry, reusing native nodes and the real S06 exit.
  const source = graphData.scenes.filter(s => s.id.startsWith('s05-'));
  const graph = defineNarrativeGraph({ ...graphData, startSceneId: 's05-intro',
    scenes: [...source, {id:'s06-intro', beats:[{id:'s06-fixture-end', type:'ending',
      endingId:'s05-tested', text:{ru:'End',en:'End'}}]}] });
  const catalog = defineNarrativeCatalog(catalogData);
  const update = createNarrativeRuntimeUpdate({graph,catalog});
  const byId = new Map(source.map(s => [s.id,s]));
  for (const weather of ['nick','erik','damir']) for (const a of ['a','b'])
    for (const b of ['a','b']) {
      let state = { narrative: createNarrativeState(graph) };
      let count = 0;
      const seen = [];
      while (state.narrative.sceneId !== 's06-intro') {
        assert.ok(seen.length < 105, 'S05 did not converge');
        const beat = byId.get(state.narrative.sceneId).beats[state.narrative.beatIndex];
        seen.push(beat.id);
        let action;
        if (beat.type === 'choice') {
          const expected = {'s05-c90-choice':[31,a],'s05-weather-choice':[31,weather],
            's05-c91-choice':[63,b]}[beat.id];
          assert.equal(count, expected[0], beat.id + ': source paragraph ' + expected[0]);
          if (beat.id === 's05-weather-choice') assert.ok(seen.includes('s05-c90-choice'));
          state = JSON.parse(JSON.stringify(state));
          action = 'narrative:choose:' + beat.id + ':' + expected[1];
        } else {
          if (!/^s05-c9[01]-/.test(beat.id)) count++;
          action = 'narrative:next:' + beat.id;
        }
        const before = state;
        update({deltaMs:16,inputs:[{schemaVersion:1,type:'pointer',action,phase:'up',
          timestamp:10,source:'renderer'}],state,setState(next){state=next;}});
        assert.notEqual(state, before, action);
      }
      assert.equal(count, 95);
      assert.equal(seen.length, new Set(seen).size, 'canonical and choice beats are played once');
      for (const code of ['nick','erik','damir']) {
        assert.equal(Boolean(state.narrative.flags['weather-choice-' + code]),code === weather);
      }
    }
});
