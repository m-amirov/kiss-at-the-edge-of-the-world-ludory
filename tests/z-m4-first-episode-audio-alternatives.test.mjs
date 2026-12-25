import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const proof=JSON.parse(readFileSync(new URL('../docs/migration/first-episode-audio-alternatives.json',import.meta.url)));
test('opt-in package audio aliases bind all original OGG and MP3 source bytes',()=>{
 assert.equal(proof.audioAlternatives.length,8);
 assert.equal(new Set(proof.audioAlternatives.map(r=>r.sourcePath)).size,8);
 for(const r of proof.audioAlternatives){
   assert.match(r.sourcePath,/^assets\/audio\/music\/[a-z-]+\.ogg$/);
   assert.equal(r.replacementPath,r.sourcePath.replace(/\.ogg$/,'.mp3'));
   for(const [p,h] of [[r.sourcePath,r.sourceSha256],[r.replacementPath,r.replacementSha256]]){
     assert.equal(createHash('sha256').update(readFileSync(new URL('../game-studio/'+p,import.meta.url))).digest('hex'),h,p);
   }
 }
});
