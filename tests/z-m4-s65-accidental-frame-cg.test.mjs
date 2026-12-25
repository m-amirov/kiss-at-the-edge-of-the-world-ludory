import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {presentationData} from '../game-studio/src/story.js';

import {readFileSync} from 'node:fs';
test('S65 accidental frame and permission have complete CG',()=>{
 const rows=[{"id": "s65-nick-accidental-frame-consent", "beats": ["s65-guesthouse-81", "s65-guesthouse-82", "s65-guesthouse-83", "s65-guesthouse-84", "s65-guesthouse-85", "s65-guesthouse-86"], "desktopSha": "c45d8e68b8ecefbf4b30629e3bfe801e2b29ee22615b55559c6f9a5b763aa831", "portraitSha": "42f6091d7c185ec880d676cf1efd2c7be6bfa018d00e4b1e1ca3dad57f3fbb0d"}];
 for(const row of rows){const media=presentationData.media[row.id];assert.equal(media?.kind,'cg',row.id);for(const [file,sha] of [[media.src,row.desktopSha],['assets/vis-'+row.id+'-portrait.png',row.portraitSha]])assert.equal(createHash('sha256').update(readFileSync(new URL('../game-studio/'+file,import.meta.url))).digest('hex'),sha);for(const id of row.beats){const variant=presentationData.beats[id][0];assert.deepEqual(variant.cg,{mediaId:row.id,mode:'replace-stage'},id);assert.equal(variant.portraits,undefined,id);}}assert.equal(presentationData.beats['s01-common-01'][0].background,'s01-road-trip-van-interior');
});
