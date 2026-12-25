import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {presentationData} from '../game-studio/src/story.js';

import {readFileSync} from 'node:fs';
test('S02 own-choice branch uses full conversation CG without premature romance',()=>{
 const rows=[{"id": "s02-cafe-alice-damir-respects-boundaries", "beats": ["s02-own-choice-01", "s02-own-choice-02", "s02-own-choice-03", "s02-own-choice-04", "s02-own-choice-05", "s02-own-choice-06", "s02-own-choice-07"], "desktopSha": "c049080f3f4682ce5a4a55dc28db3a69b16c1dc650eeaa35e3df7eb7028657a8", "portraitSha": "098dc1b07a3371447adcd7b6dfe6985a11c238b3e38e16ea23392b6cf402de7a"}];
 for(const row of rows){const media=presentationData.media[row.id];assert.equal(media?.kind,'cg',row.id);for(const [file,sha] of [[media.src,row.desktopSha],['assets/vis-'+row.id+'-portrait.png',row.portraitSha]])assert.equal(createHash('sha256').update(readFileSync(new URL('../game-studio/'+file,import.meta.url))).digest('hex'),sha);for(const id of row.beats){const variant=presentationData.beats[id][0];assert.deepEqual(variant.cg,{mediaId:row.id,mode:'replace-stage'},id);assert.equal(variant.portraits,undefined,id);}}assert.equal(presentationData.beats['s01-common-01'][0].background,'s01-road-trip-van-interior');
});
