import test from 'node:test';
import assert from 'node:assert/strict';
import { graphData, catalogData, presentationData } from '../game-studio/src/story.js';
import { graphData as canonicalGraph } from '../game/src/story.js';
import { interactionBeats, interactionEchoes } from '../game-studio/src/original-interactive-beats.js';
import {
  defineNarrativeGraph, defineNarrativeCatalog, createNarrativeState, createNarrativeRuntimeUpdate,
} from '../game-studio/assets/ludory-narrative.js';

const scene = id => graphData.scenes.find(item => item.id === id);
const textOf = id => scene(id).beats.filter(beat => beat.type === 'dialogue').map(beat => beat.text.ru).join('\n\n');

test('S65 and S03 recover four exact authored C90/C91 choices and original S03 delayed echo', () => {
  assert.doesNotThrow(() => defineNarrativeGraph(graphData));
  assert.equal(scene('s65-guesthouse').nextSceneId, 's65-c90');
  assert.equal(scene('s65-guesthouse').beats.length, 35);
  assert.equal(scene('s65-guesthouse-middle').beats.length, 35);
  assert.equal(scene('s65-guesthouse-tail').beats.length, 36);
  for (const id of ['s03-message', 's03-silence']) assert.equal(scene(id).nextSceneId, 's04-intro');
  for (const name of ['S65', 'S03']) for (let index = 0; index < 2; index++) {
    const original = interactionBeats[name][index];
    const id = name.toLowerCase() + '-c' + (90 + index);
    const prompt = scene(id).beats[0];
    const choice = scene(id).beats[1];
    assert.equal(prompt.text.ru, original.question, id);
    assert.equal(choice.type, 'choice', id);
    assert.deepEqual(choice.choices.map(item => item.label.ru), original.options.map(item => item.label), id);
    for (const option of original.options) {
      assert.equal(textOf(id + '-answer-' + option.code.toLowerCase()), option.text);
    }
  }
  const echo = interactionEchoes.S03.find(entry => entry[0] === 'S65-C90');
  assert.equal(textOf('s03-s65-c90-echo-a'), echo[1]);
  assert.equal(textOf('s03-s65-c90-echo-b'), echo[2]);
  const dispatch = scene('s03-s65-c90-echo-route').beats[0];
  assert.equal(dispatch.choices.length, 2);
  for(const code of ['a','b']) {
    assert.deepEqual(dispatch.choices.find(x=>x.id===code).when,{all:[
      {flag:'s65-extra-c90-'+code},{not:{flag:'s65-extra-c90-'+(code==='a'?'b':'a')}},
    ]});
    assert.equal(scene('s03-s65-c90-echo-'+code).nextSceneId,'s03-editorial-tail');
  }
  for (const id of ['s03-s65-c90-echo-dispatch', 's03-s65-c90-echo-a-01', 's03-s65-c90-echo-b-01']) {
    assert.equal(presentationData.beats[id][0].background, 'guesthouse-morning');
  }
});

