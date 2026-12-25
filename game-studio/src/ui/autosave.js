// Author-owned checkpoint policy. It never writes story state directly: the Runtime host
// owns the digest-verified save envelope and the platform adapter owns network writes.
// A private, player-scoped local checkpoint is an immediate recovery path; cloud writes
// are coalesced to stay below Yandex Player.setData's documented 100/5min limit.
const CLOUD_INTERVAL_MS = 4000;
const SHADOW_VERSION = 1;
const encoder = new TextEncoder();
const copy = value => value == null ? value : structuredClone(value);
function compareKeys(a,b) {
  const left=encoder.encode(a),right=encoder.encode(b);
  for(let i=0;i<Math.min(left.length,right.length);i++) if(left[i]!==right[i]) return left[i]-right[i];
  return left.length-right.length || (a<b?-1:a>b?1:0);
}
function canonical(value) {
  if(Array.isArray(value))return `[${value.map(canonical).join(',')}]`;
  if(value!==null && typeof value==='object')return `{${Object.keys(value).sort(compareKeys).map(k=>`${JSON.stringify(k)}:${canonical(value[k])}`).join(',')}}`;
  return JSON.stringify(value);
}
function validShape(record,game) {
  return Boolean(record && record.formatVersion===1 && /^\d{4}-\d\d-\d\dT/.test(record.savedAt) && Number.isFinite(Date.parse(record.savedAt)) &&
    /^[0-9a-f]{64}$/.test(record.snapshotSha256) && record.snapshot?.schemaVersion===1 &&
    record.snapshot.gameId===game.id && record.snapshot.gameVersion===game.version);
}
async function validRecord(record,game,cryptoObject=globalThis.crypto) {
  try {
    if(!validShape(record,game)||typeof cryptoObject?.subtle?.digest!=='function')return false;
    const bytes=await cryptoObject.subtle.digest('SHA-256',encoder.encode(canonical(record.snapshot)));
    return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')===record.snapshotSha256;
  }catch{return false;}
}
const wait = ms => new Promise(resolve=>setTimeout(resolve,ms));
/**
 * Opt-in Yandex storage wrapper. Cloud is authoritative if it has diverged from
 * the last known lineage. A newer local record is used only when the verified
 * player identity and remote digest match its known/attempted cloud baseline.
 * Cloud read failures retain the original native restore failure behavior.
 */
