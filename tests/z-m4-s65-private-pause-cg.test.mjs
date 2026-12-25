import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {presentationData} from '../game-studio/src/story.js';

import {readFileSync} from 'node:fs';
test('S65 C91 private pause and both answers have complete CG',()=>{
 const rows=[{"id": "s65-alice-eric-private-pause", "beats": ["s65-c91-prompt", "s65-c91-choice", "s65-c91-answer-a-01", "s65-c91-answer-b-01"], "desktopSha": "362954e9738d382bb14b12aae37804041c3f9cd46de6bf341162e43a5075ad77", "portraitSha": "723098899e52488b1a33b46206cf74c7e5800787183c565c7a345cd5a45af84a"}];
 for(const row of rows){const media=presentationData.media[row.id];assert.equal(media?.kind,'cg',row.id);for(const [file,sha] of [[media.src,row.desktopSha],['assets/vis-'+row.id+'-portrait.png',row.portraitSha]])assert.equal(createHash('sha256').update(readFileSync(new URL('../game-studio/'+file,import.meta.url))).digest('hex'),sha);for(const id of row.beats){const variant=presentationData.beats[id][0];assert.deepEqual(variant.cg,{mediaId:row.id,mode:'replace-stage'},id);assert.equal(variant.portraits,undefined,id);}}assert.equal(presentationData.beats['s01-common-01'][0].background,'s01-road-trip-van-interior');
});
