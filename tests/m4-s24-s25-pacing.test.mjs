import test from 'node:test';
import assert from 'node:assert/strict';
import { graphData, catalogData, presentationData } from '../game-studio/src/story.js';
import { interactionBeats } from '../game-studio/src/original-interactive-beats.js';
import { defineNarrativeGraph, defineNarrativeCatalog, createNarrativeState,
  createNarrativeRuntimeUpdate } from '../game-studio/assets/ludory-narrative.js';
import * as s24 from '../game-studio/src/scenes/s24.js';
import * as s25 from '../game-studio/src/scenes/s25.js';

const graph = defineNarrativeGraph(graphData);
const catalog = defineNarrativeCatalog(catalogData);
const nodes = new Map(graphData.scenes.map(s => [s.id, s]));
const allBeats = new Map(graphData.scenes.flatMap(s => s.beats.map(b => [b.id, b])));
const originalParagraph = /^s(?:24|25)-(?!c9[01]-).*-[0-9]{2}$/;
const extraChoice = /^s(?:24|25)-c9[01]-choice$/;
const placement = { 's24-c90-prompt': 9, 's24-c91-prompt': 18,
  's25-c90-prompt': 11, 's25-c91-prompt': 22 };

test('S24/S25 retain every canonical dialogue beat and source-verbatim free interaction', () => {
  for (const [prefix, prose] of [['s24', s24], ['s25', s25]]) {
    for (const [key, text] of Object.entries(prose)) {
      // The author module export suffixes map to existing canonical beat IDs.
      const name = key.slice(3).replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
      const stem = prefix + '-' + name;
      for (const [i, paragraph] of text.trim().split(/\n\s*\n/u).entries()) {
        const id = stem + '-' + String(i + 1).padStart(2, '0');
        const b = allBeats.get(id);
        assert.equal(b?.type, 'dialogue', id);
        assert.equal(b.text.ru, paragraph.trim(), id);
      }
    }
    for (let i = 0; i < 2; i++) {
      const stem = prefix + '-c' + (90 + i);
      const source = interactionBeats[prefix.toUpperCase()][i];
      const node = nodes.get(stem);
      assert.equal(node.beats[0].text.ru, source.question);
      assert.deepEqual(node.beats[1].choices.map(o => o.label.ru), source.options.map(o => o.label));
      assert.ok(node.beats[1].choices.every(o => o.effects === undefined && o.when === undefined));
      for (const option of source.options) {
        const answer = nodes.get(stem + '-answer-' + option.code.toLowerCase());
        assert.equal(answer.beats.map(b => b.text.ru).join('\n\n'), option.text);
      }
    }
  }
  assert.equal(presentationData.beats['s24-intro-01'][0].cg.mediaId, 's24-nick-pier-consent');
  assert.equal(presentationData.beats['s25-intro-01'][0].cg.mediaId, 's25-damir-clarity-talk');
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
const cases = [
  ['eric', {}, 'limited-review', 'scheduled-talk'],
  ['self', {}, 'no-review', 'wait-with-boundary'],
  ['nick', { 's19-contact-choice': 'kiss' }, 'limited-review', 'scheduled-talk'],
  ['nick', { 's19-contact-choice': 'hug' }, 'no-review', 'wait-with-boundary'],
  ['nick', { 's19-contact-choice': 'distance' }, 'limited-review', 'wait-with-boundary'],
  ['damir', { 's20-dinner-choice': 'new-kiss' }, 'limited-review', 'scheduled-talk'],
  ['damir', { 's20-dinner-choice': 'tea-without-touch' }, 'no-review', 'wait-with-boundary'],
  ['damir', { 's20-dinner-choice': 'leave' }, 'no-review', 'scheduled-talk'],
];

test('native S24/S25 placement follows source paragraph counts on every evening/contact branch, with JSON resume', () => {
  const initial = driver();
  walk(initial, (_, b) => b.id === 's17-evening-choice');
  const checkpoint = JSON.parse(JSON.stringify(initial.state));
  const outcomes = new Set();
  for (const [index, [evening, branch, nickChoice, damirChoice]] of cases.entries()) {
    const run = driver(checkpoint);
    walk(run, (_, b) => b.id === 's24-intro-01', { ...branch, 's17-evening-choice': evening });
    let current = run;
    const counts = { s24: 0, s25: 0 }, prompts = [], chosen = [];
    const overrides = { 's24-nick-choice': nickChoice, 's25-damir-choice': damirChoice };
    for (const id of Object.keys(placement)) {
      overrides[id.replace('-prompt','-choice')] = index % 2 === 0 ? 'a' : 'b';
    }
    const observe = (_, b) => {
      if (originalParagraph.test(b.id)) counts[b.id.slice(0,3)]++;
      if (Object.hasOwn(placement,b.id)) {
        assert.equal(counts[b.id.slice(0,3)], placement[b.id], evening + ': ' + b.id);
        prompts.push(b.id);
      }
      if (extraChoice.test(b.id)) chosen.push(b.id);
    };
    // Persist and reconstruct the native state at an inserted choice, not
    // a fabricated flag snapshot; count original paragraphs only.
    walk(current, (_, b) => b.id === 's24-c91-choice', overrides, observe);
    current = driver(JSON.parse(JSON.stringify(current.state)));
    walk(current, (_, b) => b.id === 's58-intro-01', overrides, observe);
    assert.deepEqual(prompts, Object.keys(placement));
    assert.deepEqual(chosen, Object.keys(placement).map(id => id.replace('-prompt','-choice')));
    assert.equal(current.state.flags['s17-evening-' + evening], true);
    assert.equal(current.state.flags['nick-choice-' + nickChoice], true);
    assert.equal(current.state.flags['damir-choice-' + damirChoice], true);
    assert.equal(current.state.routeLock, null);
    for (const id of chosen) {
      const actions = current.state.actionLog.filter(a => a.beatId === id);
      assert.equal(actions.length, 1, id);
      assert.equal(actions[0].optionId, overrides[id], id);
      outcomes.add(id + ':' + actions[0].optionId);
    }
  }
  assert.equal(outcomes.size, 8, 'both source answers must be exercised for all four choices');
});
