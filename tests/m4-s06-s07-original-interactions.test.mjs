
import test from 'node:test';
import assert from 'node:assert/strict';
import { graphData, catalogData, presentationData } from '../game-studio/src/story.js';
import { interactionBeats, interactionEchoes } from '../game-studio/src/original-interactive-beats.js';
import {
  defineNarrativeGraph, defineNarrativeCatalog,
  createNarrativeState, createNarrativeRuntimeUpdate,
} from '../game-studio/assets/ludory-narrative.js';

const scene = id => graphData.scenes.find(item => item.id === id);
const sourceText = id => scene(id)?.beats
  .filter(item => item.type === 'dialogue').map(item => item.text.ru).join('\n\n');

function makeDriver(graph, catalog, state) {
  const update = createNarrativeRuntimeUpdate({ graph, catalog });
  let current = state;
  const send = action => update({
    deltaMs: 16,
    inputs: [{ schemaVersion: 1, type: 'pointer', action, phase: 'up', timestamp: 10, source: 'renderer' }],
    state: current,
    setState(next) { current = next; },
  });
  return {
    get state() { return current; },
    advance(id) {
      assert.equal(current.narrative.sceneId, id);
      for (const beat of scene(id).beats.filter(beat => beat.type === 'dialogue')) {
        send('narrative:next:' + beat.id);
      }
    },
    choose(beat, code) {
      send('narrative:choose:' + beat + ':' + code);
    },
  };
}

test('original S06/S07 options, dialogue, S08 echo and visual sources are intact', () => {
  assert.doesNotThrow(() => defineNarrativeGraph(graphData));
  assert.doesNotThrow(() => defineNarrativeCatalog(catalogData));
  const exits = {
    's06-favorite-place': 's07-intro',
    's06-music': 's07-intro',
    's07-eric-favorite': 's08-intro',
    's07-eric-music': 's08-intro',
  };
  for (const [id, next] of Object.entries(exits)) {
    assert.equal(scene(id).nextSceneId, next, 'canonical routing to original choice lost: ' + id);
  }
  const images = {
    's06-c90': ['background', 's06-hveragerdi-geothermal-day'],
    's06-c91': ['background', 's06-hveragerdi-geothermal-day'],
    's07-c90': ['cg', 's07-kitchen-pasta'],
    's07-c91': ['cg', 's07-kitchen-cards'],
  };
  for (const sourceId of ['S06', 'S07']) for (let i = 0; i < 2; i++) {
    const original = interactionBeats[sourceId][i];
    const id = sourceId.toLowerCase() + '-c' + (90 + i);
    const choice = scene(id).beats[1];
    assert.equal(scene(id).beats[0].text.ru, original.question);
    assert.equal(choice.type, 'choice');
    assert.deepEqual(choice.choices.map(x => x.label.ru), original.options.map(x => x.label));
    for (const option of original.options) {
      const code = option.code.toLowerCase(), answer = id + '-answer-' + code;
      assert.equal(sourceText(answer), option.text, answer + ': source prose mismatch');
    }
    const [type, media] = images[id];
    for (const beat of [id + '-prompt', id + '-choice', id + '-answer-a-01', id + '-answer-b-01']) {
      const variant = presentationData.beats[beat]?.[0];
      assert.equal(type === 'background' ? variant?.background : variant?.cg?.mediaId, media, beat);
    }
    for (const option of choice.choices) {
      if (sourceId === 'S07' && i === 0) {
        assert.deepEqual(option.effects, [
          { op: 'flag_set', id: 's07-extra-c90-' + option.id, value: true },
        ]);
      } else {
        assert.ok(!option.effects?.length, id + ': unintended affinity or route changes');
      }
    }
  }
  const echo = interactionEchoes.S08.find(([name]) => name === 'S07-C90');
  assert.equal(sourceText('s08-s07-c90-echo-a'), echo[1]);
  assert.equal(sourceText('s08-s07-c90-echo-b'), echo[2]);
  for (const code of ['a', 'b']) {
    assert.equal(scene('s08-s07-c90-echo-' + code).nextSceneId, 's08-weather');
    assert.equal(presentationData.beats['s08-s07-c90-echo-' + code + '-01']?.[0]?.cg?.mediaId,
      's08-guesthouse-strap');
  }
  const dispatch = scene('s08-s07-c90-echo-route').beats[0];
  assert.equal(dispatch.choices[0].when.flag, 's07-extra-c90-a');
  assert.equal(dispatch.choices[1].when.flag, 's07-extra-c90-b');
  assert.equal(dispatch.choices[2].id, 'legacy', 'earlier saves need a safe unselected route');
  assert.equal(dispatch.choices[2].targetSceneId, 's08-weather');
});

