import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import { wrapNarrativeStorage, attachNarrativeAutosave } from '../game-studio/src/ui/autosave.js';
const game={id:'kiss-at-the-edge-of-the-world',version:'0.1.0'}, key=game.id+':narrative-demo';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function memory(){const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k), entries:()=>[...m]};}
function record(n){const snapshot={gameId:game.id,gameVersion:game.version,schemaVersion:1,state:{narrative:{actionLog:[n],beatIndex:n,sceneId:'s01'}}};return {formatVersion:1,savedAt:new Date(1760000000000+n*1000).toISOString(),snapshot,snapshotSha256:createHash('sha256').update(JSON.stringify(snapshot)).digest('hex')};}
function cloudStore(initial=null){let value=initial,writes=[];return {load:async()=>structuredClone(value),save:async(k,v)=>{writes.push(structuredClone(v));value=structuredClone(v)},clear:async()=>{value=null},writes,remote:()=>value,setRemote:v=>value=v};}
const opts=(cloud,localStorage,id='player-a')=>({cloud,game,localStorage,getIdentity:async()=>id,minCloudIntervalMs:40});
test('immediate local checkpoint recovers latest same-player progress while cloud writes are coalesced',async()=>{
 const local=memory(),cloud=cloudStore();const s=wrapNarrativeStorage(opts(cloud,local));assert.equal(await s.load(key),null);
 await s.save(key,record(1));await s.save(key,record(2));await s.save(key,record(3));assert.ok(cloud.writes.length<=1,'rapid accepted progression cannot flood SDK');
 const reload=wrapNarrativeStorage(opts(cloud,local));assert.equal((await reload.load(key)).snapshot.state.narrative.beatIndex,3);await reload.dispose();await s.flushCloud(key);assert.equal(cloud.remote().snapshot.state.narrative.beatIndex,3);assert.ok(cloud.writes.length<=2);await s.dispose();
});
test('local shadow is player-scoped and does not overwrite changed remote lineage',async()=>{
 const local=memory(),cloud=cloudStore(record(1));const s=wrapNarrativeStorage(opts(cloud,local));await s.load(key);await s.save(key,record(2));await s.save(key,record(3));await s.dispose();
 cloud.setRemote(record(9));const other=wrapNarrativeStorage(opts(cloud,local,'player-b'));assert.equal((await other.load(key)).snapshot.state.narrative.beatIndex,9);await other.dispose();const reload=wrapNarrativeStorage(opts(cloud,local));assert.equal((await reload.load(key)).snapshot.state.narrative.beatIndex,9);await reload.dispose();
});
test('explicit clear cancels queued writes and cannot resurrect local progress',async()=>{
 const local=memory(),cloud=cloudStore();const s=wrapNarrativeStorage(opts(cloud,local));await s.load(key);await s.save(key,record(1));await s.save(key,record(2));await s.clear(key);await sleep(85);assert.equal(cloud.remote(),null);const reload=wrapNarrativeStorage(opts(cloud,local));assert.equal(await reload.load(key),null);await reload.dispose();await s.dispose();
});
test('cloud load errors propagate, never recover unknown cloud or write over it',async()=>{
 const local=memory(),cloud=cloudStore(record(1));const s=wrapNarrativeStorage(opts(cloud,local));await s.load(key);await s.save(key,record(2));await s.dispose();cloud.load=async()=>{throw Error('offline')};const reload=wrapNarrativeStorage(opts(cloud,local));await assert.rejects(reload.load(key),/offline/);await reload.dispose();
});
test('without verified identity, no local data is used; cloud writes are serialized and rate-limited',async()=>{
 const local=memory(),cloud=cloudStore();const s=wrapNarrativeStorage({...opts(cloud,local),getIdentity:async()=>null,minCloudIntervalMs:25});await s.load(key);await s.save(key,record(1));const p=s.save(key,record(2));assert.equal(local.entries().length,0);await p;assert.equal(cloud.writes.length,2);await s.dispose();
});
test('controller saves accepted committed state changes, never menu or initial restore; manual save flushes, restart drains',async()=>{
 let n=1,updates=0,flushes=0,observerCallback;const root={};const Observer=class{constructor(cb){observerCallback=cb} observe(){}disconnect(){}};const doc={querySelector:s=>s==='#game'?root:null,defaultView:{MutationObserver:Observer},addEventListener(){},removeEventListener(){}};
 const host={getStatus:()=> 'RUNNING',getSnapshot:()=>({state:{narrative:{sceneId:'s01',beatIndex:n,actionLog:[n]}}}),save:async()=>{updates++}};const c=attachNarrativeAutosave({host,saveKey:key,storage:{flushCloud:async()=>flushes++},document:doc,onSaved(){},onSaveFailed(){},minIntervalMs:0});
 observerCallback();await sleep(0);assert.equal(updates,0);n=2;observerCallback();await sleep(0);assert.equal(updates,1);observerCallback();await sleep(0);assert.equal(updates,1);n=3;observerCallback();await c.manualSave();assert.equal(flushes,1);await c.beforeRestart();n=4;observerCallback();await sleep(0);assert.ok(updates<=3,'no save after explicit reset begins');await c.dispose();
});

