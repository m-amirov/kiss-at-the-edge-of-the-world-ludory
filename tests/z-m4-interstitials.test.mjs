import test from 'node:test';
import assert from 'node:assert/strict';
import { createInterstitialPolicy, installNarrativeInterstitials, INTERSTITIAL_BOUNDARIES } from '../game-studio/src/ui/interstitials.js';
import { graphData } from '../game-studio/src/story.js';

const minute = 60_000;
const pos = (sceneId, actionCount, beatIndex = 0) => ({sceneId,actionCount,beatIndex});
function fixture(storage) {
  let time=0;
  const policy=createInterstitialPolicy({now:()=>time, storage});
  return {policy, time(n){time=n*minute;}, enter(from,to,{visible=true,forward=true,beatIndex=0}={}){
    return policy.consider({previous:pos(from,20,1),current:pos(to,forward?21:19,beatIndex),visible});
  }};
}
test('all placements are actual authored scene entry points; nine distinct episode breaks',()=>{
 const scenes=new Map(graphData.scenes.map(s=>[s.id,s]));
 assert.equal(new Set(Object.values(INTERSTITIAL_BOUNDARIES).filter(x=>x.startsWith('episode-'))).size,9);
 for(const id of Object.keys(INTERSTITIAL_BOUNDARIES)) {assert.ok(scenes.has(id),id);assert.equal(scenes.get(id).beats[0].type,'dialogue',id);}
});
test('only forward transitions at selected chapter entries, no launch, menu, restore, or back ads',()=>{
 const f=fixture();f.time(10);
 assert.equal(f.enter('s04-common','s04-common'),null);
 assert.equal(f.enter('s04-after-message','s05-intro',{forward:false}),null);
 assert.equal(f.enter('s04-after-message','s05-intro',{beatIndex:1}),null);
 assert.equal(f.enter('s03-message','s04-intro'),null);
 assert.equal(f.enter('s04-after-message','s05-intro',{visible:false}),null);
 assert.equal(f.enter('s04-after-silence','s05-intro'),null,'no retroactive ad on replay of missed boundary');
 assert.equal(f.enter('s06-music','s07-intro'),'break-07');
});
test('first five minutes protected; cooldown and two attempts per rolling fifteen minutes, even no-fill',()=>{
 const f=fixture();f.time(4);assert.equal(f.enter('s04-after-message','s05-intro'),null);
 f.time(5);assert.equal(f.enter('s06-music','s07-intro'),'break-07');
 f.time(7);assert.equal(f.enter('s66-common-b','s09-intro'),null);
 f.time(10);assert.equal(f.enter('s09-common-b','s10-intro'),'break-10');
 f.time(15);assert.equal(f.enter('s12-return-alone','s13-intro'),null);
 f.time(20);assert.equal(f.enter('s15-evening-walk','s16-intro'),'break-16');
});
test('boundary groups are one-time, including branching chapter eight, reload and errors',()=>{
 const map=new Map();const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
 const f=fixture(storage);f.time(6);assert.equal(f.enter('s49-callback-a','s32-intro'),'episode-08');
 f.time(20);assert.equal(f.enter('s32-status-dispatch','s35-intro'),null);
 const g=fixture(storage);g.time(30);assert.equal(g.enter('s52-callback-b','s33-intro'),null);
 assert.equal(g.enter('s55-callback-a','s34-intro'),null);
 assert.equal(g.enter('s63-c2-a','s36-intro'),'episode-09');
});
test('installer refuses missing SDK capability, no document required',()=>{
 assert.doesNotThrow(()=>installNarrativeInterstitials({document:null})());
});

test('installer only requests after matching committed reader input; never on restoration, Back, rerender or hidden menu',async()=>{
 let t=0,scene='s04-after-message',id='old',count=20,index=0,last=null,callback,capture,requests=0,finish;
 let connected=true,status='RUNNING';const panel={dataset:{beatId:id}};
 const root={inert:false,querySelector:()=>panel,addEventListener:(name,fn)=>{capture=fn;},removeEventListener:()=>{capture=null;}};
 const doc={hidden:false,querySelector:()=>root,defaultView:{MutationObserver:class{constructor(fn){callback=fn;}observe(){}disconnect(){connected=false;}}}};
 const host={getStatus:()=>status,getSnapshot:()=>({state:{narrative:{sceneId:scene,beatIndex:index,actionLog:[...Array(count-1).fill({}),last]}}})};
 const clean=installNarrativeInterstitials({host,document:doc,now:()=>t,showFullscreen:()=>{requests++;return new Promise(r=>{finish=r;});}});
 function click(type='next',beat=id,option){capture({target:{closest:()=>({disabled:false,dataset:{action:`narrative:${type}:${beat}${option?':'+option:''}`}})}});}
 function render(to,newId,{delta=1,type='next',option,beat=id}={}){scene=to;count+=delta;last={type,beatId:beat,optionId:option};id=newId;panel.dataset.beatId=id;callback();}
 t=6*minute;render('s05-intro','s05-intro-01');assert.equal(requests,0,'restoration without input');
 click();render('s06-music','s06-music-01');assert.equal(requests,0);
 click();render('s07-intro','s07-intro-01');assert.equal(requests,1);callback();assert.equal(requests,1);
 t=12*minute;click();render('s09-intro','s09-intro-01');assert.equal(requests,1,'no concurrent ads');finish();await new Promise(r=>setImmediate(r));
 t=20*minute;click('back');render('s10-intro','s10-intro-01',{delta:-1,type:'back'});assert.equal(requests,1);
 root.inert=true;click();render('s13-intro','s13-intro-01');assert.equal(requests,1);root.inert=false;
 click('choose',id,'a');render('s16-intro','s16-intro-01',{type:'choose',option:'b'});assert.equal(requests,1);
 click('choose',id,'a');render('s17-intro','s17-intro-01',{type:'choose',option:'a'});assert.equal(requests,2);
 clean();assert.equal(connected,false);assert.equal(capture,null);finish();
});