function reachS06(graph, catalog) {
  const d = makeDriver(graph, catalog, { narrative: createNarrativeState(graph) });
  d.advance('s01-airport');
  d.advance('s01-c90'); d.choose('s01-c90-choice', 'a'); d.advance('s01-c90-answer-a');
  d.advance('s01-airport-middle');
  d.advance('s01-c91'); d.choose('s01-c91-choice', 'b'); d.advance('s01-c91-answer-b');
  d.advance('s01-airport-tail'); d.choose('s01-seat-choice', 'front-eric');
  d.advance('s01-eric'); d.advance('s01-common');
  d.advance('s02-road'); d.choose('s02-c90-echo-route', 'a'); d.advance('s02-c90-echo-a');
  d.advance('s02-road-after-echo');
  d.advance('s02-c90'); d.choose('s02-c90-choice', 'a'); d.advance('s02-c90-answer-a');
  d.advance('s02-road-middle');
  d.advance('s02-c91'); d.choose('s02-c91-choice', 'a'); d.advance('s02-c91-answer-a');
  d.advance('s02-road-tail'); d.choose('s02-career-choice', 'people');
  d.advance('s02-people'); d.advance('s02-common');
  d.advance('s65-guesthouse');
  d.advance('s65-c90'); d.choose('s65-c90-choice', 'b'); d.advance('s65-c90-answer-b');
  d.advance('s65-guesthouse-middle');
  d.advance('s65-c91'); d.choose('s65-c91-choice', 'b'); d.advance('s65-c91-answer-b');
  d.advance('s65-guesthouse-tail');
  d.advance('s03-editorial');
  d.choose('s03-s65-c90-echo-dispatch', 'b'); d.advance('s03-s65-c90-echo-b');
  d.advance('s03-editorial-tail'); d.choose('s03-career-dispatch', 'people');
  d.advance('s03-career-people'); d.advance('s03-coffee');
  d.advance('s03-c90'); d.choose('s03-c90-choice', 'a'); d.advance('s03-c90-answer-a');
  d.advance('s03-coffee-tail'); d.choose('s03-seat-dispatch', 'other');
  d.advance('s03-seat-other'); d.advance('s03-waterfront');
  d.advance('s03-c91'); d.choose('s03-c91-choice', 'b'); d.advance('s03-c91-answer-b');
  d.advance('s03-waterfront-tail'); d.choose('s03-after-pharmacy-choice', 'message'); d.advance('s03-message');
  d.advance('s04-intro'); d.choose('s04-camera-consent-choice', 'accepted');
  d.advance('s04-accepted'); d.advance('s04-common');
  d.choose('s04-pacing-enter-90-choice', 'standard');
  d.advance('s04-c90'); d.choose('s04-c90-choice', 'b'); d.advance('s04-c90-answer-b');
  d.choose('s04-pacing-resume-90-choice', 'standard');
  d.advance('s04-common-24'); d.choose('s04-pacing-after-24-choice', 'standard');
  d.advance('s04-common-middle'); d.choose('s04-pacing-enter-91-choice', 'standard');
  d.advance('s04-c91'); d.choose('s04-c91-choice', 'b'); d.advance('s04-c91-answer-b');
  d.choose('s04-pacing-resume-91-choice', 'standard');
  d.advance('s04-common-67'); d.choose('s04-pacing-after-67-choice', 'standard');
  d.advance('s04-common-tail');
  d.choose('s04-s03-dispatch', 'message'); d.advance('s04-after-message');
  d.advance('s05-intro');
  d.advance('s05-c90'); d.choose('s05-c90-choice', 'a'); d.advance('s05-c90-answer-a');
  d.advance('s05-weather'); d.choose('s05-weather-choice', 'nick');
  d.advance('s05-nick'); d.advance('s05-common');
  d.advance('s05-c91'); d.choose('s05-c91-choice', 'b'); d.advance('s05-c91-answer-b');
  d.advance('s05-common-tail');
  assert.equal(d.state.narrative.sceneId, 's06-intro');
  return JSON.parse(JSON.stringify(d.state));
}


function traverseS06(d, a, b, route) {
  d.advance('s06-intro'); d.choose('s06-weather-dispatch', 'other');
  d.advance('s06-weather-other'); d.advance('s06-common-a');
  d.choose('s06-seat-dispatch', 'eric'); d.advance('s06-seat-eric');
  d.advance('s06-common-b'); d.choose('s06-pacing-enter-90-choice', 'other');
  d.advance('s06-common-19-20'); d.choose('s06-pacing-after-20-choice', 'other');
  d.advance('s06-c90'); d.choose('s06-c90-choice', a); d.advance('s06-c90-answer-' + a);
  d.choose('s06-pacing-resume-90-choice', 'other');
  d.advance('s06-common-middle'); d.choose('s06-pacing-enter-91-choice', 'other');
  d.advance('s06-common-51-52'); d.choose('s06-pacing-after-52-choice', 'other');
  d.advance('s06-c91'); d.choose('s06-c91-choice', b); d.advance('s06-c91-answer-' + b);
  d.choose('s06-pacing-resume-91-choice', 'other');
  d.advance('s06-common-tail'); d.choose('s06-eric-choice', route); d.advance('s06-' + route);
  assert.equal(d.state.narrative.sceneId, 's07-intro');
}


function traverseS07First(d, c) {
  d.advance('s07-intro'); d.choose('s07-weather-dispatch', 'nick');
  d.advance('s07-weather-nick'); d.choose('s07-seat-dispatch', 'other');
  d.advance('s07-common-a'); d.choose('s07-pacing-at-32-choice','weather');
  d.advance('s07-common-after-32'); d.choose('s07-pacing-at-33-choice','weather');
  d.advance('s07-c90'); d.choose('s07-c90-choice',c); d.advance('s07-c90-answer-'+c);
}
function traverseS07Rest(d, e, map) {
  d.choose('s07-c90-resume-choice','weather');
  for(const n of [33,36,37,70]) {
    d.advance('s07-common-after-'+n);
    d.choose('s07-pacing-at-'+({33:36,36:37,37:70,70:71}[n])+'-choice','weather');
  }
  d.advance('s07-c91'); d.choose('s07-c91-choice',e); d.advance('s07-c91-answer-'+e);
  d.choose('s07-c91-resume-choice','weather');
  d.advance('s07-common-after-71'); d.choose('s07-pacing-at-74-choice','weather');
  d.advance('s07-common-after-74'); d.choose('s07-pacing-at-75-choice','weather');
  d.advance('s07-common-after-75'); d.choose('s07-consent-dispatch','accepted');
  d.advance('s07-camera-accepted'); d.advance('s07-common-b');
  d.choose('s07-archive-choice','nick'); d.advance('s07-archive-nick');
  d.advance('s07-common-c'); d.choose('s07-s06-dispatch',map);
  d.advance('s07-eric-'+map);
}