test('cloud failure keeps authenticated local checkpoint and explicit manual flush retries',async()=>{
 const local=memory(),cloud=cloudStore();let fail=true;const original=cloud.save;cloud.save=async(k,v)=>{if(fail)throw Error('offline');await original(k,v)};
 const s=wrapNarrativeStorage(opts(cloud,local));await s.load(key);await s.save(key,record(1));await sleep(0);assert.equal(cloud.remote(),null);
 const reload=wrapNarrativeStorage(opts(cloud,local));assert.equal((await reload.load(key)).snapshot.state.narrative.beatIndex,1);await reload.dispose();
 fail=false;await s.flushCloud(key);assert.equal(cloud.remote().snapshot.state.narrative.beatIndex,1);await s.dispose();
});
test('corrupt local checkpoint is never chosen instead of valid cloud',async()=>{
 const local=memory(),cloud=cloudStore(record(1));const s=wrapNarrativeStorage(opts(cloud,local));await s.load(key);await s.save(key,record(2));await s.dispose();
 const entry=local.entries()[0];const corrupted=JSON.parse(entry[1]);corrupted.record.snapshot.state.narrative.beatIndex=99;local.setItem(entry[0],JSON.stringify(corrupted));
 cloud.setRemote(record(1));const reload=wrapNarrativeStorage(opts(cloud,local));assert.equal((await reload.load(key)).snapshot.state.narrative.beatIndex,1);await reload.dispose();
});
test('failed local deletion prevents explicit remote clear and preserves old progress',async()=>{
 const local=memory(),cloud=cloudStore();const s=wrapNarrativeStorage(opts(cloud,local));await s.load(key);await s.save(key,record(1));await s.flushCloud(key);local.removeItem=()=>{throw Error('local blocked')};await assert.rejects(s.clear(key),/local blocked/);assert.equal(cloud.remote().snapshot.state.narrative.beatIndex,1);await s.dispose();
});

test('manual save retries failed preceding automatic save and serializes repeated requests',async()=>{
 let n=1,calls=0,flushes=0,callback,rejectAuto;
 const doc={querySelector:()=>({}),defaultView:{MutationObserver:class{constructor(cb){callback=cb} observe(){}disconnect(){}}}};
 const host={getSnapshot:()=>({state:{narrative:{sceneId:'s01',beatIndex:n,actionLog:[n]}}}),save:async()=>{calls++;if(calls===1)await new Promise((_,reject)=>{rejectAuto=reject});}};
 const c=attachNarrativeAutosave({host,saveKey:key,storage:{flushCloud:async()=>flushes++},document:doc,minIntervalMs:0});
 n=2;callback();await sleep(0);assert.equal(calls,1);
 const manual=c.manualSave(),repeated=c.manualSave();n=3;callback();rejectAuto(Error('first save failed'));
 await Promise.all([manual,repeated]);assert.equal(flushes,1);assert.equal(calls,2);await c.dispose();
});
