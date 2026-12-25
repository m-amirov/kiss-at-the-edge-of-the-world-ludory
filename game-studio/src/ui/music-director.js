/* Author-owned soundtrack playback using the preserved October tracks.
 * No generated music, runtime downloads or changes to narrative state. */
const SETTINGS_KEY = 'kiss-at-the-edge-of-the-world:audio-settings:v1';
export const MUSIC_TRACKS = Object.freeze({
  'main-theme': Object.freeze({ ogg: new URL('../../assets/audio/music/main-theme.ogg', import.meta.url).href, mp3: new URL('../../assets/audio/music/main-theme.mp3', import.meta.url).href, loopable: true }),
  'road': Object.freeze({ ogg: new URL('../../assets/audio/music/road.ogg', import.meta.url).href, mp3: new URL('../../assets/audio/music/road.mp3', import.meta.url).href, loopable: true }),
  'cafe': Object.freeze({ ogg: new URL('../../assets/audio/music/cafe.ogg', import.meta.url).href, mp3: new URL('../../assets/audio/music/cafe.mp3', import.meta.url).href, loopable: true }),
  'iceland-calm': Object.freeze({ ogg: new URL('../../assets/audio/music/iceland-calm.ogg', import.meta.url).href, mp3: new URL('../../assets/audio/music/iceland-calm.mp3', import.meta.url).href, loopable: true }),
  'romantic': Object.freeze({ ogg: new URL('../../assets/audio/music/romantic.ogg', import.meta.url).href, mp3: new URL('../../assets/audio/music/romantic.mp3', import.meta.url).href, loopable: true }),
  'tension': Object.freeze({ ogg: new URL('../../assets/audio/music/tension.ogg', import.meta.url).href, mp3: new URL('../../assets/audio/music/tension.mp3', import.meta.url).href, loopable: true }),
  'sad': Object.freeze({ ogg: new URL('../../assets/audio/music/sad.ogg', import.meta.url).href, mp3: new URL('../../assets/audio/music/sad.mp3', import.meta.url).href, loopable: true }),
  'ending': Object.freeze({ ogg: new URL('../../assets/audio/music/ending.ogg', import.meta.url).href, mp3: new URL('../../assets/audio/music/ending.mp3', import.meta.url).href, loopable: false }),
});
// Exact original musicCueBySceneId assignment; S08, S49 and S56 deliberately falls back to main-theme.
const FAMILIES=Object.freeze({
 'main-theme':['s01','s03','s08','s41','s49','s56'],
 road:['s02','s05','s10','s22','s36'],
 cafe:['s65','s07','s12','s17','s20','s51','s58'],
 'iceland-calm':['s04','s06','s09','s13','s14','s15','s23','s24','s27','s28','s50','s53','s57','s62','s63','s64','s66'],
 romantic:['s18','s19','s29','s30','s38','s39','s42'],
 tension:['s11','s21','s25','s26','s32','s33','s34','s35','s37','s40','s43'],
 sad:['s16','s31','s52','s54','s55','s59','s60','s61'],
 ending:['s44','s45','s46','s47','s48'],
});
const CUES=new Map(Object.entries(FAMILIES).flatMap(([cue,scenes])=>scenes.map(scene=>[scene,cue])));
export function musicCueForBeat(beatId){return typeof beatId==='string'&&/^s\d\d-/.test(beatId)?CUES.get(beatId.slice(0,3))??null:null;}
function initialSettings(storage){
 try{const saved=JSON.parse(storage?.getItem(SETTINGS_KEY)||'{}');
 return {volume:Number.isFinite(saved.volume)?Math.max(0,Math.min(1,saved.volume)):0.28,muted:saved.muted===true};}
 catch{return {volume:0.28,muted:false};}
}
export function createMusicDirector({audioFactory=()=>new Audio(),storage}={}){
 const settings=initialSettings(storage);
 const blockers=new Set(['menu']);
 let current=null,cueId=null,unlocked=false,disposed=false,unsupported=false;
 const mayPlay=()=>!disposed&&unlocked&&!blockers.size;
 const persist=()=>{try{storage?.setItem(SETTINGS_KEY,JSON.stringify(settings));}catch{}};
 const syncVolume=()=>{if(current)current.media.volume=settings.muted?0:settings.volume;};
 const pause=r=>{if(!r)return;try{r.media.pause()}catch{}r.pending=null;};
 const release=r=>{pause(r);try{r?.media.removeAttribute('src');r?.media.load()}catch{}};
 function prepare(){
   if(current||unsupported||!cueId)return current;
   const track=MUSIC_TRACKS[cueId];
   try{
    const media=audioFactory();
    const src=media.canPlayType('audio/ogg; codecs="vorbis"')?track.ogg:
      media.canPlayType('audio/mpeg')?track.mp3:null;
    if(!src){unsupported=true;return null;}
    media.preload='none';media.loop=track.loopable;
    media.src=src;media.volume=settings.muted?0:settings.volume;
    media.setAttribute?.('aria-hidden','true');
    current={media,pending:null};return current;
   }catch{unsupported=true;return null;}
 }
 function reconcile(){
  if(!mayPlay()){pause(current);return;}
  const r=prepare();
  if(!r||r.media.ended||!r.media.paused||r.pending)return;
  // Call play synchronously in the gesture turn. A superseded or paused
  // request must never resurrect an obsolete track after resolving.
  const ticket={};r.pending=ticket;
  try{
   Promise.resolve(r.media.play()).then(()=>{
    if(r.pending===ticket)r.pending=null;
    if(r!==current||!mayPlay())pause(r);
   },()=>{if(r.pending===ticket)r.pending=null;});
  }catch{if(r.pending===ticket)r.pending=null;}
 }
 return Object.freeze({
  setCue(id){
   if(disposed||id===cueId)return;
   if(id!==null&&!Object.hasOwn(MUSIC_TRACKS,id))return;
   const old=current;current=null;cueId=id;unsupported=false;release(old);reconcile();
  },
  unlock(){if(disposed)return;unlocked=true;reconcile();},
  setBlocked(reason,blocked){if(disposed)return;if(blocked)blockers.add(reason);else blockers.delete(reason);reconcile();},
  pauseAll(){this.setBlocked('platform',true);},
  resumeAll(){this.setBlocked('platform',false);},
  setMuted(value){settings.muted=Boolean(value);persist();syncVolume();},
  setVolume(value){const n=Number(value);if(!Number.isFinite(n))return;settings.volume=Math.max(0,Math.min(1,n));persist();syncVolume();},
  getState(){return {cueId,unlocked,muted:settings.muted,volume:settings.volume,unsupported,blocked:blockers.size>0};},
  dispose(){disposed=true;const old=current;current=null;release(old);}
 });
}
// The managed platform host invokes the optional port for ad/host lifecycle.
// Author UI supplies a director; no global variable or managed-source mutation.
let attachedDirector=null;
export const narrativeAudioPort=Object.freeze({
 pauseAll(){attachedDirector?.pauseAll();},
 resumeAll(){attachedDirector?.resumeAll();}
});
export function bindNarrativeAudioDirector(director){attachedDirector?.dispose();attachedDirector=director;}
