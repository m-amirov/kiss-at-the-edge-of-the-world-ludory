import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {graphData} from '../game-studio/src/story.js';
import {presentationData} from '../game-studio/src/presentation.js';
import {originalMenuActionLabel} from '../game-studio/src/ui/original-game-ui.js';
const beats=graphData.scenes.flatMap(s=>s.beats);
test('restored English uses exact original opening and interaction translations and retains Russian graph',()=>{
 const b=beats.find(b=>b.id==='s01-airport-02'); assert.equal(b.text.en,'“Even my luggage knows this was a questionable idea,” she said into her phone.');
 const c=beats.find(b=>b.id==='s01-c90-choice'); assert.ok(c.choices.every(x=>x.label.en!==x.label.ru));
 const values=[];const walk=x=>{if(!x||typeof x!=='object')return;if(typeof x.ru==='string'&&typeof x.en==='string'){values.push(x);return}for(const y of Object.values(x))walk(y);};walk(graphData);
 assert.equal(values.length,3916);assert.ok(values.every(x=>x.en.trim()&&x.en!==x.ru),'no untranslated RU fallback');
 const ru=JSON.stringify(graphData,(k,v)=>k==='en'?undefined:v);assert.equal(createHash('sha256').update(ru).digest('hex'),'ff39e9c9963f7ba742e1396bc5e1e43a79a57574c94d2b188c24e35c726b46a4');
});
test('menu button labels obey English and resume status',()=>{
 assert.equal(originalMenuActionLabel(false,'en'),'New Game');
 assert.equal(originalMenuActionLabel(true,'en'),'Continue Reading');
 assert.equal(originalMenuActionLabel(false,'ru'),'Новая игра');
});
test('opening dialogue uses a complete Alice painting, not empty airport background',()=>{
 for(const id of ['s01-airport-01','s01-airport-02','s01-airport-03']) {
 const variants=presentationData.beats[id];assert.ok(variants?.length);for(const v of variants){assert.ok(v.cg, id+' must use character CG');assert.equal(presentationData.media[v.cg.mediaId].kind,'cg');assert.match(v.cg.mediaId,/s01-alice-carousel-phone/);}
 }
});