export function wrapNarrativeStorage({cloud,game,localStorage,getIdentity,minCloudIntervalMs=CLOUD_INTERVAL_MS,now=Date.now}={}) {
  if(!cloud||!game||typeof getIdentity!=='function')throw new TypeError('checkpoint storage options required');
  if(!Number.isFinite(minCloudIntervalMs)||minCloudIntervalMs<0)throw new TypeError('invalid sync interval');
  const slots=new Map();let disposed=false;
  function slotFor(key){
    let s=slots.get(key);if(!s){s={key,localKey:null,shadow:null,baseline:null,attempt:null,pending:null,flight:null,timer:null,lastStart:-Infinity,loadPromise:null,loaded:null,clearing:false,error:null};slots.set(key,s);}return s;
  }
  function writeShadow(s,record){
    if(!s.localKey)return false;
    const envelope={version:SHADOW_VERSION,record:copy(record),baseline:s.baseline,attempt:s.attempt};
    try{localStorage.setItem(s.localKey,JSON.stringify(envelope));s.shadow=envelope;return true;}catch{return false;}
  }
  function rewriteShadow(s){if(s.shadow?.record)writeShadow(s,s.shadow.record);}
  async function loadOnce(s){
    // Never use cached identity or shadow across a different account.
    let identity=null;try{identity=await getIdentity();}catch{}
    if(typeof identity==='string'&&identity.trim()&&identity.length<=256&&localStorage&&typeof globalThis.crypto?.subtle?.digest==='function'){
      s.localKey=`kiss-checkpoint:v1:${encodeURIComponent(game.id)}:${encodeURIComponent(identity)}:${encodeURIComponent(s.key)}`;
    }
    const remote=await cloud.load(s.key); // failure propagates; no unsafe unknown-cloud overwrite
    const remoteValid=remote==null||await validRecord(remote,game);
    s.baseline=remoteValid?remote?.snapshotSha256??null:null;
    let envelope;try{envelope=s.localKey?JSON.parse(localStorage.getItem(s.localKey)||'null'):null;}catch{}
    if(remoteValid&&envelope?.version===SHADOW_VERSION&&await validRecord(envelope.record,game)){
      const validLineage=envelope.baseline===s.baseline||envelope.attempt===s.baseline;
      if(validLineage&&envelope.record.snapshotSha256!==s.baseline){
        s.shadow=envelope;s.pending=copy(envelope.record);s.loaded=copy(envelope.record);return s.loaded;
      }
      if(envelope.record.snapshotSha256===s.baseline)s.shadow=envelope;
      // Otherwise retain the local bytes but do not merge or overwrite a divergent cloud record.
    }
    s.loaded=copy(remote);return s.loaded;
  }
  async function load(key){const s=slotFor(key);s.loadPromise??=loadOnce(s);await s.loadPromise;return copy(s.loaded);}
  function cancelTimer(s){if(s.timer!==null){clearTimeout(s.timer);s.timer=null;}}
  function launch(s){
    if(disposed||s.clearing||!s.pending||s.flight)return s.flight;
    const target=s.pending;s.pending=null;s.attempt=target.snapshotSha256;s.lastStart=now();rewriteShadow(s);
    const operation=Promise.resolve().then(()=>cloud.save(s.key,copy(target))).then(()=>{
      s.baseline=target.snapshotSha256;s.attempt=null;s.error=null;rewriteShadow(s);
    },error=>{
      if(!s.pending)s.pending=target;s.error=error;throw error;
    });
    s.flight=operation;
    operation.then(()=>{if(s.flight===operation)s.flight=null;kick(s);},()=>{if(s.flight===operation)s.flight=null;});
    return operation;
  }
  function kick(s){
    if(disposed||s.clearing||s.flight||!s.pending||s.error)return;
    const ms=Math.max(0,minCloudIntervalMs-(now()-s.lastStart));
    if(ms>0){if(s.timer===null)s.timer=setTimeout(()=>{s.timer=null;kick(s);},ms);return;}
    cancelTimer(s);launch(s)?.catch(()=>{}); // local checkpoint remains usable; a later action/manual save retries
  }
  async function flushCloud(key){
    const s=slotFor(key);await load(key);s.error=null;
    while(!disposed&&!s.clearing&&(s.pending||s.flight)){
      cancelTimer(s);
      if(s.flight){await s.flight;continue;}
      const ms=Math.max(0,minCloudIntervalMs-(now()-s.lastStart));if(ms>0)await wait(ms);
      if(s.flight){await s.flight;continue;}
      cancelTimer(s);const p=launch(s);if(p)await p;
    }
  }
  async function save(key,record){
    if(disposed)throw new Error('checkpoint storage disposed');
    const s=slotFor(key);await load(key);if(s.clearing)throw new Error('checkpoint restart in progress');
    if(!validShape(record,game)||(typeof globalThis.crypto?.subtle?.digest==='function'&&!await validRecord(record,game)))throw new Error('Invalid runtime checkpoint');
    s.loaded=copy(record);s.pending=copy(record);s.error=null;
    const committed=writeShadow(s,record);kick(s);
    // Without a verified account-scoped durable local store, completion means real cloud acknowledgement.
    if(!committed)await flushCloud(key);
  }
  async function clear(key){
    const s=slotFor(key);await load(key);s.clearing=true;cancelTimer(s);s.pending=null;
    try{
      if(s.flight)try{await s.flight;}catch{}
      s.pending=null;
      // Delete the local recovery copy before remote clear, or refuse to begin
      // the destructive reset: otherwise a stale shadow could resurrect a reset.
      let previous=null;
      if(s.localKey){previous=localStorage.getItem(s.localKey);localStorage.removeItem(s.localKey);}
      try{await cloud.clear(key);}
      catch(error){if(s.localKey&&previous!==null)try{localStorage.setItem(s.localKey,previous);}catch{}throw error;}
      s.shadow=null;s.loaded=null;s.baseline=null;s.attempt=null;s.error=null;s.loadPromise=Promise.resolve(null);
    }finally{s.clearing=false;}
  }
  async function dispose(){
    disposed=true;for(const s of slots.values())cancelTimer(s);
    // In-flight requests own the prior save, but no new requests launch after disposal.
    await Promise.allSettled([...slots.values()].map(s=>s.flight).filter(Boolean));
  }
  function resumeSync(key){const s=slotFor(key);s.error=null;kick(s);}
  return Object.freeze({load,save,clear,flushCloud,resumeSync,dispose});
}

