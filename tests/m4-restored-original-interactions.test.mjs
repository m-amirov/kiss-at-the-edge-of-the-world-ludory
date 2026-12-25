import { canonicalRuProjection } from './helpers/canonical-scene-preservation.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { graphData, catalogData, presentationData } from '../game-studio/src/story.js';
import { graphData as canonicalGraph } from '../game/src/story.js';
import { interactionBeats, interactionEchoes } from '../game-studio/src/original-interactive-beats.js';
import { defineNarrativeGraph, defineNarrativeCatalog, createNarrativeState, createNarrativeRuntimeUpdate } from '../game-studio/assets/ludory-narrative.js';

const nodes = new Map(graphData.scenes.map(s => [s.id,s]));
const scene = id => nodes.get(id);
const prose = id => scene(id).beats.filter(b=>b.type==='dialogue').map(b=>b.text.ru).join('\n\n');
const sourceIds = new Set(canonicalGraph.scenes.flatMap(n=>n.beats.filter(b=>b.type==='dialogue').map(b=>b.id)));
const positions = {'s01-c90-prompt':16,'s01-c91-prompt':32,'s02-c90-prompt':21,'s02-c91-prompt':43};
const other = code => code==='a'?'b':'a';
const seats = {'front-eric':['eric',48], 'back-nick':['nick',48], 'back-damir':['damir',47]};
const careers = {'people':65,'place':67,'own-choice':70};

test('S01/S02 preserve the four original questions, options, responses, native choice effects and art context', () => {
  assert.equal(graphData.startSceneId,'s01-airport');
  assert.equal(scene('s01-common').nextSceneId,'s02-road');
  assert.equal(scene('s02-common').nextSceneId,'s65-guesthouse');
  for(const name of ['S01','S02']) {
    assert.equal(interactionBeats[name].length,2);
    for(const [index,source] of interactionBeats[name].entries()){
      const id=name.toLowerCase()+'-c'+(90+index), choice=scene(id).beats.at(-1);
      const art=name==='S01'?(index===0?'s01-alice-nick-suitcase-off-belt':'s01-four-friends-damir-coffee-reunion'):index===0?'s02-damir-appointment-in-van':'s02-group-interview-at-cafe';
      const assertArt=beat=>assert.equal(presentationData.beats[beat.id][0].cg?.mediaId,art);
      assert.equal(scene(id).beats[0].text.ru,source.question);
      assert.equal(choice.type,'choice');
      assert.deepEqual(choice.choices.map(o=>o.label.ru),source.options.map(o=>o.label));
      for(const option of source.options) {
        const code=option.code.toLowerCase(),answer=id+'-answer-'+code;
        assert.equal(prose(answer),option.text);
        const actual=choice.choices.find(o=>o.id===code);
        assert.equal(actual.targetSceneId,answer);
        assert.deepEqual(actual.effects,index===0?[{op:'flag_set',id:name.toLowerCase()+'-extra-c90-'+code,value:true}]:undefined);
        for(const beat of scene(answer).beats)assertArt(beat);
      }
      for(const beat of scene(id).beats)assertArt(beat);
    }
  }
  assert.deepEqual(canonicalRuProjection(scene('s01-airport-tail').beats.at(-1)),canonicalGraph.scenes.find(n=>n.id==='s01-airport').beats.at(-1));
  assert.deepEqual(canonicalRuProjection(scene('s02-road-tail').beats.at(-1)),canonicalGraph.scenes.find(n=>n.id==='s02-road').beats.at(-1));
  assert.doesNotThrow(()=>defineNarrativeGraph(graphData));
  assert.doesNotThrow(()=>defineNarrativeCatalog(catalogData));
});

test('both echoes retain authored text, exclusive selected flags and the exact after-paragraph-one resumes',()=>{
  for(const [from,to,dispatch,answer,tail] of [
    ['s01','s02','s02-c90-echo','s02-c90-echo','s02-road-after-echo'],
    ['s02','s41','s41-c90-echo-route','s41-c90-echo','s41-intro-after-echo'],
  ]){
    const [,a,b]=interactionEchoes[to.toUpperCase()].find(([id])=>id===from.toUpperCase()+'-C90');
    const choices=scene(dispatch).beats[0].choices;
    assert.equal(choices.length,to==='s41'?3:2);
    for(const [code,expected] of [['a',a],['b',b]]){
      const o=choices.find(o=>o.id===code);
      assert.equal(prose(answer+'-'+code),expected);
      assert.equal(scene(answer+'-'+code).nextSceneId,tail);
      assert.equal(o.targetSceneId,answer+'-'+code);
      assert.deepEqual(o.when,{all:[{flag:from+'-extra-c90-'+code},{not:{flag:from+'-extra-c90-'+other(code)}}]});
    }
    if(to==='s41'){
      const legacy=choices.find(o=>o.id==='legacy');
      // Previously supported missing-choice state only; cannot bypass either selected answer.
      assert.deepEqual(legacy.when,{not:{any:[{flag:'s02-extra-c90-a'},{flag:'s02-extra-c90-b'}]}});
      assert.equal(legacy.targetSceneId,tail);
    }
  }
  assert.equal(scene('s02-road').beats.length,1);
  assert.equal(scene('s02-road').nextSceneId,'s02-c90-echo');
  assert.equal(scene('s60-common').nextSceneId,'s41-intro');
  assert.equal(scene('s41-intro').beats.length,1);
  assert.equal(scene('s41-intro').nextSceneId,'s41-c90-echo-route');
  assert.equal(scene('s41-intro-after-echo').beats.length,4);
  assert.equal(scene('s41-intro-after-echo').nextSceneId,'s41-c90');
  for(const id of ['s02-c90-echo-route','s02-c90-echo-a-01','s02-c90-echo-b-01']) {
    assert.equal(presentationData.beats[id][0].background,'s01-road-trip-van-interior');
  }
});