import {readFileSync} from 'node:fs';
test('all opening character cues have exact complete character CG, including each seat branch',()=>{
 const rows=[{"id": "s01-alice-carousel-phone", "beats": ["s01-airport-01", "s01-airport-02", "s01-airport-03"], "desktopSha": "b29c3dde9e4baaaf768e0fa34dad539d3d708dd06610082832bc128b6a5a11ea", "portraitSha": "5e0c9b9dcb5cd927735eeb68dd1d730f9d403894b3185b62a012edec7c186168"}, {"id": "s01-alice-nick-first-meeting", "beats": ["s01-airport-04", "s01-airport-05", "s01-airport-06", "s01-airport-07", "s01-airport-08", "s01-airport-09", "s01-airport-10", "s01-airport-11"], "desktopSha": "d354b0ee02f4f14474d15cd1e6b0b2bc2ef81c760c68d322da6a68719f5f382d", "portraitSha": "8a8424fb8efbdf65aa9d196809d791feb19c269c962b90e14e86cd8f4c5f236f"}, {"id": "s01-alice-nick-suitcase-off-belt", "beats": ["s01-airport-12", "s01-airport-13", "s01-airport-14", "s01-airport-15", "s01-airport-16", "s01-c90-prompt", "s01-c90-choice", "s01-c90-answer-a-01", "s01-c90-answer-b-01"], "desktopSha": "8e77a4fe301d704fe7456fcc023f67a26831822b208292c7c4328122cc4906cc", "portraitSha": "ced868a2b2109014ff55aec0ccf50e75512357d11795356e21ae2eac6cefc76b"}, {"id": "s01-alice-eric-nick-arrival", "beats": ["s01-airport-17", "s01-airport-18", "s01-airport-19", "s01-airport-20", "s01-airport-21", "s01-airport-22", "s01-airport-23", "s01-airport-24"], "desktopSha": "f4ad3ab246d65f5997bb4dee3894f1bc2482616f0ba0b506606e5cd4371a5fdc", "portraitSha": "e0c713459969583abb612ee20b5a09a5acb68fdb06b4fad9b82446034bfb7c8a"}, {"id": "s01-four-friends-damir-coffee-reunion", "beats": ["s01-airport-25", "s01-airport-26", "s01-airport-27", "s01-airport-28", "s01-airport-29", "s01-airport-30", "s01-airport-31", "s01-airport-32", "s01-airport-33", "s01-airport-34", "s01-airport-35", "s01-airport-36", "s01-airport-37", "s01-airport-38", "s01-airport-39", "s01-c91-prompt", "s01-c91-choice", "s01-c91-answer-a-01", "s01-c91-answer-b-01", "s01-seat-choice"], "desktopSha": "0c5224d585df7eb203bba988ef794b1ba2ba3b251636e0564bd0b4435b00f904", "portraitSha": "a45256f9d44a145a05ffb3a2a1b058522f893e488a4775544fe2f8c4a52184a7"}, {"id": "s01-alice-eric-front-seat", "beats": ["s01-eric-01", "s01-eric-02", "s01-eric-03", "s01-eric-04", "s01-eric-05", "s01-eric-06", "s01-eric-07", "s01-eric-08"], "desktopSha": "7eb815e6fa3ca45847a45cf6f0b810585b1237fdfceff3e944167a84d370f76e", "portraitSha": "374a71744755ddab5b618ffa585709eb6fcc19c2f5bcedcaeec060d7d9a04e29"}, {"id": "s01-alice-nick-back-seat", "beats": ["s01-nick-01", "s01-nick-02", "s01-nick-03", "s01-nick-04", "s01-nick-05", "s01-nick-06", "s01-nick-07", "s01-nick-08"], "desktopSha": "47ed00e3e359bcee2c8c985f85564787bf67e5a00db35f6a40cfc55e609caa76", "portraitSha": "48b774082bae6127819e34f0581fb362296a81b007e002c011528208619d8eb3"}, {"id": "s01-alice-damir-back-seat", "beats": ["s01-damir-01", "s01-damir-02", "s01-damir-03", "s01-damir-04", "s01-damir-05", "s01-damir-06", "s01-damir-07"], "desktopSha": "334add7c19a7e3adc6b0f6d86c1920c1997eb917d74bb2f6b3d4a3b93195e00d", "portraitSha": "ccc4a82468ae18aa3e0c5ee81e8f7c6369c51cd40114f5012ea425f9b62913f8"}];
 for(const row of rows){const media=presentationData.media[row.id];assert.equal(media?.kind,'cg',row.id);for(const [file,sha] of [[media.src,row.desktopSha],['assets/vis-'+row.id+'-portrait.png',row.portraitSha]])assert.equal(createHash('sha256').update(readFileSync(new URL('../game-studio/'+file,import.meta.url))).digest('hex'),sha);for(const id of row.beats){const variant=presentationData.beats[id][0];assert.deepEqual(variant.cg,{mediaId:row.id,mode:'replace-stage'},id);assert.equal(variant.portraits,undefined,id);}}assert.equal(presentationData.beats['s01-common-01'][0].background,'s01-road-trip-van-interior');
});

test('all 3916 bilingual fields match individually pinned localization source proof',()=>{
 const proof=JSON.parse(readFileSync(new URL('../docs/migration/english-localization-source-proof.json',import.meta.url),'utf8'));
 assert.equal(proof.sourceCommit,'1e775f1fcd5269b2574b5a120a1f4f6f716ebb8c');
 const map=new Map(proof.fields.map(f=>[f.path,f]));assert.equal(map.size,3916);const seen=new Set();
 const sha=x=>createHash('sha256').update(x).digest('hex');
 function walk(value,path){if(!value||typeof value!=='object')return;if(typeof value.ru==='string'&&typeof value.en==='string'){const f=map.get(path);assert.ok(f,path);assert.equal(sha(value.ru),f.ruSha256,path+' RU');assert.equal(sha(value.en),f.englishSha256,path+' EN');assert.ok(f.sourceRef);seen.add(path);return;}for(const [k,v] of Object.entries(value))walk(v,path+'.'+k);}
 for(const scene of graphData.scenes)for(const beat of scene.beats)walk(beat,scene.id+'.'+beat.id);
 assert.equal(seen.size,map.size);assert.equal(proof.exactSourceMatches+proof.adaptations,seen.size);
});