function stateSignature(host){
  try{
    const n=host.getSnapshot().state.narrative;
    if(!n||!Array.isArray(n.actionLog))return null;
    return JSON.stringify([n.sceneId,n.beatIndex,n.actionLog.length,n.actionLog.at(-1),n.endingId??null]);
  }catch{return null;}
}
/** Applied after successful initialize/restore. Tracks accepted narrative states, not raw clicks. */
export function attachNarrativeAutosave({host,saveKey,storage,document:doc=globalThis.document,onSaved=()=>{},onSaveFailed=()=>{},minIntervalMs=typeof storage?.flushCloud==='function'?0:CLOUD_INTERVAL_MS,now=Date.now}={}){
  const root=doc?.querySelector('#game');const Observer=doc?.defaultView?.MutationObserver;
  if(!root||!Observer||!host?.getSnapshot||!host?.save)throw new TypeError('autosave host unavailable');
  let previous=stateSignature(host),dirty=false,flight=null,manual=null,timer=null,stopped=false,lastStart=-Infinity,reported=null;
  function status(ok){if(reported===ok)return;reported=ok;try{(ok?onSaved:onSaveFailed)();}catch{}}
  function cancel(){if(timer!==null){clearTimeout(timer);timer=null;}}
  function kick(){
    if(stopped||!dirty||flight||manual)return;
    const ms=Math.max(0,minIntervalMs-(now()-lastStart));if(ms>0){if(timer===null)timer=setTimeout(()=>{timer=null;kick();},ms);return;}
    cancel();dirty=false;lastStart=now();
    const operation=Promise.resolve().then(()=>host.save());flight=operation;
    operation.then(()=>{status(true);if(flight===operation)flight=null;kick();},()=>{status(false);if(flight===operation)flight=null;if(dirty)kick();});
  }
  const observer=new Observer(()=>{const next=stateSignature(host);if(stopped||next===null||next===previous)return;previous=next;dirty=true;kick();});
  observer.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['data-beat-id','data-scene-id']});
  storage?.resumeSync?.(saveKey); // a recovered local checkpoint is synced only after native restore succeeds
  function manualSave(){
    if(stopped)return Promise.reject(new Error('autosave is disposed'));
    if(manual)return manual;
    cancel();
    const op=Promise.resolve().then(async()=>{
      if(flight)try{await flight;}catch{} // retry the save explicitly even if the prior automatic attempt failed
      if(stopped)throw new Error('autosave is disposed');
      dirty=false;lastStart=now();await host.save();await storage?.flushCloud?.(saveKey);status(true);
    }).catch(error=>{status(false);throw error;});
    manual=op;
    op.then(()=>{if(manual===op)manual=null;kick();},()=>{if(manual===op)manual=null;kick();});
    return op;
  }
  async function beforeRestart(){stopped=true;dirty=false;cancel();observer.disconnect();await Promise.allSettled([flight,manual].filter(Boolean));}
  async function dispose(){await beforeRestart();await storage?.dispose?.();}
  return Object.freeze({manualSave,beforeRestart,dispose});
}
