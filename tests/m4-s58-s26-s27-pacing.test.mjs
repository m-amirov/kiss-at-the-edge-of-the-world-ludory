import test from 'node:test';
import assert from 'node:assert/strict';
import { graphData, catalogData } from '../game-studio/src/story.js';
import { interactionBeats, interactionEchoes } from '../game-studio/src/original-interactive-beats.js';
import { defineNarrativeGraph, defineNarrativeCatalog, createNarrativeState,
  createNarrativeRuntimeUpdate } from '../game-studio/assets/ludory-narrative.js';
import { graphData as canonicalGraph } from '../game/src/story.js';

const graph = defineNarrativeGraph(graphData);
const catalog = defineNarrativeCatalog(catalogData);
const nodes = new Map(graphData.scenes.map(s => [s.id, s]));
const canonicalParagraphs = new Set(canonicalGraph.scenes.flatMap(s =>
  s.beats.filter(b => b.type === 'dialogue').map(b => b.id)));
const placement = {
  "s58-c90-prompt": 9,
  "s58-c91-prompt": 19,
  "s26-c90-prompt": 3,
  "s26-c91-prompt": 7,
  "s27-c90-prompt": 6
};
const echo = interactionEchoes.S27[0];

test('S58/S26/S27 preserve exact authored prompts, answer text and only the echo flag effects', () => {
  for (const id of Object.keys(placement)) {
    const stem = id.replace('-prompt','');
    const [scene, choice] = stem.toUpperCase().split('-');
    const source = interactionBeats[scene][Number(choice.slice(1)) - 90];
    const node = nodes.get(stem);
    assert.equal(node.beats[0].text.ru, source.question);
    assert.deepEqual(node.beats[1].choices.map(o => o.label.ru), source.options.map(o => o.label));
    for (const option of source.options) {
      const code = option.code.toLowerCase();
      const native = node.beats[1].choices.find(o => o.id === code);
      assert.equal(native.when, undefined);
      assert.deepEqual(native.effects, stem === 's26-c90'
        ? [{ op: 'flag_set', id: 's26-extra-c90-' + code, value: true }] : undefined);
      assert.equal(nodes.get(native.targetSceneId).beats.map(b => b.text.ru).join('\n\n'), option.text);
    }
  }
  for (const [i, code] of ['a','b'].entries()) {
    assert.equal(nodes.get('s27-s26-c90-echo-' + code).beats.map(b => b.text.ru).join('\n\n'), echo[i+1]);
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

test('all four evenings and all four locked routes retain original thresholds, echo, Back and JSON replay', () => {
  const initial = driver();
  walk(initial, (_, b) => b.id === 's17-evening-choice');
  const checkpoint = JSON.parse(JSON.stringify(initial.state));
  const outcomes = new Set(), echoOutcomes = new Set();
  const routes = ['eric','nick','damir','alice'];
  const shops = ['eric','nick','damir','alone'];
  let completed = 0;
  for (const [e, evening] of ['eric','nick','damir','self'].entries()) {
    const prefix = driver(checkpoint);
    walk(prefix, (_, b) => b.id === 's58-intro-01', { 's17-evening-choice': evening });
    const shared = JSON.parse(JSON.stringify(prefix.state));
    for (const [i, route] of routes.entries()) {
      let run = driver(shared);
      const code = (i+e)%2 ? 'b' : 'a';
      const overrides = { 's58-shop-choice': shops[(i+e)%4], 's26-route-choice': route,
        's27-work-choice': ['inga','nick','bags'][(i+e)%3] };
      for (const id of Object.keys(placement)) overrides[id.replace('-prompt','-choice')] = code;
      const counts = { s58:0, s26:0, s27:0 }, prompts = [], echoes = [];
      const observe = (r,b) => {
        if (canonicalParagraphs.has(b.id) && b.type === 'dialogue' &&
            Object.hasOwn(counts,b.id.slice(0,3))) counts[b.id.slice(0,3)]++;
        if (Object.hasOwn(placement,b.id)) {
          assert.equal(counts[b.id.slice(0,3)], placement[b.id], b.id);
          prompts.push(b.id);
          if (b.id === 's26-c90-prompt') assert.equal(r.state.routeLock,null);
          if (b.id === 's26-c91-prompt') assert.equal(r.state.routeLock,route);
        }
        if (/^s27-s26-c90-echo-[ab]-01$/.test(b.id)) {
          assert.equal(counts.s27,1);
          assert.equal(b.text.ru,echo[code === 'a' ? 1 : 2]);
          echoes.push(b.id); echoOutcomes.add(code);
        }
      };
      walk(run, (_,b) => b.id === 's26-c90-choice', overrides, observe);
      const before = JSON.parse(JSON.stringify(run.state));
      run.send('narrative:choose:s26-c90-choice:' + (code === 'a' ? 'b' : 'a'));
      run.send('narrative:back');
      assert.deepEqual(JSON.parse(JSON.stringify(run.state)),before,'Back must reverse echo flag');
      run.send('narrative:choose:s26-c90-choice:' + code);
      run = driver(JSON.parse(JSON.stringify(run.state)));
      walk(run, (_,b) => b.id === 's59-intro-01', overrides, observe);
      assert.deepEqual(prompts,Object.keys(placement));
      assert.equal(echoes.length,1);
      assert.equal(run.state.routeIntent,route);
      assert.equal(run.state.routeLock,route);
      assert.equal(run.state.flags['s26-extra-c90-' + code],true);
      assert.notEqual(run.state.flags['s26-extra-c90-' + (code === 'a' ? 'b' : 'a')],true);
      for (const id of Object.keys(placement)) {
        const choice = id.replace('-prompt','-choice');
        const actions = run.state.actionLog.filter(a => a.beatId === choice);
        assert.equal(actions.length,1,choice);
        assert.equal(actions[0].optionId,code,choice);
        outcomes.add(choice + ':' + code);
      }
      if (e === 0 && i < 2) {
        for (const mutate of [s => delete s.flags['s26-extra-c90-' + code],
          s => { s.flags['s26-extra-c90-' + (code === 'a' ? 'b' : 'a')] = true; }]) {
          const invalid = JSON.parse(JSON.stringify(run.state));
          mutate(invalid);
          const forged = driver(invalid);
          assert.throws(() => forged.send('narrative:next:s59-intro-01'), /actionLog|provenance|position/i);
        }
      }
      completed++;
    }
  }
  assert.equal(completed,16);
  assert.equal(outcomes.size,10);
  assert.equal(echoOutcomes.size,2);
});
