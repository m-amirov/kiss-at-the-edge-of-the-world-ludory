import test from 'node:test';
import assert from 'node:assert/strict';
import { graphData, catalogData } from '../game-studio/src/story.js';
import { graphData as canonical } from '../game/src/story.js';
import { defineNarrativeGraph, defineNarrativeCatalog, createNarrativeState,
  createNarrativeRuntimeUpdate } from '../game-studio/assets/ludory-narrative.js';

const catalog = defineNarrativeCatalog(catalogData);
const plans=[
  {id:'s18',next:'s22',targets:[19,39],main:'s18-contact-choice',follow:'s18-followup-choice',
    routes:['kiss','stay-without-kiss','leave'].flatMap(x=>['postcards','song'].map(y=>[x,y]))},
  {id:'s20',next:'s22',targets:[14,29],main:'s20-dinner-choice',follow:'s20-followup-choice',
    routes:['new-kiss','tea-without-touch','leave'].flatMap(x=>['shopping','waterfront'].map(y=>[x,y]))},
];
function fixture(data, plan) {
  const {id,next}=plan;
  const scenes=data.scenes.filter(s=>s.id.startsWith(id+'-'));
  const graph=defineNarrativeGraph({...data,startSceneId:id+'-intro',scenes:[
    ...scenes,{id:next+'-intro',beats:[{id:'fixture-end',type:'ending',
      endingId:id+'-tested',text:{ru:'End',en:'End'}}]},
  ]});
  return {graph,byId:new Map(scenes.map(s=>[s.id,s])),update:createNarrativeRuntimeUpdate({graph,catalog})};
}

function replay(f, plan, route, answers) {
  let state = { narrative: createNarrativeState(f.graph) };
  function send(action) {
    const before = state;
    f.update({deltaMs:16, inputs:[{schemaVersion:1,type:'pointer',action,phase:'up',
      timestamp:10,source:'renderer'}],state,setState(next){state=next;}});
    return state !== before;
  }
  const isExtra=b=>b.id.startsWith(plan.id+'-c90-')||b.id.startsWith(plan.id+'-c91-');
  const trace=[], prompts=[];
  for(let i=0; state.narrative.sceneId !== plan.next+'-intro'; i++) {
    assert.ok(i<180,'route must converge');
    const b=f.byId.get(state.narrative.sceneId).beats[state.narrative.beatIndex];
    if (b.type==='dialogue') {
      if (isExtra(b) && b.id.endsWith('-prompt')) {
        const pos=plan.targets[b.id.includes('-c90-')?0:1];
        assert.equal(trace.length,pos,b.id);
        prompts.push(b.id);
      }
      if (!isExtra(b)) trace.push([b.id,b.text.ru]);
      assert.ok(send('narrative:next:'+b.id),b.id);
    } else {
      const explicit=isExtra(b)?answers?.[b.id.includes('-c90-')?0:1]:
        b.id===plan.main?route[0]:b.id===plan.follow?route[1]:undefined;
      const candidates=explicit?[explicit]:b.choices.map(o=>o.id);
      if (isExtra(b)) {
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

for(const plan of plans) test(plan.id+' restores both choices before every evening and follow-up branch',()=>{
  const original=fixture(canonical,plan), current=fixture(graphData,plan);
  for(const route of plan.routes) {
    const {prompts:unused,...expected}=replay(original,plan,route);
    for(const a of ['a','b']) for(const b of ['a','b']) {
      const {prompts,...observed}=replay(current,plan,route,[a,b]);
      assert.deepEqual(prompts,['-c90-prompt','-c91-prompt'].map(x=>plan.id+x));
      assert.deepEqual(observed,expected);
    }
  }
});