test('[full] 16 S06/S07 answer permutations preserve native route effects and S08 callback', () => {
  const graph = defineNarrativeGraph(graphData);
  const catalog = defineNarrativeCatalog(catalogData);
  const saved = reachS06(graph, catalog);
  for (const a of ['a', 'b']) for (const b of ['a', 'b'])
    for (const c of ['a', 'b']) for (const e of ['a', 'b']) {
      const d = makeDriver(graph, catalog, JSON.parse(JSON.stringify(saved)));
      const route = a === 'a' ? 'favorite-place' : 'music';
      traverseS06(d, a, b, route);
      traverseS07First(d,c);
      const serialized = JSON.parse(JSON.stringify(d.state));
      const restored = makeDriver(graph, catalog, serialized);
      traverseS07Rest(restored,e,a === 'a' ? 'favorite' : 'music');
      restored.advance('s08-intro');
      restored.choose('s08-s07-c90-echo-dispatch', c);
      restored.advance('s08-s07-c90-echo-' + c);
      assert.equal(restored.state.narrative.sceneId, 's08-weather');
      assert.equal(restored.state.narrative.flags['s07-extra-c90-' + c], true);
      assert.notEqual(restored.state.narrative.flags['s07-extra-c90-' + (c === 'a' ? 'b' : 'a')], true);
      assert.equal(restored.state.narrative.flags['eric-map-' + route], true);
      assert.equal(restored.state.narrative.flags['kitchen-archive-nick'], true);
      assert.equal(restored.state.narrative.flags['consent-camera-accepted'], true);
      assert.equal(restored.state.narrative.routeLock, null);
    }
});

test('S08/S66/S09 source decisions, original answers and native visuals survive porting', () => {
  const sources = [
    ['S08', 's08-guesthouse-strap', 'cg'],
    ['S66', 's66-hveragerdi-greenhouse', 'background'],
    ['S09', 's09-skogafoss-trail', 'background'],
  ];
  for (const [sourceId, artwork, kind] of sources) {
    assert.equal(interactionBeats[sourceId].length, 2);
    for (let index = 0; index < 2; index++) {
      const name = sourceId.toLowerCase() + '-c' + (90 + index);
      const authored = interactionBeats[sourceId][index];
      const node = scene(name);
      assert.equal(node.beats[0].text.ru, authored.question, name + ' question');
      assert.equal(node.beats[1].type, 'choice');
      assert.deepEqual(node.beats[1].choices.map(c => c.label.ru), authored.options.map(c => c.label));
      for (const option of authored.options) {
        const code = option.code.toLowerCase();
        const answer = scene(name + '-answer-' + code);
        assert.equal(sourceText(answer.id), option.text, answer.id + ' author prose');
        assert.equal(answer.nextSceneId, sourceId==='S08' ? name+'-resume' :
          sourceId.toLowerCase() + (index===0 ? '-intro-middle' : '-intro-tail'));
        assert.ok(!node.beats[1].choices.some(c => c.effects?.length),
          name + ' must not introduce monetization or relationship mutations');
      }
      for (const beatId of [
        name + '-prompt', name + '-choice', name + '-answer-a-01', name + '-answer-b-01'
      ]) {
        const visual = presentationData.beats[beatId]?.[0];
        assert.ok(visual, beatId + ' lacks mapped original artwork');
        if (sourceId === 'S66') assert.equal(visual.cg?.mediaId, index === 0 ? 's66-greenhouse-team' : 's66-terrace-eric-talk', beatId);
        else if (sourceId === 'S08' && index === 1) assert.equal(visual.cg?.mediaId, 's08-roadside-object-interviews', beatId);
        else assert.equal(kind === 'cg' ? visual.cg?.mediaId : visual.background, artwork, beatId);
      }
    }
  }
  for (const [id, expected] of Object.entries({
    's08-warm': 's66-intro',
    's08-neutral': 's66-intro',
    's08-personal': 's66-intro',
    's66-common-b': 's09-intro',
    's09-common-b': 's10-intro',
  })) {
    assert.equal(scene(id).nextSceneId, expected, id + ': compatibility bridge lost');
  }
  assert.equal(scene('s08-common-tail').beats.at(-1).choices.length, 3);
  assert.equal(scene('s09-intro-tail').beats.at(-1).choices.length, 3);
});

