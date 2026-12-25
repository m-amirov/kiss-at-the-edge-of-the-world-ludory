import test from 'node:test';
import assert from 'node:assert/strict';
import {graphData,presentationData} from '../game-studio/src/story.js';
import {firstEpisodeQualityProfile} from '../tools/first-episode-quality-profile.mjs';
test('the first-episode quality profile includes every branch through S05, every variant and every responsive asset',async()=>{
 const p=await firstEpisodeQualityProfile(new URL('../game-studio/',import.meta.url));
 assert.equal(p.reachableScenes,84);
 assert.equal(p.reachableBeats,531);
 assert.deepEqual(p.boundaries,['s05-intro']);
 assert.equal(p.unmappedBeats,0);
 assert.ok(p.requiredHighQuality.length>=90);
 for(const id of ['s01-alice-eric-front-seat','s01-alice-nick-back-seat','s01-alice-damir-back-seat','s03-alice-editor-morning-call','s03-alice-career-notebook','s02-alice-route-map-in-van']){
   assert.ok(p.mediaIds.includes(id),id);
   for(const name of ['assets/vis-'+id+'.png','assets/vis-'+id+'-portrait.png'])assert.ok(p.requiredHighQuality.some(a=>a.path===name),name);
 }
 assert.ok(p.requiredHighQuality.some(a=>a.path==='assets/vis-s01-road-trip-van-interior.webp'),'original WebP also protected');
 assert.equal(new Set(p.requiredHighQuality.map(a=>a.path)).size,p.requiredHighQuality.length);
 assert.ok(p.requiredHighQuality.every(a=>/^[a-f0-9]{64}$/.test(a.sha256)));
 assert.ok(p.mediaIds.every(id=>presentationData.media[id]));assert.ok(graphData.scenes.some(s=>s.id==='s05-intro'));
});

// Intentional establishing shots and quiet recollections alone may use the
// landscape; no human dialogue or visible choice may silently fall back to it.
test('first episode contains no accidental background-only dialogue/choice variants',()=>{
 const allowed=new Set([
  's01-common-01', // rainy road establishing image
  's02-road-01', // brief silence and windshield wipers
  's02-c90-echo-route','s02-c90-echo-a-01','s02-c90-echo-b-01', // technical continue + internal recollection
  's03-editorial-01','s03-editorial-02', // explicitly empty room and coffee jar
  's03-s65-c90-echo-dispatch','s03-s65-c90-echo-a-01','s03-s65-c90-echo-b-01', // internal recollection
  's04-intro-05' // Þingvellir establishing shot before character conversation
 ]);
 const found=new Set();
 for(const scene of graphData.scenes.filter(s=>/^(s01|s02|s03|s04|s65)(?:-|$)/.test(s.id)))for(const beat of scene.beats){
  const variants=presentationData.beats[beat.id];assert.ok(variants?.length,beat.id);
  if(variants.some(v=>!v.cg&&!v.portraits?.length)){assert.ok(allowed.has(beat.id),beat.id);found.add(beat.id);}
 }
 assert.deepEqual([...found].sort(),[...allowed].sort());
});
