import test from 'node:test';
import assert from 'node:assert/strict';
import { graphData, catalogData } from '../game-studio/src/story.js';
import { graphData as canonical } from '../game/src/story.js';
import { defineNarrativeGraph, defineNarrativeCatalog, createNarrativeState,
  createNarrativeRuntimeUpdate } from '../game-studio/assets/ludory-narrative.js';

const catalog = defineNarrativeCatalog(catalogData);
function fixture(data) {
  const hasEcho=data.scenes.some(s=>s.id==='s08-s07-c90-echo-route');
  const next=data.scenes.find(s=>s.id==='s07-eric-favorite').nextSceneId;
  const scenes=data.scenes.filter(s=>s.id.startsWith('s08-'));
  const all=data.scenes.flatMap(s=>s.beats);
  const weather=all.find(b=>b.id==='s05-weather-choice');
  const echo=all.find(b=>b.id==='s07-c90-choice');
  const graph=defineNarrativeGraph({...data,startSceneId:'weather',scenes:[
    {id:'weather',beats:[{...weather,choices:weather.choices.map(o=>({...o,targetSceneId:hasEcho?'seed':next}))}]},
    ...(hasEcho?[{id:'seed',beats:[{...echo,choices:[
      ...echo.choices.map(o=>({...o,targetSceneId:next})),
      {id:'legacy',label:{ru:'Legacy',en:'Legacy'},targetSceneId:next},
    ]}]}]:[]),
    ...scenes,{id:'s66-intro',beats:[{id:'fixture-end',type:'ending',endingId:'s08-tested',text:{ru:'End',en:'End'}}]},
  ]});
  return {hasEcho,graph,byId:new Map(scenes.map(s=>[s.id,s])),update:createNarrativeRuntimeUpdate({graph,catalog})};
}

function replay(f, weather, care, echo, answers) {
  let state = { narrative: createNarrativeState(f.graph) };
  function send(action) {
    const before = state;
    f.update({deltaMs:16, inputs:[{schemaVersion:1,type:'pointer',action,phase:'up',
      timestamp:10,source:'renderer'}],state,setState(next){state=next;}});
    return state !== before;
  }
  assert.ok(send('narrative:choose:s05-weather-choice:' + weather));
  if(f.hasEcho) assert.ok(send('narrative:choose:s07-c90-choice:'+echo));
  const trace=[], prompts=[], echoes=[];
  for(let i=0; state.narrative.sceneId !== 's66-intro'; i++) {
    assert.ok(i<180,'route must converge');
    const b=f.byId.get(state.narrative.sceneId).beats[state.narrative.beatIndex];
    if (b.type==='dialogue') {
      if (/^s08-c9[01]-prompt$/.test(b.id)) {
        const pos=b.id==='s08-c90-prompt'?31:63;
        assert.equal(trace.length,pos,weather+': '+b.id);
        prompts.push(b.id);
      }
      if (b.id.startsWith('s08-s07-c90-echo-')) echoes.push([b.id,trace.length]);
      else if (!/^s08-c9[01]-/.test(b.id)) trace.push([b.id,b.text.ru]);
      assert.ok(send('narrative:next:'+b.id),b.id);
    } else {
      const explicit={'s08-damir-care-choice':care,
        's08-c90-choice':answers?.[0],'s08-c91-choice':answers?.[1]}[b.id];
      const candidates=explicit?[explicit]:b.choices.map(o=>o.id);
      if (/^s08-c9[01]-choice$/.test(b.id)) {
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

test('S08 echo follows the first paragraph, and choices follow 31/63 authored paragraphs', () => {
  const original=fixture(canonical), current=fixture(graphData);
  for(const [weather,care] of [['damir','warm'],['damir','neutral'],['damir','personal'],
    ['nick','warm'],['nick','personal'],['erik','neutral']]) {
    const expected=replay(original,weather,care);
    for(const echo of ['a','b','legacy']) for(const a of ['a','b']) for(const b of ['a','b']) {
      const actual=replay(current,weather,care,echo,[a,b]);
      assert.deepEqual(actual.prompts,['s08-c90-prompt','s08-c91-prompt']);
      assert.deepEqual(actual.echoes,echo==='legacy'?[]:[['s08-s07-c90-echo-'+echo+'-01',1]]);
      assert.deepEqual(actual.trace,expected.trace);
      assert.deepEqual({...actual.flags},{...expected.flags,...(echo==='legacy'?{}:{['s07-extra-c90-'+echo]:true})});
      assert.equal(actual.routeLock,expected.routeLock);
    }
  }
});
