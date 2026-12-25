import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {presentationData} from '../game-studio/src/story.js';

import {readFileSync} from 'node:fs';
test('S65 bun before sharing have complete CG',()=>{
 const rows=[{"id": "s65-eric-bun-before-sharing", "beats": ["s65-guesthouse-56", "s65-guesthouse-57", "s65-guesthouse-58", "s65-guesthouse-59", "s65-guesthouse-60"], "desktopSha": "411e201b9cfd91b23bb045a6c7d5a8ca3b89fd68dbeaa78ba56996cf592a02d2", "portraitSha": "6d4f88d28c2a3e29fb861de59070eb8d0d310d293d9a060a5462a19d37218d73"}];
 for(const row of rows){const media=presentationData.media[row.id];assert.equal(media?.kind,'cg',row.id);for(const [file,sha] of [[media.src,row.desktopSha],['assets/vis-'+row.id+'-portrait.png',row.portraitSha]])assert.equal(createHash('sha256').update(readFileSync(new URL('../game-studio/'+file,import.meta.url))).digest('hex'),sha);for(const id of row.beats){const variant=presentationData.beats[id][0];assert.deepEqual(variant.cg,{mediaId:row.id,mode:'replace-stage'},id);assert.equal(variant.portraits,undefined,id);}}assert.equal(presentationData.beats['s01-common-01'][0].background,'s01-road-trip-van-interior');
});
