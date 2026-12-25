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
