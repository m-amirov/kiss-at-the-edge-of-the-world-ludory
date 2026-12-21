import test from 'node:test';
import assert from 'node:assert/strict';
import { graphData, catalogData } from '../game-studio/src/story.js';
import { graphData as canonical } from '../game/src/story.js';
import { defineNarrativeGraph, defineNarrativeCatalog, createNarrativeState,
  createNarrativeRuntimeUpdate } from '../game-studio/assets/ludory-narrative.js';

const catalog = defineNarrativeCatalog(catalogData);
const plans=[
  {id:'s22',next:'s23',targets:[15,30],
    routes:['nick','erik','damir'].flatMap(weather=>['roles','anger'].flatMap(repair=>
      ['group','notes'].map(stop=>({seeds:[['s05-weather-choice',weather]],
        picks:{'s22-repair-choice':repair,'s22-stop-choice':stop}}))))},
  {id:'s23',next:'s24',targets:[13,27],
    routes:['eric','nick','damir','self'].flatMap(evening=>
      (evening==='eric'?['kiss','stay-without-kiss','leave']:[null]).flatMap(contact=>
        ['read-page','trial-readers'].map((opening,i)=>({seeds:[
          ['s17-evening-choice',evening],
          ...(contact?[['s18-contact-choice',contact],['s18-followup-choice',i?'song':'postcards']]:[]),
          ['s22-repair-choice',i?'anger':'roles'],['s22-stop-choice',i?'notes':'group'],
        ],picks:{'s23-open-choice':opening}}))))},
];
function fixture(data, plan, route, echo) {
  const {id,next}=plan;
  const seeds=[...route.seeds];
  if(echo) seeds.push(['s17-c90-choice',echo]);
  const scenes=data.scenes.filter(s=>s.id.startsWith(id+'-'));
  const all=data.scenes.flatMap(s=>s.beats);
  const entry=([id],i)=>{
    const source=all.find(b=>b.id===id);
    return {id:'seed-'+i,beats:[{...source,choices:source.choices.map(o=>({
      ...o,targetSceneId:i+1<seeds.length?'seed-'+(i+1):plan.id+'-intro',
    }))}]};
  };
  const graph=defineNarrativeGraph({...data,startSceneId:seeds.length?'seed-0':id+'-intro',scenes:[
    ...seeds.map(entry),...scenes,{id:next+'-intro',beats:[{id:'fixture-end',type:'ending',
      endingId:id+'-tested',text:{ru:'End',en:'End'}}]},
  ]});
  return {graph,seeds,byId:new Map(scenes.map(s=>[s.id,s])),update:createNarrativeRuntimeUpdate({graph,catalog})};
}

function replay(f, plan, route, answers) {
  let state = { narrative: createNarrativeState(f.graph) };
  function send(action) {
    const before = state;
    f.update({deltaMs:16, inputs:[{schemaVersion:1,type:'pointer',action,phase:'up',
      timestamp:10,source:'renderer'}],state,setState(next){state=next;}});
    return state !== before;
  }
  const isExtra=b=>new RegExp('^'+plan.id+'-c9[01]-(prompt|choice|answer-[ab]-[0-9]+)$').test(b.id);
  f.seeds.forEach(([seed,answer])=>assert.ok(send('narrative:choose:'+seed+':'+answer)));
  const trace=[], prompts=[], echoes=[];
  for(let i=0; state.narrative.sceneId !== plan.next+'-intro'; i++) {
    assert.ok(i<180,'route must converge');
    const b=f.byId.get(state.narrative.sceneId).beats[state.narrative.beatIndex];
    if (b.type==='dialogue') {
      if (isExtra(b) && b.id.endsWith('-prompt')) {
        const pos=plan.targets[b.id.includes('-c90-')?0:1];
        assert.equal(trace.length,pos,b.id);
        prompts.push(b.id);
      }
      if(b.id.startsWith('s22-s17-c90-echo-')) echoes.push([b.id,trace.length]);
      else if (!isExtra(b)) trace.push([b.id,b.text.ru]);
      assert.ok(send('narrative:next:'+b.id),b.id);
    } else {
      const explicit=isExtra(b)?answers?.[b.id.includes('-c90-')?0:1]:
        route.picks[b.id];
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
  return { flags:state.narrative.flags, routeLock:state.narrative.routeLock, trace, prompts, echoes };
}

for(const plan of plans) test(plan.id+' restores both choices across authored routes',()=>{
  for(const [index,route] of plan.routes.entries()) {
    const echo=plan.id==='s22'?[undefined,'a','b'][index%3]:undefined;
    const original=fixture(canonical,plan,route), current=fixture(graphData,plan,route,echo);
    const {prompts:unused,echoes:unusedEcho,...expected}=replay(original,plan,route);
    for(const a of ['a','b']) for(const b of ['a','b']) {
      const {prompts,echoes,...observed}=replay(current,plan,route,[a,b]);
      assert.deepEqual(prompts,['-c90-prompt','-c91-prompt'].map(x=>plan.id+x));
      assert.deepEqual(echoes,echo?[['s22-s17-c90-echo-'+echo+'-01',1]]:[]);
      assert.deepEqual({...observed,flags:{...observed.flags}},
        {...expected,flags:{...expected.flags,...(echo?{['s17-extra-c90-'+echo]:true}:{})}});
    }
  }
});