test('[full] 64 S08/S66/S09 combinations and 16 S10/S11 combinations preserve canonical routes', () => {
  const graph = defineNarrativeGraph(graphData);
  const catalog = defineNarrativeCatalog(catalogData);
  const d = makeDriver(graph, catalog, reachS06(graph, catalog));
  traverseS06(d, 'a', 'a', 'favorite-place');
  traverseS07First(d,'a');
  traverseS07Rest(d,'a','favorite');
  d.advance('s08-intro');
  d.choose('s08-s07-c90-echo-dispatch', 'a'); d.advance('s08-s07-c90-echo-a');
  assert.equal(d.state.narrative.sceneId, 's08-weather');
  // Reuse only snapshots produced by real native actions. Fork a fresh
  // deserialized state for each distinct prefix; every full combination
  // still exercises its own last choice and verifies native flags/arrival.
  d.choose('s08-weather-dispatch', 'other');
  d.advance('s08-common'); d.choose('s08-pacing-at-28-choice','other');
  d.advance('s08-common-29-30'); d.choose('s08-pacing-at-30-choice','other');
  assert.equal(d.state.narrative.sceneId, 's08-c90');
  const saved = JSON.stringify(d.state);
  let checkpointS10 = null;
  let pathsS10 = 0;

  for (const a of ['a', 'b']) for (const b of ['a', 'b']) {
    const prefix = makeDriver(graph, catalog, JSON.parse(saved));
    prefix.advance('s08-c90');
    prefix.choose('s08-c90-choice', a);
    prefix.advance('s08-c90-answer-' + a); prefix.choose('s08-c90-resume-choice','other');
    prefix.advance('s08-common-middle'); prefix.choose('s08-pacing-at-60-choice','other');
    prefix.advance('s08-common-61-62'); prefix.choose('s08-pacing-at-62-choice','other');
    prefix.advance('s08-c91');
    prefix.choose('s08-c91-choice', b);
    prefix.advance('s08-c91-answer-' + b); prefix.choose('s08-c91-resume-choice','other');
    prefix.advance('s08-common-tail'); prefix.choose('s08-damir-care-choice','warm');
    prefix.advance('s08-warm');

    prefix.advance('s66-intro');
    assert.equal(prefix.state.narrative.sceneId, 's66-c90');
    const savedS66 = JSON.stringify(prefix.state);

    for (const c of ['a', 'b']) for (const e of ['a', 'b']) {
      const middle = makeDriver(graph, catalog, JSON.parse(savedS66));
      middle.advance('s66-c90');
      middle.choose('s66-c90-choice', c);
      middle.advance('s66-c90-answer-' + c); middle.advance('s66-intro-middle');
      middle.advance('s66-c91');
      middle.choose('s66-c91-choice', e);
      middle.advance('s66-c91-answer-' + e);

      middle.advance('s66-intro-tail'); middle.choose('s66-damir-dispatch','warm');
      middle.advance('s66-damir-warm'); middle.advance('s66-common-a');
      middle.choose('s66-career-dispatch','people');
      middle.advance('s66-career-people'); middle.advance('s66-common-b');
      middle.advance('s09-intro');
      assert.equal(middle.state.narrative.sceneId, 's09-c90');
      const savedS09 = JSON.stringify(middle.state);

      for (const f of ['a', 'b']) {
        const route = makeDriver(graph, catalog, JSON.parse(savedS09));
        route.advance('s09-c90');
        route.choose('s09-c90-choice', f);
        route.advance('s09-c90-answer-' + f);
        const checkpoint = JSON.stringify(route.state);
        for (const g of ['a', 'b']) {
          const resumed = makeDriver(graph, catalog, JSON.parse(checkpoint));
          resumed.advance('s09-intro-middle'); resumed.advance('s09-c91');
          resumed.choose('s09-c91-choice', g);
          resumed.advance('s09-c91-answer-' + g);
          resumed.advance('s09-intro-tail'); resumed.choose('s09-voice-choice','eric');
          resumed.advance('s09-eric'); resumed.advance('s09-common-a');
          resumed.choose('s09-career-dispatch','people');
          resumed.advance('s09-career-people'); resumed.advance('s09-common-b');
          assert.equal(resumed.state.narrative.sceneId, 's10-intro',
            [a,b,c,e,f,g].join('') + ': narrative lost at S10');
          assert.equal(resumed.state.narrative.flags['damir-care-warm'], true);
          assert.equal(resumed.state.narrative.flags['skogafoss-voice-eric'], true);
          assert.equal(resumed.state.narrative.flags['weather-choice-nick'], true);
          assert.equal(resumed.state.narrative.flags['s07-extra-c90-a'], true);
          assert.equal(resumed.state.narrative.routeLock, null);
          pathsS10++;
          if ([a, b, c, e, f, g].every(value => value === 'a')) {
            checkpointS10 = JSON.parse(JSON.stringify(resumed.state));
          }
        }
      }
    }
  }
  assert.equal(pathsS10, 64, 'Native S08/S66/S09 permutation coverage changed');
  assert.ok(checkpointS10, 'Native S10 entry save missing after 64 original permutations');
  let checkpointS12 = null;
  for (const a of ['a', 'b']) for (const b of ['a', 'b'])
    for (const c of ['a', 'b']) for (const e of ['a', 'b']) {
      const route = makeDriver(graph, catalog, JSON.parse(JSON.stringify(checkpointS10)));
      route.advance('s10-intro');
      route.advance('s10-c90');
      route.choose('s10-c90-choice', a);
      route.advance('s10-c90-answer-' + a); route.advance('s10-intro-middle');
      route.advance('s10-c91');
      route.choose('s10-c91-choice', b);
      route.advance('s10-c91-answer-' + b); route.advance('s10-intro-tail');
      route.choose('s10-seat-dispatch', 'eric');
      route.advance('s10-seat-eric');
      route.advance('s10-choice');
      route.choose('s10-tone-choice', 'playful');
      route.advance('s10-playful');
      route.advance('s10-common');
      route.advance('s11-intro');
      route.choose('s11-consent-dispatch', 'accepted');
      route.advance('s11-camera-accepted');
      route.advance('s11-common-a'); route.choose('s11-common-a-pacing-choice','standard');
      route.advance('s11-c90');
      route.choose('s11-c90-choice', c);
      route.advance('s11-c90-answer-' + c);
      route.choose('s11-c90-resume-choice','standard');
      route.advance('s11-common-a-window'); route.choose('s11-common-a-after-window-choice','standard');
      route.advance('s11-common-a-tail');
      const safety=(a==='a'&&b==='a')?'a':(c==='b'&&e==='b')?'b':'c';
      const safetyNode={a:'safe-point',b:'leave-water',c:'check-rules'}[safety];
      route.choose('s11-safety-choice',safety);
      route.advance('s11-'+safetyNode);
      route.choose('s11-'+safetyNode+'-pacing-choice','standard');
      const save = JSON.parse(JSON.stringify(route.state));
      const resumed = makeDriver(graph, catalog, save);
      resumed.advance('s11-c91');
      resumed.choose('s11-c91-choice', e);
      resumed.advance('s11-c91-answer-' + e);
      resumed.choose('s11-c91-resume-choice',safetyNode+'-standard');
      resumed.advance('s11-'+safetyNode+'-window');
      resumed.choose('s11-'+safetyNode+'-after-window-choice','standard');
      if(safety!=='b') resumed.advance('s11-'+safetyNode+'-tail');
      resumed.advance('s11-common-b');
      assert.equal(resumed.state.narrative.sceneId, 's12-intro',
        [a,b,c,e].join('') + ': S11 choice lost its canonical S12 continuation');
      assert.equal(resumed.state.narrative.flags['consent-camera-accepted'], true);
      assert.equal(resumed.state.narrative.flags['eric-tone-playful'], true);
      assert.equal(resumed.state.narrative.flags['skogafoss-voice-eric'], true);
      assert.equal(resumed.state.narrative.flags[
        safety === 'b' ? 'beach-footage-none' : 'beach-footage-safe-only'], true);
      assert.equal(resumed.state.narrative.routeLock, null);
      if ([a, b, c, e].every(value => value === 'a')) {
        checkpointS12 = JSON.parse(JSON.stringify(resumed.state));
      }
    }

  assert.ok(checkpointS12, 'Native S12 save missing after actual S10/S11 traversal');
  let checkpointS14 = null;
  for (const a of ['a', 'b']) for (const b of ['a', 'b'])
    for (const c of ['a', 'b']) for (const e of ['a', 'b']) {
      const run = makeDriver(graph, catalog, JSON.parse(JSON.stringify(checkpointS12)));
      run.advance('s12-intro'); run.choose('s12-care-dispatch', 'warm');
      run.advance('s12-care-warm'); run.advance('s12-common-a');
      run.choose('s12-voice-dispatch', 'other');
      run.advance('s12-voice-other'); run.advance('s12-common-b');
      run.choose('s12-pacing-at-7-choice','warm');
      run.advance('s12-common-8'); run.choose('s12-pacing-at-8-choice','warm');
      run.advance('s12-c90'); run.choose('s12-c90-choice',a); run.advance('s12-c90-answer-'+a);
      run.choose('s12-c90-resume-choice','warm'); run.advance('s12-common-b-tail');
      run.choose('s12-past-choice','listen');
      run.advance('s12-past-listen'); run.advance('s12-common-c');
      run.choose('s12-draft-choice','damir');
      for(const n of [1,2,3,4]) {
        run.advance(n===1?'s12-draft-damir':'s12-draft-damir-after-'+(n-1));
        run.choose('s12-draft-damir-pacing-'+n+'-choice','warm-listen');
      }
      run.advance('s12-c91'); run.choose('s12-c91-choice',b); run.advance('s12-c91-answer-'+b);
      run.choose('s12-c91-resume-choice','damir-warm-listen'); run.advance('s12-draft-damir-after-4');
      run.advance('s12-common-d'); run.choose('s12-return-choice','chocolate');
      run.advance('s12-return-chocolate');
      const snapshot = JSON.parse(JSON.stringify(run.state));
      const resumed = makeDriver(graph, catalog, snapshot);
      resumed.advance('s13-intro');
      resumed.advance('s13-c90'); resumed.choose('s13-c90-choice',c);
      resumed.advance('s13-c90-answer-'+c);
      resumed.advance('s13-intro-tail'); resumed.choose('s13-voice-dispatch','eric');
      resumed.advance('s13-voice-eric'); resumed.advance('s13-common-a');
      resumed.choose('s13-pacing-39-choice','eric');
      resumed.advance('s13-c91'); resumed.choose('s13-c91-choice',e); resumed.advance('s13-c91-answer-'+e);
      resumed.choose('s13-c91-resume-choice','eric'); resumed.advance('s13-common-a-tail');
      resumed.choose('s13-work-choice','editor');
      resumed.advance('s13-work-editor'); resumed.choose('s13-work-editor-pacing-choice','eric');
      resumed.advance('s13-work-editor-tail'); resumed.advance('s13-common-b');
      resumed.choose('s13-return-dispatch','chocolate'); resumed.advance('s13-return-chocolate');
      assert.equal(resumed.state.narrative.sceneId, 's14-intro',
        [a,b,c,e].join('') + ': original S12/S13 response lost the S14 transition');
      for (const flag of ['damir-past-listen', 'draft-shared-damir',
        's12-return-chocolate', 'alice-leads-editor', 'skogafoss-voice-eric']) {
        assert.equal(resumed.state.narrative.flags[flag], true, flag + ': canonical outcome lost');
      }
      assert.equal(resumed.state.narrative.routeLock, null);
      if ([a, b, c, e].every(value => value === 'a')) {
        checkpointS14 = JSON.parse(JSON.stringify(resumed.state));
      }
    }

  assert.ok(checkpointS14, 'S14 checkpoint was not reached via real prior choices');
  let index = 0;
  let checkpointS16 = null;
  for (const a of ['a', 'b']) for (const b of ['a', 'b'])
    for (const c of ['a', 'b']) for (const e of ['a', 'b']) {
      const walk = (index++ % 2) === 0;
      const policy = ['a', 'b', 'c'][(index - 1) % 3];
      const d = makeDriver(graph, catalog, JSON.parse(JSON.stringify(checkpointS14)));
      d.advance('s14-intro');
      d.choose('s14-tone-dispatch', 'playful'); d.advance('s14-tone-playful');
      d.advance('s14-common-a');
      d.advance('s14-c90'); d.choose('s14-c90-choice', a);
      d.advance('s14-c90-answer-' + a); d.advance('s14-common-middle');
      d.advance('s14-c91'); d.choose('s14-c91-choice', b);
      d.advance('s14-c91-answer-' + b); d.advance('s14-common-tail');
      d.choose('s14-pace-choice', 'slow'); d.advance('s14-pace-slow');
      d.advance('s14-common-b');
      d.choose('s14-gesture-choice', walk ? 'walk' : 'photo');
      d.advance(walk ? 's14-gesture-walk' : 's14-gesture-photo');
      d.advance('s15-intro');
      d.choose('s15-voice-dispatch', 'eric'); d.advance('s15-other-voice');
      d.advance('s15-common-a');
      d.choose('s15-pacing-at-3-choice','other');
      d.advance('s15-c90'); d.choose('s15-c90-choice',c); d.advance('s15-c90-answer-'+c);
      d.choose('s15-c90-resume-choice','other');
      d.advance('s15-common-middle'); d.choose('s15-pacing-at-20-choice','other');
      d.advance('s15-common-21-23'); d.choose('s15-pacing-at-23-choice','other');
      const saved = JSON.parse(JSON.stringify(d.state));
      const restored = makeDriver(graph,catalog,saved);
      restored.advance('s15-c91'); restored.choose('s15-c91-choice',e); restored.advance('s15-c91-answer-'+e);
      restored.choose('s15-c91-resume-choice','other'); restored.advance('s15-common-tail');
      restored.choose('s15-privacy-choice',policy);
      restored.advance({a:'s15-privacy',b:'s15-observed',c:'s15-shared-file'}[policy]);
      restored.advance('s15-common-b'); restored.choose('s15-gesture-dispatch',walk?'walk':'photo');
      restored.advance(walk?'s15-evening-walk':'s15-evening-photo');
      assert.equal(restored.state.narrative.sceneId, 's16-intro', 
        [a,b,c,e,policy].join('') + ': original S14/S15 did not converge on S16');
      assert.equal(restored.state.narrative.flags['eric-pace-slow'], true);
      assert.equal(restored.state.narrative.flags[walk ? 'eric-gesture-walk' : 'eric-gesture-photo'], true);
      assert.equal(restored.state.narrative.flags[
        { a:'nick-failure-private', b:'nick-failure-observed', c:'nick-failure-shared-file' }[policy]], true);
      assert.equal(restored.state.narrative.routeLock, null);
      if ([a,b,c,e].every(option => option === 'a')) {
        checkpointS16 = JSON.parse(JSON.stringify(restored.state));
      }
    }

  assert.ok(checkpointS16, 'Native S16 checkpoint not reached by prior canonical story');
  let s17Index = 0;
  const sourceEcho = interactionEchoes.S22[0];
  assert.equal(sourceEcho[0], 'S17-C90');
  for (const a of ['a','b']) for (const b of ['a','b'])
    for (const c of ['a','b']) for (const e of ['a','b']) {
      const d = makeDriver(graph, catalog, JSON.parse(JSON.stringify(checkpointS16)));
      d.advance('s16-intro');
      d.advance('s16-c90'); d.choose('s16-c90-choice',a); d.advance('s16-c90-answer-'+a);
      d.advance('s16-intro-tail'); d.choose('s16-care-choice','a'); d.advance('s16-tea');
      d.advance('s16-c91'); d.choose('s16-c91-choice',b); d.advance('s16-c91-answer-'+b);
      d.choose('s16-c91-resume-choice','tea'); d.advance('s16-tea-tail'); d.advance('s16-common');
      d.advance('s17-intro');
      d.advance('s17-c90'); d.choose('s17-c90-choice',c); d.advance('s17-c90-answer-'+c);
      d.advance('s17-intro-tail'); d.choose('s17-n-dispatch','a'); d.advance('s17-n-a');
      d.advance('s17-c91'); d.choose('s17-c91-choice',e); d.advance('s17-c91-answer-'+e);
      d.choose('s17-c91-resume-choice','private');
      d.advance('s17-common-a'); d.choose('s17-pacing-common-choice','private');
      d.choose('s17-e-dispatch','a'); d.advance('s17-e-a');
      d.choose('s17-e-a-pacing-choice','private'); d.advance('s17-e-a-tail');
      d.choose('s17-d-dispatch','a'); d.advance('s17-d-a');
      d.choose('s17-group-choice','a'); d.advance('s17-group-a');
      d.advance('s17-common-b');
      // Deliberately exercise Eric's route for both C90 A and C90 B:
      // first Eric trial has C90=A, third trial has C90=B.
      const evening = s17Index === 2 ? 'eric' :
        ['eric','nick','damir','self'][s17Index % 4];
      s17Index++;
      d.choose('s17-evening-choice', evening);
      const next = {eric:'s18-intro',nick:'s19-intro',damir:'s20-intro',self:'s21-intro'}[evening];
      assert.equal(d.state.narrative.sceneId, next,
        [a,b,c,e,evening].join('') + ': four-route S17 ending changed');
      assert.equal(d.state.narrative.flags['s17-extra-c90-' + c], true);
      assert.notEqual(d.state.narrative.flags['s17-extra-c90-' + (c === 'a' ? 'b' : 'a')], true);
      assert.equal(d.state.narrative.flags['s17-evening-' + evening], true);
      assert.equal(d.state.narrative.flags['damir-space-tea'], true);
      assert.equal(d.state.narrative.routeLock, null);

      // Each S17 C90 answer is verified in S22 after the full real Eric
      // evening; this cannot be reduced to a string-only source assertion.
      if (evening !== 'eric') continue;
      d.advance('s18-intro');
      d.advance('s18-c90'); d.choose('s18-c90-choice', 'a'); d.advance('s18-c90-answer-a'); d.advance('s18-intro-middle');
      d.advance('s18-c91'); d.choose('s18-c91-choice', 'b'); d.advance('s18-c91-answer-b');
      d.advance('s18-intro-tail'); d.choose('s18-contact-choice', 'kiss');
      d.advance('s18-kiss'); d.advance('s18-common');
      d.choose('s18-payoff-dispatch-choice','k'); d.advance('s18-k');
      d.choose('s18-followup-choice', 'postcards'); d.advance('s18-postcards');
      d.advance('s22-intro');
      assert.equal(d.state.narrative.sceneId, 's22-s17-c90-echo-dispatch');
      const checkpointS22 = JSON.parse(JSON.stringify(d.state));
      d.choose('s22-s17-c90-echo-dispatch-choice',c);
      assert.equal(sourceText('s22-s17-c90-echo-' + c), sourceEcho[c === 'a' ? 1 : 2]);
      d.advance('s22-s17-c90-echo-' + c);
      assert.equal(d.state.narrative.sceneId, 's22-intro-tail');
      d.advance('s22-intro-tail');
      assert.equal(d.state.narrative.sceneId, 's22-weather-dispatch');
      assert.equal(d.state.narrative.flags['s17-evening-eric'], true);

      // Removing the flag from a NEW-format save without removing the
      // corresponding native action-log entry is tampering, not a legacy save.
      // Such a mismatch must remain rejected; older saves require a separate
      // migration procedure with authenticated/provenance-safe replay.
      const tampered = JSON.parse(JSON.stringify(checkpointS22));
      delete tampered.narrative.flags['s17-extra-c90-a'];
      delete tampered.narrative.flags['s17-extra-c90-b'];
      const forged = makeDriver(graph, catalog, tampered);
      assert.throws(() => forged.choose('s22-s17-c90-echo-dispatch-choice','legacy'),
        /inconsistent actionLog provenance or position/);
    }
});

