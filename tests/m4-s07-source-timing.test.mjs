import test from 'node:test';
import assert from 'node:assert/strict';
import { graphData, catalogData } from '../game-studio/src/story.js';
import { graphData as canonical } from '../game/src/story.js';
import { defineNarrativeGraph, defineNarrativeCatalog, createNarrativeState,
  createNarrativeRuntimeUpdate } from '../game-studio/assets/ludory-narrative.js';

const catalog = defineNarrativeCatalog(catalogData);
function fixture(data) {
  const current=data.scenes.some(s=>s.id==='s08-weather');
  const stop=current?'s08-weather':'s08-intro';
  const scenes = data.scenes.filter(s=>s.id.startsWith('s07-') || s.id.startsWith('s08-s07-c90-') ||
    (current && s.id==='s08-intro'));
  const all = data.scenes.flatMap(s=>s.beats);
  const entry = (id, beat, targetSceneId) => {
    const source = all.find(b=>b.id===beat);
    return {id,beats:[{...source,choices:source.choices.map(o=>({...o,targetSceneId}))}]};
  };
  const graph = defineNarrativeGraph({...data,startSceneId:'seat',scenes:[
    entry('seat','s01-seat-choice','weather'), entry('weather','s05-weather-choice','consent'),
    entry('consent','s04-camera-consent-choice','map'), entry('map','s06-eric-choice','s07-intro'),
    ...scenes, {id:stop, beats:[{id:'fixture-end',type:'ending',
      endingId:'s07-tested',text:{ru:'End',en:'End'}}]},
  ]});
  return { graph, stop, byId:new Map(scenes.map(s=>[s.id,s])), update:createNarrativeRuntimeUpdate({graph,catalog}) };
}

function replay(f, seat, weather, consent, map, archive, answers) {
  let state = { narrative: createNarrativeState(f.graph) };
  function send(action) {
    const before = state;
    f.update({deltaMs:16, inputs:[{schemaVersion:1,type:'pointer',action,phase:'up',
      timestamp:10,source:'renderer'}],state,setState(next){state=next;}});
    return state !== before;
  }
  assert.ok(send('narrative:choose:s01-seat-choice:' + seat));
  assert.ok(send('narrative:choose:s05-weather-choice:' + weather));
  assert.ok(send('narrative:choose:s04-camera-consent-choice:' + consent));
  assert.ok(send('narrative:choose:s06-eric-choice:' + map));
  const trace=[], prompts=[], echoes=[];
  for(let i=0; state.narrative.sceneId !== f.stop; i++) {
    assert.ok(i<220,'route must converge');
    const b=f.byId.get(state.narrative.sceneId).beats[state.narrative.beatIndex];
    if (b.type==='dialogue') {
      if (/^s07-c9[01]-prompt$/.test(b.id)) {
        const pos=b.id==='s07-c90-prompt'?38:76;
        assert.equal(trace.length,pos,weather+': '+b.id);
        prompts.push(b.id);
      }
      if (b.id.startsWith('s08-s07-c90-echo-')) echoes.push(b.id);
      else if (b.id.startsWith('s07-') && !/^s07-c9[01]-/.test(b.id)) trace.push([b.id,b.text.ru]);
      assert.ok(send('narrative:next:'+b.id),b.id);
    } else {
      const explicit={'s07-archive-choice':archive,
        's07-c90-choice':answers?.[0],'s07-c91-choice':answers?.[1]}[b.id];
      const candidates=explicit?[explicit]:b.choices.map(o=>o.id);
      if (/^s07-c9[01]-choice$/.test(b.id)) {
        const before=JSON.stringify(state.narrative);
        assert.ok(send('narrative:choose:'+b.id+':'+explicit));
        assert.ok(send('narrative:back'));
        assert.equal(JSON.stringify(state.narrative),before,b.id+': Back returned wrong state');
        state=JSON.parse(JSON.stringify(state));
      }
      assert.ok(candidates.some(o=>send('narrative:choose:'+b.id+':'+o)), b.id);
    }
  }
  return { flags:state.narrative.flags, routeLock:state.narrative.routeLock, trace, prompts, echoes };
}

test('S07 choices appear after 38/76 paragraphs on all four prefix lengths', () => {
  const original=fixture(canonical), current=fixture(graphData);
  const routes=[
    ['front-eric','erik','accepted','favorite-place','nick'],
    ['back-nick','damir','declined','music','private'],
    ['back-damir','nick','negotiated','favorite-place','group'],
    ['back-nick','nick','declined','music','nick'],
    ['back-damir','damir','negotiated','music','group'],
    ['back-nick','erik','accepted','favorite-place','private'],
    ['front-eric','nick','declined','music','group'],
    ['back-nick','nick','accepted','favorite-place','private'],
  ];
  for (const route of routes) {
    const { trace, flags, routeLock }=replay(original,...route);
    for(const a of ['a','b']) for(const b of ['a','b']) {
      const actual=replay(current,...route,[a,b]);
      assert.deepEqual(actual.prompts,['s07-c90-prompt','s07-c91-prompt']);
      assert.deepEqual(actual.echoes,['s08-s07-c90-echo-'+a+'-01']);
      assert.deepEqual(actual.trace,trace);
      assert.deepEqual({...actual.flags},{...flags,['s07-extra-c90-'+a]:true});
      assert.equal(actual.routeLock,routeLock);
    }
  }
});
