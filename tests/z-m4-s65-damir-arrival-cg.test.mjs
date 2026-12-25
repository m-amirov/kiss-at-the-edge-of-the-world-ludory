import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {presentationData} from '../game-studio/src/story.js';

import {readFileSync} from 'node:fs';
test('S65 Damir midnight arrival have complete CG',()=>{
 const rows=[{"id": "s65-damir-arrives-with-nuts", "beats": ["s65-guesthouse-87", "s65-guesthouse-88", "s65-guesthouse-89", "s65-guesthouse-90", "s65-guesthouse-91"], "desktopSha": "3d9907d0dbdf71774116ae010eb0b8ad3bf2d8512a7c550acebbf70f75866ad9", "portraitSha": "472169a0ec517016dae7123a0095e65483c95a3efd8fd9c2d71e1c369326c40b"}];
 for(const row of rows){const media=presentationData.media[row.id];assert.equal(media?.kind,'cg',row.id);for(const [file,sha] of [[media.src,row.desktopSha],['assets/vis-'+row.id+'-portrait.png',row.portraitSha]])assert.equal(createHash('sha256').update(readFileSync(new URL('../game-studio/'+file,import.meta.url))).digest('hex'),sha);for(const id of row.beats){const variant=presentationData.beats[id][0];assert.deepEqual(variant.cg,{mediaId:row.id,mode:'replace-stage'},id);assert.equal(variant.portraits,undefined,id);}}assert.equal(presentationData.beats['s01-common-01'][0].background,'s01-road-trip-van-interior');
});