test('S10/S11 extra choices exactly match authored source and preserve safety consent', () => {
  assert.doesNotThrow(() => defineNarrativeGraph(graphData));
  assert.doesNotThrow(() => defineNarrativeCatalog(catalogData));
  assert.equal(scene('s10-common').nextSceneId, 's11-intro');
  assert.equal(scene('s11-common-b').nextSceneId, 's12-intro');
  assert.equal(scene('s11-common-a-tail').beats.at(-1).choices.length, 3,
    'Existing canonical water safety choices were reduced or replaced');
  for (const sourceId of ['S10', 'S11']) {
    for (let index = 0; index < 2; index++) {
      const original = interactionBeats[sourceId][index];
      const id = sourceId.toLowerCase() + '-c' + (90 + index);
      const sceneNode = scene(id);
      assert.equal(sceneNode.beats[0].text.ru, original.question);
      assert.deepEqual(sceneNode.beats[1].choices.map(choice => choice.label.ru),
        original.options.map(option => option.label));
      assert.equal(sceneNode.beats[1].choices.length, 2);
      assert.ok(sceneNode.beats[1].choices.every(choice => !choice.effects?.length),
        id + ': author reflective choice must not invent route/economy state');
      const next = sourceId==='S10' ? (index===0?'s10-intro-middle':'s10-intro-tail') :
        id+'-resume';
      for (const option of original.options) {
        const answerId = id + '-answer-' + option.code.toLowerCase();
        assert.equal(sourceText(answerId), option.text, 'Original prose changed: ' + answerId);
        assert.equal(scene(answerId).nextSceneId, next);
      }
      for (const beatId of [
        id + '-prompt', id + '-choice', id + '-answer-a-01', id + '-answer-b-01'
      ]) {
        const actual = presentationData.beats[beatId];
        if (sourceId === 'S10') {
          const image = index === 0 ? 's10-vik-road-song' : 's10-vik-guesthouse-arrival';
          assert.equal(index === 0 ? actual?.[0]?.cg?.mediaId : actual?.[0]?.background,
            image, beatId + ': pinned original S10 art was lost');
        } else {
          // Restored exact pinned Reynisfjara original, not a borrowed S10 image.
          assert.equal(actual?.[0]?.background, 'reynisfjara-master', beatId + ': exact S11 beach setting');
          assert.equal(actual?.[0]?.cg, undefined, beatId + ': beach background must not be a fabricated CG');
        }
      }
    }
  }
});

