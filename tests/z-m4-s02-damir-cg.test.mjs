import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {presentationData} from '../game-studio/src/story.js';

import {readFileSync} from 'node:fs';
test('S02 appointment and C90 choices use source-bound Damir CG',()=>{
 const rows=[{"id": "s02-damir-appointment-in-van", "beats": ["s02-road-21", "s02-road-22", "s02-road-23", "s02-road-24", "s02-road-25", "s02-c90-prompt", "s02-c90-choice", "s02-c90-answer-a-01", "s02-c90-answer-b-01"], "desktopSha": "571c3055ee08531f270f86d127a05d63eee5693959a0cc0b8d31f8d1ce77cb87", "portraitSha": "5a72f7a04d8fbe530ba3d5e301f49ec30f20898c80510d5304752ea508610e41"}];
 for(const row of rows){const media=presentationData.media[row.id];assert.equal(media?.kind,'cg',row.id);for(const [file,sha] of [[media.src,row.desktopSha],['assets/vis-'+row.id+'-portrait.png',row.portraitSha]])assert.equal(createHash('sha256').update(readFileSync(new URL('../game-studio/'+file,import.meta.url))).digest('hex'),sha);for(const id of row.beats){const variant=presentationData.beats[id][0];assert.deepEqual(variant.cg,{mediaId:row.id,mode:'replace-stage'},id);assert.equal(variant.portraits,undefined,id);}}assert.equal(presentationData.beats['s01-common-01'][0].background,'s01-road-trip-van-interior');
});
