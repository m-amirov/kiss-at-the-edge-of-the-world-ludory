import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {presentationData} from '../game-studio/src/story.js';

import {readFileSync} from 'node:fs';
test('S65 midnight laughter scene have complete CG',()=>{
 const rows=[{"id": "s65-midnight-four-friends-laugh", "beats": ["s65-guesthouse-92", "s65-guesthouse-93", "s65-guesthouse-94", "s65-guesthouse-95", "s65-guesthouse-96", "s65-guesthouse-97", "s65-guesthouse-98", "s65-guesthouse-99", "s65-guesthouse-100"], "desktopSha": "509a3f39f12f6c6e3df71d3201b5af6a06602dbea1380028e16f3d9c76715af8", "portraitSha": "d7304086299cb1b3aa26773ca1241b8f7c8c3c8d2d4923a275557fbd862fa183"}];
 for(const row of rows){const media=presentationData.media[row.id];assert.equal(media?.kind,'cg',row.id);for(const [file,sha] of [[media.src,row.desktopSha],['assets/vis-'+row.id+'-portrait.png',row.portraitSha]])assert.equal(createHash('sha256').update(readFileSync(new URL('../game-studio/'+file,import.meta.url))).digest('hex'),sha);for(const id of row.beats){const variant=presentationData.beats[id][0];assert.deepEqual(variant.cg,{mediaId:row.id,mode:'replace-stage'},id);assert.equal(variant.portraits,undefined,id);}}assert.equal(presentationData.beats['s01-common-01'][0].background,'s01-road-trip-van-interior');
});