test('S12/S13 original prompts, responses and source art remain exact', () => {
  assert.doesNotThrow(() => defineNarrativeGraph(graphData));
  assert.doesNotThrow(() => defineNarrativeCatalog(catalogData));
  const expected = [
    ['S12', [
      ['cg', 's12-vik-cafe-damir'], ['background', 's12-vik-street-day']]],
    ['S13', [
      ['background', 's13-skaftafell-visitor-parking'], ['cg', 's13-skaftafell-travelers']]],
  ];
  for (const [sceneId, media] of expected) {
    const original = interactionBeats[sceneId];
    assert.equal(original.length, 2);
    for (let index = 0; index < 2; index++) {
      const id = sceneId.toLowerCase() + '-c' + (90 + index);
      const node = scene(id);
      assert.equal(node.beats[0].text.ru, original[index].question);
      assert.equal(node.beats[1].type, 'choice');
      assert.deepEqual(node.beats[1].choices.map(c => c.label.ru),
        original[index].options.map(c => c.label));
      assert.ok(node.beats[1].choices.every(c => !c.effects?.length),
        'Unexpected paid or affinity choice '+ id);
      for (const option of original[index].options) {
        const answerId = id + '-answer-' + option.code.toLowerCase();
        assert.equal(sourceText(answerId), option.text);
        assert.equal(scene(answerId).nextSceneId,
          sceneId==='S13' && index===0 ? 's13-intro-tail' : id+'-resume');
      }
      const [kind, artId] = media[index];
      for (const beatId of [id + '-prompt', id + '-choice',
        id + '-answer-a-01', id + '-answer-b-01']) {
        const variant = presentationData.beats[beatId]?.[0];
        assert.equal(kind === 'cg' ? variant?.cg?.mediaId : variant?.background,
          artId, beatId + ': lost original art continuity');
      }
    }
  }
  for (const [sceneId, next] of Object.entries({
    's12-return-chocolate': 's13-intro', 's12-return-alone': 's13-intro',
    's13-return-chocolate': 's14-intro', 's13-return-alone': 's14-intro'
  })) {
    assert.equal(scene(sceneId).nextSceneId, next);
  }
  assert.equal(scene('s12-common-d').beats.at(-1).choices.length, 2);
  assert.equal(scene('s13-common-a-tail').beats.at(-1).choices.length, 2);
});

