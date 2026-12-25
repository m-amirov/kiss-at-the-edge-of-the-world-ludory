import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {presentationData} from '../game-studio/src/story.js';

import {readFileSync} from 'node:fs';
test('S02 group conversation and career choice have complete CG',()=>{
 const rows=[{"id": "s02-cafe-damir-tension", "beats": ["s02-road-54", "s02-road-55", "s02-road-56", "s02-road-57", "s02-road-58", "s02-road-59", "s02-road-60", "s02-road-61", "s02-road-62", "s02-career-choice", "s02-people-01", "s02-people-02"], "desktopSha": "9d3d0614f7ba504968f70888aa8ad90141db361339e6a55362c2e9809264ae04", "portraitSha": "e415a5320d923e9cc4ee9b60b5d684a7db57b03bdd7e6a21d94de39dabbc8eb8"}];
 for(const row of rows){const media=presentationData.media[row.id];assert.equal(media?.kind,'cg',row.id);for(const [file,sha] of [[media.src,row.desktopSha],['assets/vis-'+row.id+'-portrait.png',row.portraitSha]])assert.equal(createHash('sha256').update(readFileSync(new URL('../game-studio/'+file,import.meta.url))).digest('hex'),sha);for(const id of row.beats){const variant=presentationData.beats[id][0];assert.deepEqual(variant.cg,{mediaId:row.id,mode:'replace-stage'},id);assert.equal(variant.portraits,undefined,id);}}assert.equal(presentationData.beats['s01-common-01'][0].background,'s01-road-trip-van-interior');
});
