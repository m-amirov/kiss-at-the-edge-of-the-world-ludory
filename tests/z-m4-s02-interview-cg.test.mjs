import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {presentationData} from '../game-studio/src/story.js';

import {readFileSync} from 'node:fs';
test('S02 group interview and C91 preserve full character CG',()=>{
 const rows=[{"id": "s02-group-interview-at-cafe", "beats": ["s02-road-36", "s02-road-37", "s02-road-38", "s02-road-39", "s02-road-40", "s02-road-41", "s02-road-42", "s02-road-43", "s02-road-44", "s02-road-45", "s02-road-46", "s02-road-47", "s02-road-48", "s02-road-49", "s02-road-50", "s02-road-51", "s02-road-52", "s02-road-53", "s02-c91-prompt", "s02-c91-choice", "s02-c91-answer-a-01", "s02-c91-answer-b-01"], "desktopSha": "b242745138a1672e7c7165789b6bd92b694578bcae25a4d8a05ead8bafe477c8", "portraitSha": "0f19303625665e584890ed9ad1a39a2338514121899f9719da9d2858d20ad0b4"}];
 for(const row of rows){const media=presentationData.media[row.id];assert.equal(media?.kind,'cg',row.id);for(const [file,sha] of [[media.src,row.desktopSha],['assets/vis-'+row.id+'-portrait.png',row.portraitSha]])assert.equal(createHash('sha256').update(readFileSync(new URL('../game-studio/'+file,import.meta.url))).digest('hex'),sha);for(const id of row.beats){const variant=presentationData.beats[id][0];assert.deepEqual(variant.cg,{mediaId:row.id,mode:'replace-stage'},id);assert.equal(variant.portraits,undefined,id);}}assert.equal(presentationData.beats['s01-common-01'][0].background,'s01-road-trip-van-interior');
});