test('S14/S15 original questions, responses and admitted original art remain exact', () => {
  assert.doesNotThrow(() => defineNarrativeGraph(graphData));
  assert.doesNotThrow(() => defineNarrativeCatalog(catalogData));
  const groups = [
    ['S14', 's15-intro', [['cg', 's14-skaftafell-pace'], ['background', 's14-lagoon-road']]],
    ['S15', 's16-intro', [['cg', 's15-lagoon-nick-talk'], ['cg', 's15-lagoon-nick-talk']]],
  ];
  for (const [sourceId, next, illustrations] of groups) {
    assert.equal(interactionBeats[sourceId].length, 2);
    for (let i = 0; i < 2; i++) {
      const name = sourceId.toLowerCase() + '-c' + (90 + i);
      const authored = interactionBeats[sourceId][i], node = scene(name);
      assert.equal(node.beats[0].text.ru, authored.question);
      assert.equal(node.beats[1].type, 'choice');
      assert.deepEqual(node.beats[1].choices.map(c => c.label.ru), authored.options.map(o => o.label));
      assert.ok(node.beats[1].choices.every(c => !c.effects?.length),
        name + ': unexpected consent/route/economy state change');
      for (const option of authored.options) {
        const answer = name + '-answer-' + option.code.toLowerCase();
        assert.equal(sourceText(answer), option.text);
        assert.equal(scene(answer).nextSceneId,
          sourceId==='S14' ? (i===0?'s14-common-middle':'s14-common-tail') : name+'-resume');
      }
      const [kind, media] = illustrations[i];
      for (const beat of [name + '-prompt', name + '-choice',
        name + '-answer-a-01', name + '-answer-b-01']) {
        const visual = presentationData.beats[beat]?.[0];
        assert.equal(kind === 'cg' ? visual?.cg?.mediaId : visual?.background,
          media, beat + ': original art continuity failed');
      }
    }
  }
  for (const [id, next] of Object.entries({
    's14-gesture-walk': 's15-intro', 's14-gesture-photo': 's15-intro',
    's15-evening-walk': 's16-intro', 's15-evening-photo': 's16-intro',
  })) assert.equal(scene(id).nextSceneId, next);
  assert.equal(scene('s15-common-tail').beats.at(-1).choices.length, 3,
    'S15 original consent/privacy branching lost');
  assert.equal(scene('s14-common-tail').beats.at(-1).choices.length, 2);
});

