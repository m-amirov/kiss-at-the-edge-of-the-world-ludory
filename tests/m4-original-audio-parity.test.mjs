import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createMusicDirector, musicCueForBeat, MUSIC_TRACKS } from '../game-studio/src/ui/music-director.js';
import { graphData } from '../game-studio/src/story.js';
const tick=()=>new Promise(r=>setImmediate(r));
function fixture({ogg=true,mp3=true,settings}={}){
 const instances=[],pending=[];let saved=settings??null;
 const storage={getItem:()=>saved,setItem:(key,value)=>{assert.equal(key,'kiss-at-the-edge-of-the-world:audio-settings:v1');saved=value}};
 const audioFactory=()=>{const a={paused:true,ended:false,currentTime:0,volume:0,playCalls:0,pauseCalls:0,
 canPlayType(type){return (type.includes('ogg')?ogg:mp3)?'probably':''},
 play(){this.playCalls++;return new Promise((resolve,reject)=>pending.push({a,resolve:()=>{a.paused=false;resolve()},reject}))},
 pause(){this.paused=true;this.pauseCalls++},removeAttribute(){},load(){}};instances.push(a);return a};
 const d=createMusicDirector({audioFactory,storage});
 return {d,instances,pending,saved:()=>JSON.parse(saved??'{}')};
}
test('exact original scene families map every restored beat, with original S49 fallback',()=>{
 const expected={s01:'main-theme',s02:'road',s65:'cafe',s04:'iceland-calm',s18:'romantic',s11:'tension',s16:'sad',s44:'ending',s49:'main-theme'};
 for(const [scene,cue] of Object.entries(expected))assert.equal(musicCueForBeat(scene+'-intro-01'),cue);
 for(const s of graphData.scenes)for(const b of s.beats){assert.equal(b.id.slice(0,3),s.id.slice(0,3));assert.ok(MUSIC_TRACKS[musicCueForBeat(b.id)],b.id);}
 assert.equal(Object.keys(MUSIC_TRACKS).length,8);
 assert.equal(MUSIC_TRACKS.ending.loopable,false);
 assert.ok(Object.entries(MUSIC_TRACKS).filter(([id])=>id!=='ending').every(([,track])=>track.loopable));
 assert.equal(musicCueForBeat('fixture-ending'),null);
});
test('menu and autoplay gate defer playback; same cue keeps position and does not restart',async()=>{
 const {d,instances,pending}=fixture();
 d.setCue('road');assert.equal(pending.length,0);
 d.unlock();assert.equal(pending.length,0);d.setBlocked('menu',false);assert.equal(pending.length,1);
 pending[0].resolve();await tick();const a=instances[0];assert.equal(a.paused,false);assert.equal(a.loop,true);
 a.currentTime=13;d.setCue('road');d.unlock();assert.equal(a.playCalls,1);assert.equal(a.currentTime,13);assert.equal(instances.length,1);
 d.setBlocked('menu',true);assert.equal(a.paused,true);d.setBlocked('menu',false);assert.equal(pending.length,2);pending[1].resolve();await tick();assert.equal(a.currentTime,13);
});
test('stale promise after rapid cue change or visibility/platform pause never produces overlapping music',async()=>{
 const {d,instances,pending}=fixture();d.setBlocked('menu',false);d.setCue('road');d.unlock();
 d.setCue('cafe');d.setCue('ending');assert.equal(pending.length,3);
 pending[2].resolve();pending[0].resolve();pending[1].resolve();await tick();
 assert.deepEqual(instances.map(a=>a.paused),[true,true,false]);assert.equal(instances[2].loop,false);
 d.pauseAll();d.setBlocked('visibility',true);d.resumeAll();assert.equal(instances[2].paused,true);
 d.setBlocked('visibility',false);assert.equal(pending.length,4);d.setBlocked('focus',true);pending[3].resolve();await tick();
 assert.equal(instances[2].paused,true);
 d.setBlocked('focus',false);assert.equal(pending.length,5);pending[4].resolve();await tick();assert.equal(instances[2].paused,false);
 instances[2].ended=true;instances[2].paused=true;d.unlock();d.setCue('ending');assert.equal(pending.length,5);
 d.dispose();assert.equal(instances[2].paused,true);
});
test('muting and volume persist independently of lifecycle gates; fallback uses existing MP3 derivative',async()=>{
 const {d,instances,pending,saved}=fixture({ogg:false,settings:JSON.stringify({volume:0.4,muted:true})});
 d.setCue('main-theme');d.setBlocked('menu',false);d.unlock();assert.equal(pending.length,1);
 const a=instances[0];assert.match(a.src,/main-theme\.mp3$/);assert.equal(a.volume,0);assert.equal(d.getState().muted,true);
 d.setMuted(false);assert.equal(a.volume,0.4);d.setVolume(0.7);assert.equal(a.volume,0.7);assert.deepEqual(saved(),{volume:0.7,muted:false});
 pending[0].reject(new Error('autoplay'));await tick();d.unlock();assert.equal(pending.length,2);
 d.pauseAll();pending[1].resolve();await tick();assert.equal(a.paused,true);
});
test('unsupported codecs leave the novel usable without a media request',()=>{
 const {d,pending,instances}=fixture({ogg:false,mp3:false});d.setCue('road');d.setBlocked('menu',false);d.unlock();assert.equal(pending.length,0);assert.equal(instances[0].src,undefined);assert.equal(d.getState().unsupported,true);
});

test('all 8 source OGG tracks are byte-identical to the pinned original and fallbacks are documented',()=>{
 const proof=JSON.parse(readFileSync(new URL('../docs/migration/r03-original-audio-assets.json',import.meta.url)));
 assert.equal(proof.originalProvenanceCommit,'74a9f3e82f3e15f746ba803cc528b6804d7c5b57');
 const expected=['8b8d82236a89ebe5506ba7d6458ef72e09a66ac88671f3b968fa8cf81f266b4f','a1b9859be4192f47f0c78b30bd4aa6650bc9348787bf1aa87b798d8493e8e160','520bb76925ddaaccbc8bc3e9924924ceff3f7bf3b097768d77372f8e85c6e58b','b71467ac89012eaa13077aff09276c328bec804d5def1af1d263b0b4020406a2','806561a239df784c38ec7d6462af6a12eaf2b7d11e49933aeb0a1cb204da1d58','79116d5f5b1158e0c5c9b61985068768fddb6b983384e2ea2ace092503e2a0a3','1b89bea3e219e43df8f81ea22afe647273caa1b203c6a9fda6cd3930ae14b191','9562ebec3527d252f85e599bfa465a8791e7652dd5d699cf1a601bf3d659aae3'];
 assert.equal(proof.tracks.length,8);
 assert.equal(Object.keys(proof.originalSceneCueMap).length,66);
 for(const [scene,cue] of Object.entries(proof.originalSceneCueMap))assert.equal(musicCueForBeat(scene+'-fixture'),cue,scene);
 proof.tracks.forEach(({original,fallback,cueId,loopable},i)=>{
  assert.equal(original.sha256,expected[i]);assert.equal(fallback.sourceSha256,original.sha256);assert.equal(loopable,MUSIC_TRACKS[cueId].loopable);
  for(const entry of [original,fallback]){const data=readFileSync(new URL('../game-studio/'+entry.path,import.meta.url));assert.equal(data.length,entry.size);assert.equal(createHash('sha256').update(data).digest('hex'),entry.sha256)}
 });
});