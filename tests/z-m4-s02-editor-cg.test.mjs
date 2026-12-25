import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {presentationData} from '../game-studio/src/story.js';

import {readFileSync} from 'node:fs';
test('S02 editor call has complete source-bound character CG',()=>{
 const rows=[{"id": "s02-alice-calls-editor-at-cafe", "beats": ["s02-road-32", "s02-road-33", "s02-road-34", "s02-road-35"], "desktopSha": "b0078c7bbc2b75110b29e174328e8551cb3df66accca33d1a961696cb33b70fb", "portraitSha": "8919f4b56278ffc7b42d5d84cc29b45bb8f7347597c453904510f9512bf6f75b"}];
 for(const row of rows){const media=presentationData.media[row.id];assert.equal(media?.kind,'cg',row.id);for(const [file,sha] of [[media.src,row.desktopSha],['assets/vis-'+row.id+'-portrait.png',row.portraitSha]])assert.equal(createHash('sha256').update(readFileSync(new URL('../game-studio/'+file,import.meta.url))).digest('hex'),sha);for(const id of row.beats){const variant=presentationData.beats[id][0];assert.deepEqual(variant.cg,{mediaId:row.id,mode:'replace-stage'},id);assert.equal(variant.portraits,undefined,id);}}assert.equal(presentationData.beats['s01-common-01'][0].background,'s01-road-trip-van-interior');
});
