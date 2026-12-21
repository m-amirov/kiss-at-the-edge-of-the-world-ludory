import test from 'node:test';
import assert from 'node:assert/strict';
import { graphData, catalogData } from '../game-studio/src/story.js';
import { graphData as canonical } from '../game/src/story.js';
import { defineNarrativeGraph, defineNarrativeCatalog, createNarrativeState,
  createNarrativeRuntimeUpdate } from '../game-studio/assets/ludory-narrative.js';

const catalog = defineNarrativeCatalog(catalogData);
function fixture(data) {
  const scenes = data.scenes.filter(s => s.id.startsWith('s06-'));
  const all = data.scenes.flatMap(s => s.beats);
  const entry = (id, beat, targetSceneId) => ({ id, beats: [{
    ...all.find(b => b.id === beat), choices: all.find(b => b.id === beat).choices
      .map(o => ({...o, targetSceneId})),
  }] });
  const graph = defineNarrativeGraph({ ...data, startSceneId: 'seat', scenes: [
    entry('seat','s01-seat-choice','weather'), entry('weather','s05-weather-choice','s06-intro'),
    ...scenes, { id:'s07-intro', beats:[{ id:'fixture-end', type:'ending',
      endingId:'s06-tested', text:{ru:'End',en:'End'} }] },
  ] });
  return { graph, byId:new Map(scenes.map(s=>[s.id,s])), update:createNarrativeRuntimeUpdate({graph,catalog}) };
}

function replay(f, seat, weather, personal, answers) {
  let state = { narrative: createNarrativeState(f.graph) };
  function send(action) {
    const before = state;
    f.update({deltaMs:16, inputs:[{schemaVersion:1,type:'pointer',action,phase:'up',
      timestamp:10,source:'renderer'}],state,setState(next){state=next;}});
    return state !== before;
  }
  assert.ok(send('narrative:choose:s01-seat-choice:' + seat));
  assert.ok(send('narrative:choose:s05-weather-choice:' + weather));
  const trace=[], prompts=[];
  for(let i=0; state.narrative.sceneId !== 's07-intro'; i++) {
    assert.ok(i<180,'route must converge');
    const b=f.byId.get(state.narrative.sceneId).beats[state.narrative.beatIndex];
    if (b.type==='dialogue') {
      if (/^s06-c9[01]-prompt$/.test(b.id)) {
        const pos=b.id==='s06-c90-prompt'?32:64;
        assert.equal(trace.length,pos,weather+': '+b.id);
        prompts.push(b.id);
      }
      if (!/^s06-c9[01]-/.test(b.id)) trace.push([b.id,b.text.ru]);
      assert.ok(send('narrative:next:'+b.id),b.id);
    } else {
      const explicit={'s06-eric-choice':personal,
        's06-c90-choice':answers?.[0],'s06-c91-choice':answers?.[1]}[b.id];
      const candidates=explicit?[explicit]:b.choices.map(o=>o.id);
      if (/^s06-c9[01]-choice$/.test(b.id)) {
        const before=JSON.stringify(state.narrative);
        assert.ok(send('narrative:choose:'+b.id+':'+explicit));
        assert.ok(send('narrative:back'));
        assert.equal(JSON.stringify(state.narrative),before,b.id+': Back returned wrong state');
        state=JSON.parse(JSON.stringify(state));
      }
      assert.ok(candidates.some(o=>send('narrative:choose:'+b.id+':'+o)), b.id);
    }
  }
  return { flags:state.narrative.flags, routeLock:state.narrative.routeLock, trace, prompts };
}

test('S06 times both extra choices for every original weather, seat and map decision', () => {
  const original=fixture(canonical), current=fixture(graphData);
  for (const seat of ['front-eric','back-nick','back-damir'])
    for (const weather of ['nick','erik','damir'])
      for (const personal of ['favorite-place','music']) {
        const {prompts:unused,...expected}=replay(original,seat,weather,personal);
        for (const a of ['a','b']) for (const b of ['a','b']) {
          const {prompts,...observed}=replay(current,seat,weather,personal,[a,b]);
          assert.deepEqual(prompts,['s06-c90-prompt','s06-c91-prompt']);
          assert.deepEqual(observed,expected);
        }
      }
});
