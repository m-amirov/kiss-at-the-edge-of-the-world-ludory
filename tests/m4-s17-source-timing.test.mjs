import test from 'node:test';
import assert from 'node:assert/strict';
import { graphData, catalogData } from '../game-studio/src/story.js';
import { graphData as canonical } from '../game/src/story.js';
import { defineNarrativeGraph, defineNarrativeCatalog, createNarrativeState,
  createNarrativeRuntimeUpdate } from '../game-studio/assets/ludory-narrative.js';

const catalog = defineNarrativeCatalog(catalogData);
const plans=[{id:'s17',targets:[16,32],seeds:['s15-privacy-choice','s13-work-choice','s16-care-choice'],
  stops:['s18-intro','s19-intro','s20-intro','s21-intro'],
  routes:['a','b','c'].flatMap(privacy=>['editor','shared'].flatMap(work=>
    ['a','b'].flatMap(care=>['a','b','c','d'].map((group,i)=>[privacy,work,care,group,
      ['eric','nick','damir','self'][i]]))))}];
function fixture(data, plan) {
  const {id,stops,seeds}=plan;
  const scenes=data.scenes.filter(s=>s.id.startsWith(id+'-'));
  const all=data.scenes.flatMap(s=>s.beats);
  const entry=(beat,i)=>{
    const source=all.find(b=>b.id===beat);
    return {id:'seed-'+i,beats:[{...source,choices:source.choices.map(o=>({
      ...o,targetSceneId:i+1<seeds.length?'seed-'+(i+1):id+'-intro',
    }))}]};
  };
  const graph=defineNarrativeGraph({...data,startSceneId:'seed-0',scenes:[
    ...seeds.map(entry),...scenes,...stops.map((stop,i)=>({id:stop,
      beats:[{id:'fixture-end-'+i,type:'ending',endingId:'s17-tested-'+i,text:{ru:'End',en:'End'}}]})),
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
  plan.seeds.forEach((seed,i)=>assert.ok(send('narrative:choose:'+seed+':'+route[i])));
  const isExtra=b=>/^s17-c9[01]-(prompt|choice|answer-[ab]-[0-9]+)$/.test(b.id);
  const trace=[], prompts=[];
  for(let i=0; !plan.stops.includes(state.narrative.sceneId); i++) {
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
        {'s17-group-choice':route[3],'s17-evening-choice':route[4]}[b.id];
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
  return { flags:state.narrative.flags, routeLock:state.narrative.routeLock, trace, prompts, end:state.narrative.sceneId };
}

for(const plan of plans) test(plan.id+' restores both choices across privacy, work, care and group paths',()=>{
  const original=fixture(canonical,plan), current=fixture(graphData,plan);
  for(const route of plan.routes) {
    const {prompts:unused,...expected}=replay(original,plan,route);
    for(const a of ['a','b']) for(const b of ['a','b']) {
      const {prompts,...observed}=replay(current,plan,route,[a,b]);
      assert.deepEqual(prompts,['-c90-prompt','-c91-prompt'].map(x=>plan.id+x));
      assert.deepEqual({...observed,flags:{...observed.flags}},
        {...expected,flags:{...expected.flags,['s17-extra-c90-'+a]:true}});
    }
  }
});
