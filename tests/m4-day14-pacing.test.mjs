import test from 'node:test';
import assert from 'node:assert/strict';
import { graphData, catalogData } from '../game-studio/src/story.js';
import { graphData as canonicalGraph } from '../game/src/story.js';
import { interactionBeats } from '../game-studio/src/original-interactive-beats.js';
import { defineNarrativeGraph, defineNarrativeCatalog, createNarrativeState,
  createNarrativeRuntimeUpdate } from '../game-studio/assets/ludory-narrative.js';

const graph = defineNarrativeGraph(graphData);
const catalog = defineNarrativeCatalog(catalogData);
const nodes = new Map(graphData.scenes.map(s => [s.id,s]));
const canonical = new Set(canonicalGraph.scenes.flatMap(s => s.beats.filter(b => b.type === 'dialogue').map(b => b.id)));
const positions = {
  "s59": 4,
  "s28": 7,
  "s49": 5,
  "s29": 4,
  "s52": 6,
  "s30": 6,
  "s55": 5,
  "s31": 5,
  "s62": 3
};
const paths = {
  "eric": [
    "s28",
    "s49"
  ],
  "nick": [
    "s29",
    "s52"
  ],
  "damir": [
    "s30",
    "s55"
  ],
  "alice": [
    "s31",
    "s62"
  ]
};
const exits = {
  "eric": "s32-intro",
  "nick": "s33-intro",
  "damir": "s34-intro",
  "alice": "s35-intro"
};

test('nine day-14 interactions reproduce original source without new effects', () => {
  for (const prefix of Object.keys(positions)) {
    const source = interactionBeats[prefix.toUpperCase()][0];
    const node = nodes.get(prefix + '-c90');
    assert.equal(node.beats[0].text.ru,source.question);
    assert.deepEqual(node.beats[1].choices.map(o=>o.label.ru),source.options.map(o=>o.label));
    for (const option of source.options) {
      const native = node.beats[1].choices.find(o=>o.id===option.code.toLowerCase());
      assert.equal(native.effects,undefined);
      assert.equal(native.when,undefined);
      assert.equal(nodes.get(native.targetSceneId).beats.map(b=>b.text.ru).join('\n\n'),option.text);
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


test('native day-14 routes preserve paragraph positions, both answers, Back and JSON replay', () => {
  const initial = driver();
  walk(initial, (_,b)=>b.id==='s26-route-choice');
  const checkpoint = JSON.parse(JSON.stringify(initial.state));
  const outcomes = new Set();
  for (const [route,pair] of Object.entries(paths)) {
    const prefix = driver(checkpoint);
    walk(prefix,(_,b)=>b.id==='s59-intro-01',{'s26-route-choice':route});
    const shared = JSON.parse(JSON.stringify(prefix.state));
    for (const code of ['a','b']) {
      let run = driver(shared);
      const expected = ['s59',...pair], seen = [], counts = {};
      const overrides = Object.fromEntries(expected.map(id=>[id+'-c90-choice',code]));
      const observe = (r,b)=>{
        const id = b.id.split('-')[0];
        if (canonical.has(b.id) && Object.hasOwn(positions,id)) counts[id]=(counts[id]??0)+1;
        if (b.id===id+'-c90-prompt' && Object.hasOwn(positions,id)) {
          assert.equal(counts[id],positions[id],b.id);
          seen.push(id);
          assert.equal(r.state.routeLock,route);
        }
      };
      walk(run,(_,b)=>b.id===pair[0]+'-c90-choice',overrides,observe);
      const before = JSON.parse(JSON.stringify(run.state));
      run.send('narrative:choose:'+pair[0]+'-c90-choice:'+(code==='a'?'b':'a'));
      run.send('narrative:back');
      assert.deepEqual(JSON.parse(JSON.stringify(run.state)),before);
      run.send('narrative:choose:'+pair[0]+'-c90-choice:'+code);
      run=driver(JSON.parse(JSON.stringify(run.state)));
      walk(run,r=>r.state.sceneId===exits[route],overrides,observe);
      assert.deepEqual(seen,expected);
      assert.equal(run.state.routeLock,route);
      for (const id of expected) {
        const actions=run.state.actionLog.filter(a=>a.beatId===id+'-c90-choice');
        assert.equal(actions.length,1,id);
        assert.equal(actions[0].optionId,code,id);
        outcomes.add(id+':'+code);
      }
    }
  }
  assert.equal(outcomes.size,18);
});
