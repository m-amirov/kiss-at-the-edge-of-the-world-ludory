import test from 'node:test';
import assert from 'node:assert/strict';
import { graphData, catalogData } from '../game-studio/src/story.js';
import { graphData as canonicalGraph } from '../game/src/story.js';
import { interactionBeats, interactionEchoes } from '../game-studio/src/original-interactive-beats.js';
import { defineNarrativeGraph, defineNarrativeCatalog, createNarrativeState,
  createNarrativeRuntimeUpdate } from '../game-studio/assets/ludory-narrative.js';

const graph = defineNarrativeGraph(graphData);
const catalog = defineNarrativeCatalog(catalogData);
const nodes = new Map(graphData.scenes.map(s => [s.id,s]));
const canonical = new Set(canonicalGraph.scenes.flatMap(s=>s.beats.filter(b=>b.type==='dialogue').map(b=>b.id)));
const positions = {
  "s32": 7,
  "s50": 3,
  "s33": 5,
  "s53": 3,
  "s34": 6,
  "s56": 3,
  "s35": 2,
  "s63": 2
};
const paths = { eric:['s32','s50','s37'],nick:['s33','s53','s38'],damir:['s34','s56','s39'] };

test('day-15 source interactions and all eight echo texts remain exact',()=>{
  for (const prefix of Object.keys(positions)) {
    const source=interactionBeats[prefix.toUpperCase()][0], node=nodes.get(prefix+'-c90');
    assert.equal(node.beats[0].text.ru,source.question);
    assert.deepEqual(node.beats[1].choices.map(o=>o.label.ru),source.options.map(o=>o.label));
    for (const o of source.options) {
      const code=o.code.toLowerCase(), native=node.beats[1].choices.find(n=>n.id===code);
      assert.equal(native.when,undefined);
      assert.deepEqual(native.effects,['s32','s33','s34','s35'].includes(prefix)
        ? [{op:'flag_set',id:prefix+'-extra-c90-'+code,value:true}] : undefined);
      assert.equal(nodes.get(native.targetSceneId).beats.map(b=>b.text.ru).join('\n\n'),o.text);
    }
  }
  for(const [target,source] of [['s37','s32'],['s38','s33'],['s39','s34'],['s40','s35']])
    for(const [i,code] of ['a','b'].entries())
      assert.equal(nodes.get(target+'-'+source+'-c90-echo-'+code).beats.map(b=>b.text.ru).join('\n\n'),interactionEchoes[target.toUpperCase()][0][i+1]);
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



test('native day-15 timing, route/status preservation, both echoes, early and late close',()=>{
  const initial=driver();walk(initial,(_,b)=>b.id==='s26-route-choice');
  const checkpoint=JSON.parse(JSON.stringify(initial.state));
  const outcomes=new Set(), echoes=new Set();
  for(const route of ['eric','nick','damir','alice']) {
    const prefix=driver(checkpoint), routePath=paths[route];
    walk(prefix,r=>r.state.sceneId===(routePath?.[0]??'s35')+'-intro',{'s26-route-choice':route});
    const shared=JSON.parse(JSON.stringify(prefix.state));
    for(const [status,code,late] of routePath
      ? [['a','a',false],['a','b',true],['b','a',true],['b','b',false],['c','a',false],['c','b',false]]
      : [['a','a',false],['a','b',false]]) {
      let run=driver(shared);
      const expected=routePath?(status==='c'?[routePath[0],'s35','s63']:routePath.slice(0,2)):['s35','s63'];
      const expectedEcho=routePath&&status!=='c'?[routePath[2]+'-'+routePath[0]]:['s40-s35'];
      const overrides=Object.fromEntries(expected.map(id=>[id+'-c90-choice',code]));
      if(routePath){overrides[routePath[0]+'-c1-choice']=status;overrides[routePath[2]+'-c1-choice']=late?'b':'a';}
      const counts={},seen=[],heard=[];
      const observe=(r,b)=>{
        const id=b.id.split('-')[0];
        if(canonical.has(b.id))counts[id]=(counts[id]??0)+1;
        if(b.id===id+'-c90-prompt'&&Object.hasOwn(positions,id)){
          assert.equal(counts[id],positions[id],b.id);seen.push(id);
          assert.equal(r.state.routeLock,route);
        }
        const m=b.id.match(/^(s\d+-s\d+)-c90-echo-([ab])-01$/);
        if(m){assert.equal(counts[id],1,b.id);assert.equal(m[2],code);heard.push(m[1]);echoes.add(m[1]+':'+code);}
      };
      walk(run,(_,b)=>b.id===expected[0]+'-c90-choice',overrides,observe);
      const before=JSON.parse(JSON.stringify(run.state));
      run.send('narrative:choose:'+expected[0]+'-c90-choice:'+(code==='a'?'b':'a'));
      run.send('narrative:back');assert.deepEqual(JSON.parse(JSON.stringify(run.state)),before);
      run.send('narrative:choose:'+expected[0]+'-c90-choice:'+code);
      run=driver(JSON.parse(JSON.stringify(run.state)));
      const exit=routePath&&status!=='c'&&!late?({eric:'s51',nick:'s54',damir:'s57'}[route]):'s64';
      walk(run,r=>r.state.sceneId===exit+'-intro',overrides,observe);
      assert.deepEqual(seen,expected);assert.deepEqual(heard,expectedEcho);
      assert.equal(run.state.routeLock,route);
      for(const id of expected){
        const actions=run.state.actionLog.filter(a=>a.beatId===id+'-c90-choice');
        assert.equal(actions.length,1,id);assert.equal(actions[0].optionId,code,id);outcomes.add(id+':'+code);
      }
      if(routePath)assert.equal(run.state.flags[routePath[0]+'-status-'+({a:'active',b:'paused',c:'closed'}[status])],true);
      if(late)assert.equal(run.state.flags[routePath[2]+'-status-closed'],true);
      if(late){assert.equal(run.state.flags['s35-extra-c90-a'],undefined);assert.equal(run.state.flags['s35-extra-c90-b'],undefined);}
    }
  }
  assert.equal(outcomes.size,16);assert.equal(echoes.size,8);
});