test('S16/S17 original choices and S22 delayed echo keep canonical scene and image data', () => {
  assert.doesNotThrow(() => defineNarrativeGraph(graphData));
  assert.doesNotThrow(() => defineNarrativeCatalog(catalogData));
  for (const [sourceId, images] of [
    ['S16',['s16-guesthouse-help','s16-kitchen-soup']],
    ['S17',['s17-hofn-guesthouse','s17-hofn-guesthouse']],
  ]) {
    for (let i = 0; i < 2; i++) {
      const id = sourceId.toLowerCase() + '-c' + (90 + i);
      const authored = interactionBeats[sourceId][i];
      assert.equal(scene(id).beats[0].text.ru, authored.question);
      assert.deepEqual(scene(id).beats[1].choices.map(c => c.label.ru),
        authored.options.map(o => o.label));
      for (const option of authored.options) {
        const responseId = id + '-answer-' + option.code.toLowerCase();
        assert.equal(sourceText(responseId), option.text, responseId);
        assert.equal(scene(responseId).nextSceneId,
          sourceId==='S16' ? (i===0?'s16-intro-tail':'s16-c91-resume') : (i===0?'s17-intro-tail':'s17-c91-resume'));
      }
      if (sourceId === 'S17' && i === 0) {
        for (const opt of scene(id).beats[1].choices) {
          assert.deepEqual(opt.effects, [{
            op:'flag_set', id:'s17-extra-c90-' + opt.id, value:true
          }]);
        }
      } else assert.ok(scene(id).beats[1].choices.every(choice => !choice.effects?.length));
      for (const beat of [id+'-prompt', id+'-choice',id+'-answer-a-01',id+'-answer-b-01']) {
        assert.equal(presentationData.beats[beat]?.[0]?.cg?.mediaId,
          images[i], beat + ' original art mapping mismatch');
      }
    }
  }
  assert.equal(scene('s16-common').nextSceneId,'s17-intro');
  for (const suffix of ['a','b','c','d']) {
    assert.equal(scene('s17-group-' + suffix).nextSceneId,'s17-common-b');
  }
  assert.equal(scene('s22-intro').nextSceneId,'s22-s17-c90-echo-dispatch');
  assert.equal(scene('s22-s17-c90-echo-dispatch').beats[0].choices.length,3);
  const fallback = scene('s22-s17-c90-echo-dispatch').beats[0].choices
    .find(choice => choice.id === 'legacy');
  assert.equal(fallback.targetSceneId, 's22-intro-tail');
  assert.deepEqual(fallback.when, { not: { any: [
    { flag: 's17-extra-c90-a' }, { flag: 's17-extra-c90-b' },
  ] } });
  assert.equal(scene('s22-s17-c90-echo-a').nextSceneId,'s22-intro-tail');
  assert.equal(scene('s22-s17-c90-echo-b').nextSceneId,'s22-intro-tail');
  for (const suffix of ['a','b']) {
    assert.equal(sourceText('s22-s17-c90-echo-'+suffix),
      interactionEchoes.S22[0][suffix === 'a' ? 1 : 2]);
  }
  assert.equal(scene('s17-common-b').beats.at(-1).choices.length,4,
    'S17 canonical four-evening choice was replaced');
});
