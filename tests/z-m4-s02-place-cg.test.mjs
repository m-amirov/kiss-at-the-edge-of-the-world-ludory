import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {presentationData} from '../game-studio/src/story.js';

import {readFileSync} from 'node:fs';
test('S02 place branch uses complete map conversation CG',()=>{
 const rows=[{"id": "s02-cafe-eric-map-and-alice-notes", "beats": ["s02-place-01", "s02-place-02", "s02-place-03", "s02-place-04"], "desktopSha": "0f1fdc0f8398720a54df6efa64c558893695c4e02141123ea0e373fffe2444bd", "portraitSha": "fd836b2eb4587e05438fc5b2ccf5bf842f6ca750554e7aee18b43f3987e95149"}];
 for(const row of rows){const media=presentationData.media[row.id];assert.equal(media?.kind,'cg',row.id);for(const [file,sha] of [[media.src,row.desktopSha],['assets/vis-'+row.id+'-portrait.png',row.portraitSha]])assert.equal(createHash('sha256').update(readFileSync(new URL('../game-studio/'+file,import.meta.url))).digest('hex'),sha);for(const id of row.beats){const variant=presentationData.beats[id][0];assert.deepEqual(variant.cg,{mediaId:row.id,mode:'replace-stage'},id);assert.equal(variant.portraits,undefined,id);}}assert.equal(presentationData.beats['s01-common-01'][0].background,'s01-road-trip-van-interior');
});
