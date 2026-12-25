import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';

// All author-positioned choices and presentation variants in episode one,
// including mutually exclusive branches, are mandatory. Never infer from filenames.
export async function firstEpisodeQualityProfile(projectRoot){
 const root=path.resolve(projectRoot instanceof URL?fileURLToPath(projectRoot):projectRoot);
 const {graphData:graph,presentationData:presentation}=await import(pathToFileURL(path.join(root,'src','story.js')).href);
 const proof=JSON.parse(await fs.readFile(path.join(root,'narrative-assets.json'),'utf8'));
 const sceneById=new Map(graph.scenes.map(s=>[s.id,s])),seen=new Set(),boundaries=new Set(),pending=[graph.startSceneId];
 const beatIds=new Set(),mediaIds=new Set();
 const walkStrings=(value,out)=>{
   if(typeof value==='string'){if(Object.hasOwn(presentation.media,value))out.add(value);}
   else if(value&&typeof value==='object')for(const v of Object.values(value))walkStrings(v,out);
 };
 while(pending.length){
   const id=pending.pop();if(!id||seen.has(id))continue;
   if(id==='s05-intro'){boundaries.add(id);continue;}
   assert.match(id,/^(s01|s02|s03|s04|s65)(?:-|$)/,'unexpected first-episode route: '+id);
   const scene=sceneById.get(id);assert.ok(scene,'unknown scene '+id);seen.add(id);
   if(scene.nextSceneId)pending.push(scene.nextSceneId);
   for(const beat of scene.beats){
     assert.ok(!beatIds.has(beat.id),beat.id);beatIds.add(beat.id);
     const variants=presentation.beats[beat.id];assert.ok(Array.isArray(variants)&&variants.length,'missing visual binding '+beat.id);
     const ids=new Set();walkStrings(variants,ids);assert.ok(ids.size,'missing media '+beat.id);
     for(const mid of ids)mediaIds.add(mid);
     for(const choice of beat.choices??[])if(choice.targetSceneId)pending.push(choice.targetSceneId);
   }
 }
 assert.deepEqual([...boundaries],['s05-intro'],'episode boundary');
 const required=new Map();
 async function add(asset){
   assert.ok(asset?.path && /^[a-f0-9]{64}$/.test(asset.sha256),'source asset proof');
   assert.match(asset.path,/^assets\/[a-zA-Z0-9._/-]+\.(?:png|webp)$/i);
   assert.ok(!asset.path.split('/').includes('..'));
   if(required.has(asset.path)){assert.equal(required.get(asset.path),asset.sha256);return;}
   const abs=path.join(root,asset.path),buf=await fs.readFile(abs);
   assert.equal(createHash('sha256').update(buf).digest('hex'),asset.sha256,'source bytes '+asset.path);
   required.set(asset.path,asset.sha256);
 }
 for(const id of [...mediaIds].sort()){
   const asset=proof.assets[id];assert.equal(asset?.path,presentation.media[id].src,id);
   await add(asset);
   for(const mobile of Object.values(proof.mobileAssets??{}))if(mobile.desktopMediaId===id){
     assert.equal(mobile.desktopPath,asset.path,id);
     await add({path:mobile.portraitPath,sha256:mobile.sha256});
   }
 }
 return {reachableScenes:seen.size,reachableBeats:beatIds.size,unmappedBeats:0,boundaries:[...boundaries],mediaIds:[...mediaIds].sort(),requiredHighQuality:[...required].sort(([a],[b])=>a.localeCompare(b)).map(([path,sha256])=>({path,sha256}))};
}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
 const root=process.argv[2]??'game-studio';
 const out=await firstEpisodeQualityProfile(root);
 console.log(JSON.stringify(out,null,2));
}
