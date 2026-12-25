import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {presentationData} from '../game-studio/src/story.js';

import {readFileSync} from 'node:fs';
test('S02 road conversation after the appointment has character CG',()=>{
 const rows=[{"id": "s02-eric-damir-van-conversation", "beats": ["s02-road-26", "s02-road-27", "s02-road-28", "s02-road-29", "s02-road-30", "s02-road-31"], "desktopSha": "ded3a57cfa68b0b7ddef48064ab577c58ffcc8ea7af6052f110af259c5e34474", "portraitSha": "e432c88543a1900502e4517d98cbc675d8da67d92c46debacf0de195ee817c5e"}];
 for(const row of rows){const media=presentationData.media[row.id];assert.equal(media?.kind,'cg',row.id);for(const [file,sha] of [[media.src,row.desktopSha],['assets/vis-'+row.id+'-portrait.png',row.portraitSha]])assert.equal(createHash('sha256').update(readFileSync(new URL('../game-studio/'+file,import.meta.url))).digest('hex'),sha);for(const id of row.beats){const variant=presentationData.beats[id][0];assert.deepEqual(variant.cg,{mediaId:row.id,mode:'replace-stage'},id);assert.equal(variant.portraits,undefined,id);}}assert.equal(presentationData.beats['s01-common-01'][0].background,'s01-road-trip-van-interior');
});
