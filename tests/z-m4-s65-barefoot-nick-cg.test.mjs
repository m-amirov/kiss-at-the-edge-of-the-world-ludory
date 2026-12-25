import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {presentationData} from '../game-studio/src/story.js';

import {readFileSync} from 'node:fs';
test('S65 barefoot Nick arrival and fridge jokes have complete CG',()=>{
 const rows=[{"id": "s65-barefoot-nick-enters", "beats": ["s65-guesthouse-71", "s65-guesthouse-72", "s65-guesthouse-73", "s65-guesthouse-74", "s65-guesthouse-75", "s65-guesthouse-76", "s65-guesthouse-77", "s65-guesthouse-78", "s65-guesthouse-79", "s65-guesthouse-80"], "desktopSha": "c7f71e90cf94ca2092f8de19320d947d353193b2d38dc33bc2aea2dc8dcee13e", "portraitSha": "e5e5f8bec61096079b41da140924f101026e230ec7d1e2f49ffcf0b75cf53a57"}];
 for(const row of rows){const media=presentationData.media[row.id];assert.equal(media?.kind,'cg',row.id);for(const [file,sha] of [[media.src,row.desktopSha],['assets/vis-'+row.id+'-portrait.png',row.portraitSha]])assert.equal(createHash('sha256').update(readFileSync(new URL('../game-studio/'+file,import.meta.url))).digest('hex'),sha);for(const id of row.beats){const variant=presentationData.beats[id][0];assert.deepEqual(variant.cg,{mediaId:row.id,mode:'replace-stage'},id);assert.equal(variant.portraits,undefined,id);}}assert.equal(presentationData.beats['s01-common-01'][0].background,'s01-road-trip-van-interior');
});
