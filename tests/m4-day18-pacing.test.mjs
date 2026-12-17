import test from 'node:test';
import assert from 'node:assert/strict';
import { graphData, catalogData } from '../game-studio/src/story.js';
import { graphData as canonicalGraph } from '../game/src/story.js';
import { interactionBeats } from '../game-studio/src/original-interactive-beats.js';
import { defineNarrativeGraph, defineNarrativeCatalog, createNarrativeState,
  createNarrativeRuntimeUpdate } from '../game-studio/assets/ludory-narrative.js';

const graph=defineNarrativeGraph(graphData), catalog=defineNarrativeCatalog(catalogData);
const nodes=new Map(graphData.scenes.map(s=>[s.id,s]));
const canonical=new Set(canonicalGraph.scenes.flatMap(s=>s.beats.filter(b=>b.type==='dialogue').map(b=>b.id)));
const positions={
  "s36": 3,
  "s37": 4,
  "s51": 3,
  "s38": 4,
  "s54": 4,
  "s39": 4,
  "s57": 3,
  "s40": 3,
  "s64": 3,
  "s60": 2
};
const paths={eric:['s32','s37','s51'],nick:['s33','s38','s54'],damir:['s34','s39','s57']};

test('ten day-18 choices preserve the source text and add no effects',()=>{
  for(const id of Object.keys(positions)){
    const source=interactionBeats[id.toUpperCase()][0],node=nodes.get(id+'-c90');
    assert.equal(node.beats[0].text.ru,source.question);
    assert.deepEqual(node.beats[1].choices.map(o=>o.label.ru),source.options.map(o=>o.label));
    for(const o of source.options){
      const choice=node.beats[1].choices.find(c=>c.id===o.code.toLowerCase());
      assert.equal(choice.effects,undefined);assert.equal(choice.when,undefined);
      assert.equal(nodes.get(choice.targetSceneId).beats.map(b=>b.text.ru).join('\n\n'),o.text);
    }
  }
});

function driver(snapshot) {
  const update = createNarrativeRuntimeUpdate({ graph, catalog });
  let state = { narrative: snapshot ? JSON.parse(JSON.stringify(snapshot)) : createNarrativeState(graph) };
  return {
    get state() { return state.narrative; },
    send(action) {
      update({ deltaMs: 16, state,
        inputs: [{ schemaVersion: 1, type: 'pointer', action, phase: 'up', timestamp: 123, source: 'renderer' }],
        setState(next) { state = next; },
      });
    },
  };
}
const beat = run => nodes.get(run.state.sceneId).beats[run.state.beatIndex];
const signature = run => [run.state.sceneId, run.state.beatIndex, run.state.actionLog.length].join(':');
function walk(run, stop, overrides = {}, onStep = () => {}) {
  for (let i = 0; i < 6500; i++) {
    const b = beat(run);
    if (stop(run, b)) return;
    onStep(run, b);
    const before = signature(run);
    if (b.type === 'dialogue') run.send('narrative:next:' + b.id);
    else if (b.type === 'choice') {
      const explicit = overrides[b.id];
      const candidates = explicit ? b.choices.filter(o => o.id === explicit) : b.choices;
      for (const option of candidates) {
        run.send('narrative:choose:' + b.id + ':' + option.id);
        if (signature(run) !== before) break;
      }
    } else assert.fail('Unexpected ending: ' + b.id);
    assert.notEqual(signature(run), before, 'Stalled: ' + b.id);
  }
  assert.fail('Exceeded narrative action bound');
}




test('native day-18 pacing preserves active, paused, early-close and late-close paths',()=>{
  const initial=driver();walk(initial,(_,b)=>b.id==='s26-route-choice');
  const checkpoint=JSON.parse(JSON.stringify(initial.state)),outcomes=new Set();
  for(const route of ['eric','nick','damir','alice']){
    const p=paths[route],prefix=driver(checkpoint);
    walk(prefix,r=>r.state.sceneId===(p?.[0]??'s35')+'-intro',{'s26-route-choice':route});
    const shared=JSON.parse(JSON.stringify(prefix.state));
    for(const [status,code,late] of p
      ? [['a','a',false],['a','b',true],['b','b',false],['b','a',true],['c','a',false],['c','b',false]]
      : [['a','a',false],['a','b',false]]){
      const pre=driver(shared),ov={};
      if(p){ov[p[0]+'-c1-choice']=status;ov[p[1]+'-c1-choice']=late?'b':'a';}
      walk(pre,r=>r.state.sceneId==='s36-intro',ov);
      let run=driver(JSON.parse(JSON.stringify(pre.state)));
      const expected=['s36',...(p&&status!=='c'?[p[1],...(late?['s40','s64']:[p[2]])]:['s40','s64']),'s60'];
      for(const id of expected)ov[id+'-c90-choice']=code;
      const counts={},seen=[],heard=[];
      const observe=(r,b)=>{
        const id=b.id.split('-')[0];
        if(canonical.has(b.id))counts[id]=(counts[id]??0)+1;
        if(b.id===id+'-c90-prompt'&&Object.hasOwn(positions,id)){
          assert.equal(counts[id],positions[id],b.id);seen.push(id);assert.equal(r.state.routeLock,route);
        }
        if(/^s\d+-s\d+-c90-echo-[ab]-01$/.test(b.id)){assert.equal(counts[id],1,b.id);heard.push(b.id);}
      };
      walk(run,(_,b)=>b.id==='s36-c90-choice',ov,observe);
      const before=JSON.parse(JSON.stringify(run.state));
      run.send('narrative:choose:s36-c90-choice:'+(code==='a'?'b':'a'));
      run.send('narrative:back');assert.deepEqual(JSON.parse(JSON.stringify(run.state)),before);
      run.send('narrative:choose:s36-c90-choice:'+code);
      run=driver(JSON.parse(JSON.stringify(run.state)));
      walk(run,r=>r.state.sceneId==='s41-c90-echo-route',ov,observe);
      assert.deepEqual(seen,expected);assert.equal(run.state.routeLock,route);
      assert.equal(heard.length,1);
      assert.match(heard[0],new RegExp('^'+(p&&status!=='c'?p[1]+'-'+p[0]:'s40-s35')+'-c90-echo-'));
      for(const id of expected){
        const actions=run.state.actionLog.filter(a=>a.beatId===id+'-c90-choice');
        assert.equal(actions.length,1,id);assert.equal(actions[0].optionId,code,id);outcomes.add(id+':'+code);
      }
      if(p)assert.equal(run.state.flags[p[0]+'-status-'+({a:'active',b:'paused',c:'closed'}[status])],true);
      if(late)assert.equal(run.state.flags[p[1]+'-status-closed'],true);
    }
  }
  assert.equal(outcomes.size,20);
});