test('all 16 additional-choice permutations and all nine canonical seat/career pairs visit exact paragraph positions',()=>{
  const graph=defineNarrativeGraph(graphData),catalog=defineNarrativeCatalog(catalogData);
  // Independent binary choices all precede the canonical branches. Cover the
  // complete binary matrix plus every canonical seat/career pair, without
  // multiplying already-covered independent branches into 144 slow replays.
  const cases=[];
  for(const s01first of ['a','b'])for(const s01second of ['a','b'])
    for(const s02first of ['a','b'])for(const s02second of ['a','b'])
      cases.push([s01first,s01second,s02first,s02second,'front-eric','people']);
  for(const seat of Object.keys(seats))for(const career of Object.keys(careers)){
    if(seat!=='front-eric'||career!=='people')cases.push(['a','b','b','a',seat,career]);
  }
  let traversals=0;
  for(const [s01first,s01second,s02first,s02second,seat,career] of cases){
        const [seatFlag,seatCount]=seats[seat],careerCount=careers[career];
        const update=createNarrativeRuntimeUpdate({graph,catalog});
        let state={narrative:createNarrativeState(graph)};
        const send=action=>update({deltaMs:16,inputs:[{
          schemaVersion:1,type:'pointer',action,phase:'up',timestamp:10,source:'renderer',
        }],state,setState(next){state=next;}});
        const choose=(id,code)=>send('narrative:choose:'+id+':'+code);
        const options={'s01-c90-choice':s01first,'s01-c91-choice':s01second,
          's02-c90-choice':s02first,'s02-c91-choice':s02second,
          's01-seat-choice':seat,'s02-career-choice':career,'s02-c90-echo-route':s01first};
        const counts={},seen=[],heard=[],sourceVisited=new Set();
        for(let step=0;step<220&&state.narrative.sceneId!=='s65-guesthouse';step++){
          const b=scene(state.narrative.sceneId).beats[state.narrative.beatIndex], prefix=b.id.slice(0,3);
          if(sourceIds.has(b.id)){
            assert.ok(!sourceVisited.has(b.id),'duplicate canonical paragraph '+b.id);
            sourceVisited.add(b.id);counts[prefix]=(counts[prefix]??0)+1;
          }
          if(Object.hasOwn(positions,b.id)){
            assert.equal(counts[prefix],positions[b.id],b.id);seen.push(b.id);
          }
          if(/^s02-c90-echo-[ab]-01$/.test(b.id)){
            assert.equal(counts.s02,1);heard.push(b.id);
          }
          if(b.id==='s01-c90-choice'||b.id==='s02-c90-choice'){
            const before=JSON.parse(JSON.stringify(state)),alternate=other(options[b.id]);
            choose(b.id,alternate);
            assert.equal(state.narrative.sceneId,b.id.replace(/-choice$/,'-answer-'+alternate));
            assert.equal(state.narrative.flags[prefix+'-extra-c90-'+alternate],true);
            send('narrative:back');
            assert.deepEqual(JSON.parse(JSON.stringify(state)),before);
          }
          if(b.id==='s02-c90-echo-route'){
            const before=JSON.stringify(state);choose(b.id,other(s01first));
            assert.equal(JSON.stringify(state),before,'wrong echo accepted');
          }
          const before=JSON.stringify(state);
          if(b.type==='dialogue')send('narrative:next:'+b.id);
          else {assert.ok(options[b.id],b.id);choose(b.id,options[b.id]);}
          assert.notEqual(JSON.stringify(state),before,b.id);
          if(b.id==='s01-c90-choice'||b.id==='s02-c90-choice')state=JSON.parse(JSON.stringify(state));
        }
        assert.equal(state.narrative.sceneId,'s65-guesthouse');
        assert.equal(state.narrative.routeLock,null);
        assert.deepEqual(seen,Object.keys(positions));
        assert.deepEqual(heard,['s02-c90-echo-'+s01first+'-01']);
        assert.deepEqual(counts,{s01:seatCount,s02:careerCount});
        for(const [id,code] of [['s01',s01first],['s02',s02first]]){
          assert.equal(state.narrative.flags[id+'-extra-c90-'+code],true);
          assert.equal(state.narrative.flags[id+'-extra-c90-'+other(code)],undefined);
        }
        assert.equal(state.narrative.flags['s01-seat-'+seatFlag],true);
        assert.equal(state.narrative.flags['career-thesis-'+career],true);
        for(const [beatId,optionId] of Object.entries(options)){
          const actions=state.narrative.actionLog.filter(a=>a.beatId===beatId);
          assert.equal(actions.length,1,beatId);assert.equal(actions[0].optionId,optionId,beatId);
        }
        traversals++;
      }
  assert.equal(traversals,24);
});
