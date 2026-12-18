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
  "s41": 5,
  "s42": 2,
  "s43": 2,
  "s44": 3,
  "s45": 2,
  "s46": 2,
  "s47": 2,
  "s48": 2
};
const paths={eric:['s32','s37','s44'],nick:['s33','s38','s45'],damir:['s34','s39','s46']};

test('all eight finale interactions match the pinned source and have no effects',()=>{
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





test('native finale placement preserves all seven endings, pauses, early and late closure',()=>{
  const checkpoints={};
  for(const code of ['a','b']){
    const initial=driver();walk(initial,(_,b)=>b.id==='s26-route-choice',{'s02-c90-choice':code});
    checkpoints[code]=JSON.parse(JSON.stringify(initial.state));
  }
  const outcomes=new Set(),endings=new Set(),echoOutcomes=new Set();
  for(const route of ['eric','nick','damir','alice']){
    const echoCode=['eric','nick'].includes(route)?'a':'b';
    const p=paths[route],prefix=driver(checkpoints[echoCode]);
    walk(prefix,r=>r.state.sceneId===(p?.[0]??'s35')+'-intro',{'s26-route-choice':route});
    const shared=JSON.parse(JSON.stringify(prefix.state));
    for(const [status,late,last,code] of p
      ? [['a',false,'a','a'],['b',false,'a','b'],['a',false,'b','a'],['b',false,'c','b'],['c',false,'a','a'],['a',true,'a','b']]
      : [['a',false,'a','a'],['a',false,'a','b']]){
      const pre=driver(shared),ov={};
      if(p){ov[p[0]+'-c1-choice']=status;ov[p[1]+'-c1-choice']=late?'b':'a';}
      walk(pre,r=>r.state.sceneId==='s41-intro',ov);
      let run=driver(JSON.parse(JSON.stringify(pre.state)));
      const romantic=Boolean(p&&status!=='c'&&!late);
      const finale=romantic&&last==='a'?p[2]:'s47';
      const expected=['s41',romantic?'s42':'s43','s48',finale];
      if(romantic)ov['s42-c1-choice']=last;
      ov[finale+'-c1-choice']=code;
      for(const id of expected)ov[id+'-c90-choice']=code;
      const counts={},seen=[],heard=[];
      const observe=(r,b)=>{
        const id=b.id.split('-')[0];
        if(canonical.has(b.id))counts[id]=(counts[id]??0)+1;
        if(/^s41-c90-echo-[ab]-01$/.test(b.id)){
          assert.equal(counts.s41,1,b.id);
          assert.equal(b.id,'s41-c90-echo-'+echoCode+'-01');
          heard.push(b.id);echoOutcomes.add(echoCode);
        }
        if(b.id===id+'-c90-prompt'&&Object.hasOwn(positions,id)){
          assert.equal(counts[id],positions[id],b.id);seen.push(id);assert.equal(r.state.routeLock,route);
        }
      };
      walk(run,(_,b)=>b.id==='s41-c90-choice',ov,observe);
      const before=JSON.parse(JSON.stringify(run.state));
      run.send('narrative:choose:s41-c90-choice:'+(code==='a'?'b':'a'));
      run.send('narrative:back');assert.deepEqual(JSON.parse(JSON.stringify(run.state)),before);
      run.send('narrative:choose:s41-c90-choice:'+code);
      run=driver(JSON.parse(JSON.stringify(run.state)));
      walk(run,(_,b)=>b.type==='ending',ov,observe);
      assert.deepEqual(seen,expected);assert.deepEqual(heard,['s41-c90-echo-'+echoCode+'-01']);assert.equal(run.state.routeLock,route);
      const endingId=finale==='s47'?'alice':route+'-'+code;
      assert.equal(beat(run).endingId,endingId);
      endings.add(endingId);
      for(const id of expected){
        const actions=run.state.actionLog.filter(a=>a.beatId===id+'-c90-choice');
        assert.equal(actions.length,1,id);assert.equal(actions[0].optionId,code,id);outcomes.add(id+':'+code);
      }
      if(romantic)assert.equal(run.state.flags['s42-decision-'+({a:'continue',b:'pause',c:'close'}[last])],true);
      else assert.equal(run.state.flags['s42-decision-continue'],undefined);
    }
  }
  assert.equal(outcomes.size,16);assert.equal(echoOutcomes.size,2);
  assert.deepEqual([...endings].sort(),['alice','damir-a','damir-b','eric-a','eric-b','nick-a','nick-b']);
});