test('[full] S65/S03 choices are playable for all combinations without disrupting canonical S03 choices', () => {
  const graph = defineNarrativeGraph(graphData);
  const catalog = defineNarrativeCatalog(catalogData);
  for (const s65first of ['a', 'b']) for (const s65second of ['a', 'b'])
    for (const s03first of ['a', 'b']) for (const s03second of ['a', 'b']) {
      const update = createNarrativeRuntimeUpdate({ graph, catalog });
      let state = { narrative: createNarrativeState(graph) };
      const send = action => update({
        deltaMs: 16,
        inputs: [{ schemaVersion: 1, type: 'pointer', action, phase: 'up', timestamp: 10, source: 'renderer' }],
        state, setState(next) { state = next; },
      });
      const advance = id => {
        assert.equal(state.narrative.sceneId, id, 'wrong scene before ' + id);
        for (const beat of scene(id).beats.filter(beat => beat.type === 'dialogue')) {
          send('narrative:next:' + beat.id);
        }
      };
      const choose = (beat, option) => send('narrative:choose:' + beat + ':' + option);
      advance('s01-airport');
      advance('s01-c90'); choose('s01-c90-choice', 'a'); advance('s01-c90-answer-a');
      advance('s01-airport-middle');
      advance('s01-c91'); choose('s01-c91-choice', 'a'); advance('s01-c91-answer-a');
      advance('s01-airport-tail'); choose('s01-seat-choice', 'front-eric');
      advance('s01-eric'); advance('s01-common');
      advance('s02-road'); choose('s02-c90-echo-route', 'a'); advance('s02-c90-echo-a');
      advance('s02-road-after-echo');
      advance('s02-c90'); choose('s02-c90-choice', 'a'); advance('s02-c90-answer-a');
      advance('s02-road-middle');
      advance('s02-c91'); choose('s02-c91-choice', 'a'); advance('s02-c91-answer-a');
      advance('s02-road-tail'); choose('s02-career-choice', 'people');
      advance('s02-people'); advance('s02-common');
      // Observe actual visited source paragraphs; generated prompts, responses
      // and the delayed echo never increment the canonical paragraph count.
      const sourceIds = new Set(canonicalGraph.scenes.flatMap(n=>n.beats.filter(b=>b.type==='dialogue').map(b=>b.id)));
      const positions={'s65-c90-prompt':35,'s65-c91-prompt':70,'s03-c90-prompt':28,'s03-c91-prompt':56};
      const counts={}, seen=[], heard=[];
      const options={
        's65-c90-choice':s65first,'s65-c91-choice':s65second,
        's03-c90-choice':s03first,'s03-c91-choice':s03second,
        's03-s65-c90-echo-dispatch':s65first,'s03-career-dispatch':'people',
        's03-seat-dispatch':'other','s03-after-pharmacy-choice':'message',
      };
      for(let step=0;step<350&&state.narrative.sceneId!=='s04-intro';step++){
        const b=scene(state.narrative.sceneId).beats[state.narrative.beatIndex];
        const prefix=b.id.split('-')[0];
        if(sourceIds.has(b.id))counts[prefix]=(counts[prefix]??0)+1;
        if(Object.hasOwn(positions,b.id)){
          assert.equal(counts[prefix],positions[b.id],b.id);seen.push(b.id);
        }
        if(b.id==='s03-s65-c90-echo-'+s65first+'-01'){
          assert.equal(counts.s03,1);heard.push(b.id);
        }
        if(b.id==='s65-c90-choice'){
          const before=JSON.parse(JSON.stringify(state));
          const alternative=s65first==='a'?'b':'a';
          choose(b.id,alternative);
          assert.equal(state.narrative.sceneId,'s65-c90-answer-'+alternative);
          assert.equal(state.narrative.flags['s65-extra-c90-'+alternative],true);
          send('narrative:back');
          // Compare the entire persisted state in the same representation.
          // Native runtime dictionaries intentionally have null prototypes.
          assert.deepEqual(JSON.parse(JSON.stringify(state)),before);
        }
        const before=JSON.stringify(state);
        if(b.type==='dialogue')send('narrative:next:'+b.id);
        else {assert.ok(options[b.id],b.id);choose(b.id,options[b.id]);}
        assert.notEqual(JSON.stringify(state),before,b.id);
        if(b.id==='s65-c90-choice')state=JSON.parse(JSON.stringify(state));
      }
      assert.deepEqual(seen,Object.keys(positions));
      assert.deepEqual(heard,['s03-s65-c90-echo-'+s65first+'-01']);
      assert.equal(state.narrative.flags['s65-extra-c90-'+s65first],true);
      assert.equal(counts.s65,106);assert.equal(counts.s03,85);
      assert.equal(state.narrative.sceneId, 's04-intro');
      assert.equal(state.narrative.routeLock, null);
      assert.equal(state.narrative.flags['s03-damir-message'], true);
    }
});
