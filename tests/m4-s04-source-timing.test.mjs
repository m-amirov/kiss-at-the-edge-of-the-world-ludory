import test from 'node:test';
import assert from 'node:assert/strict';
import { graphData, catalogData } from '../game-studio/src/story.js';
import { graphData as canonical } from '../game/src/story.js';
import { defineNarrativeGraph, defineNarrativeCatalog, createNarrativeState,
  createNarrativeRuntimeUpdate } from '../game-studio/assets/ludory-narrative.js';

const catalog = defineNarrativeCatalog(catalogData);
function fixture(data) {
  const scenes = data.scenes.filter(s => s.id.startsWith('s04-'));
  const pharmacy = data.scenes.flatMap(s => s.beats).find(b => b.id === 's03-after-pharmacy-choice');
  const graph = defineNarrativeGraph({ ...data, startSceneId: 's03-entry', scenes: [
    { id: 's03-entry', beats: [{ ...pharmacy, choices: pharmacy.choices
      .map(o => ({...o, targetSceneId: 's04-intro'})) }] },
    ...scenes, { id:'s05-intro', beats:[{ id:'s05-fixture-end', type:'ending',
      endingId:'s04-tested', text:{ru:'End',en:'End'} }] },
  ] });
  return { graph, byId: new Map(scenes.map(s => [s.id,s])), update:createNarrativeRuntimeUpdate({graph,catalog}) };
}

function replay(f, consent, reaction, answers) {
  let state = { narrative: createNarrativeState(f.graph) };
  function send(action) {
    const before = state;
    f.update({deltaMs:16, inputs:[{schemaVersion:1,type:'pointer',action,phase:'up',
      timestamp:10,source:'renderer'}],state,setState(next){state=next;}});
    return state !== before;
  }
  assert.ok(send('narrative:choose:s03-after-pharmacy-choice:' + reaction));
  const trace=[], prompts=[];
  let count=0;
  for(let i=0; state.narrative.sceneId !== 's05-intro'; i++) {
    assert.ok(i<164,'route must converge');
    const b=f.byId.get(state.narrative.sceneId).beats[state.narrative.beatIndex];
    if (b.type==='dialogue') {
      if (/^s04-c9[01]-prompt$/.test(b.id)) {
        const pos=b.id==='s04-c90-prompt'?42:85;
        assert.equal(count,pos,consent+': '+b.id);
        prompts.push(b.id);
      }
      if (!/^s04-c9[01]-/.test(b.id)) {trace.push(b.id);count++;}
      assert.ok(send('narrative:next:'+b.id),b.id);
    } else {
      const explicit={'s04-camera-consent-choice':consent,'s04-s03-dispatch':reaction,
        's04-c90-choice':answers?.[0],'s04-c91-choice':answers?.[1]}[b.id];
      const candidates=explicit?[explicit]:b.choices.map(o=>o.id);
      if (/^s04-c9[01]-choice$/.test(b.id)) {
        const before=JSON.stringify(state.narrative);
        const action='narrative:choose:'+b.id+':'+explicit;
        assert.ok(send(action));
        assert.ok(send('narrative:back'));
        assert.equal(JSON.stringify(state.narrative),before,b.id+': Back returned wrong state');
        state=JSON.parse(JSON.stringify(state));
      }
      assert.ok(candidates.some(o=>send('narrative:choose:'+b.id+':'+o)), b.id);
    }
  }
  return { flags:state.narrative.flags, routeLock:state.narrative.routeLock, trace, prompts };
}

test('S04 inserts the two author choices at paragraphs 42/85 without changing six canonical routes', () => {
  const original=fixture(canonical), current=fixture(graphData);
  for(const consent of ['accepted','declined','negotiated']) for(const reaction of ['message','silence']) {
    const baseline=replay(original,consent,reaction);
    for(const a of ['a','b']) for(const b of ['a','b']) {
      const {prompts,...observed}=replay(current,consent,reaction,[a,b]);
      assert.deepEqual(prompts,['s04-c90-prompt','s04-c91-prompt']);
      const {prompts:unused,...expected}=baseline;
      assert.deepEqual(observed,expected);
    }
  }
});
