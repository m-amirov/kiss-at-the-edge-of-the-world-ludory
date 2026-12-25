// Author-owned placement and pacing, no platform SDK or narrative-state writes.
// IDs correspond to the canonical ten episode manuscripts, not numbered scene order.
export const INTERSTITIAL_BOUNDARIES = Object.freeze({
  's05-intro':'episode-02', 's09-intro':'episode-03', 's13-intro':'episode-04',
  's17-intro':'episode-05', 's22-intro':'episode-06', 's27-intro':'episode-07',
  's32-intro':'episode-08', 's33-intro':'episode-08', 's34-intro':'episode-08', 's35-intro':'episode-08',
  's36-intro':'episode-09', 's41-intro':'episode-10',
  's07-intro':'break-07', 's10-intro':'break-10', 's16-intro':'break-16',
  's23-intro':'break-23', 's59-intro':'break-59', 's60-intro':'break-60',
});
const MINUTE=60_000, COOLDOWN=5*MINUTE, WINDOW=15*MINUTE;
const KEY='kiss-at-the-edge-of-the-world:interstitial-session:v1';
const known=new Set(Object.values(INTERSTITIAL_BOUNDARIES));
export function createInterstitialPolicy({now=Date.now,storage}={}) {
  const started=now();
  let saved={};try{saved=JSON.parse(storage?.getItem(KEY)||'{}')??{};}catch{}
  const seen=new Set(Array.isArray(saved.seen)?saved.seen.filter(x=>known.has(x)):[]);
  let attempts=Array.isArray(saved.attempts)?saved.attempts.filter(x=>Number.isFinite(x)).slice(-2):[];
  function persist(){try{storage?.setItem(KEY,JSON.stringify({seen:[...seen],attempts}));}catch{}}
  return Object.freeze({consider({previous,current,visible}){
    const group=INTERSTITIAL_BOUNDARIES[current?.sceneId];
    if(!group||!previous||previous.sceneId===current.sceneId||current.beatIndex!==0||
       current.actionCount!==previous.actionCount+1||seen.has(group))return null;
    // Consume a legitimate boundary even when skipped. A rewind or reload is
    // never a retry/ad farming opportunity and cannot disrupt reading.
    seen.add(group);
    const t=now();attempts=attempts.filter(x=>x>t-WINDOW);
    const eligible=visible===true&&Number.isFinite(t)&&t-started>=COOLDOWN&&
      attempts.length<2&&attempts.every(x=>t-x>=COOLDOWN);
    if(eligible)attempts.push(t);
    persist();return eligible?group:null;
  }});
}

// Called only by the derived Yandex bootstrap after real host startup/restore.
// The observer gates on a committed, forward action tied to an actual reader
// control, not on timers, renderer rerenders, restores, menu or Back.
export function installNarrativeInterstitials({host,showFullscreen,document:doc=globalThis.document,now=Date.now}={}) {
  const noop=()=>{};
  if(typeof showFullscreen!=='function'||!doc?.defaultView?.MutationObserver||!host?.getSnapshot)return noop;
  const root=doc.querySelector('#game');if(!root)return noop;
  let storage;try{storage=doc.defaultView.sessionStorage;}catch{}
  const policy=createInterstitialPolicy({now,storage});
  const beat=()=>root.querySelector('.ludory-narrative__panel')?.dataset.beatId;
  function read(){const n=host.getSnapshot().state.narrative;return {sceneId:n.sceneId,beatIndex:n.beatIndex,actionCount:n.actionLog.length,last:n.actionLog.at(-1)};}
  let previous,previousBeat=beat(),pending=null,active=false,disposed=false;
  try{previous=read();}catch{return noop;}
  const capture=event=>{
    const control=event.target?.closest?.('button[data-action]');
    if(!control||control.disabled||root.inert||active||host.getStatus()!=='RUNNING'){pending=null;return;}
    const match=/^narrative:(next|choose):([a-z0-9_-]+)(?::([a-z0-9_-]+))?$/.exec(control.dataset.action||'');
    const current=beat();pending=match&&match[2]===current?{type:match[1],beat:current,option:match[3],time:now()}:null;
  };
  root.addEventListener('click',capture,true);
  const observer=new doc.defaultView.MutationObserver(()=>{
    if(disposed)return;
    const currentBeat=beat();if(!currentBeat||currentBeat===previousBeat)return;
    let current;try{current=read();}catch{pending=null;return;}
    const prior=previous,priorBeat=previousBeat,intent=pending;
    previous=current;previousBeat=currentBeat;pending=null;
    const age=intent?now()-intent.time:Infinity;
    if(!intent||intent.beat!==priorBeat||age<0||age>2000||current.last?.type!==intent.type||
       current.last?.beatId!==intent.beat||(intent.type==='choose'&&current.last?.optionId!==intent.option))return;
    const placement=policy.consider({previous:prior,current,visible:!active&&!root.inert&&!doc.hidden&&host.getStatus()==='RUNNING'});
    if(!placement)return;
    active=true;
    // The injected capability owns platform lifecycle, input and audio pause.
    // A SDK error/no fill is an ordinary skipped ad, not a story failure.
    try{Promise.resolve(showFullscreen()).catch(()=>{}).finally(()=>{active=false;});}
    catch{active=false;}
  });
  observer.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['data-beat-id']});
  return ()=>{disposed=true;pending=null;observer.disconnect();root.removeEventListener('click',capture,true);};
}
