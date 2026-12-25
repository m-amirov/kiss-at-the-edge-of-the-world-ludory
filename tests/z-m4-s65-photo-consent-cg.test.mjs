import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {presentationData} from '../game-studio/src/story.js';

import {readFileSync} from 'node:fs';
test('S65 photo consent scene have complete CG',()=>{
 const rows=[{"id": "s65-nick-asks-photo-permission", "beats": ["s65-guesthouse-51", "s65-guesthouse-52", "s65-guesthouse-53", "s65-guesthouse-54"], "desktopSha": "8c79cb54c84729b9a278c76b5c25035ebfe9723a60d761738355c749d9782a02", "portraitSha": "dab925a3ae85110202404b1ee1d90216b858d947df5d867aa7f051c2ec1cd326"}];
 for(const row of rows){const media=presentationData.media[row.id];assert.equal(media?.kind,'cg',row.id);for(const [file,sha] of [[media.src,row.desktopSha],['assets/vis-'+row.id+'-portrait.png',row.portraitSha]])assert.equal(createHash('sha256').update(readFileSync(new URL('../game-studio/'+file,import.meta.url))).digest('hex'),sha);for(const id of row.beats){const variant=presentationData.beats[id][0];assert.deepEqual(variant.cg,{mediaId:row.id,mode:'replace-stage'},id);assert.equal(variant.portraits,undefined,id);}}assert.equal(presentationData.beats['s01-common-01'][0].background,'s01-road-trip-van-interior');
});
