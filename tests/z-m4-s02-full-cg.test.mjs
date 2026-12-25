import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {presentationData} from '../game-studio/src/story.js';

import {readFileSync} from 'node:fs';
test('S02 van dialogue has complete character CG with verified bytes',()=>{
 const rows=[{"id": "s02-eric-nick-radio-dialogue", "beats": ["s02-road-02", "s02-road-03", "s02-road-04", "s02-road-05", "s02-road-06", "s02-road-07", "s02-road-08", "s02-road-16", "s02-road-17", "s02-road-18", "s02-road-19", "s02-road-20"], "desktopSha": "1b2dc726fb057dc545117d7690040cc034963a5acad230854938b0a6aef0ae12", "portraitSha": "a24e7266d885869d1b5233eb51c3a2f3d954f666ddfbb69be4dc7eea3362651f"}];
 for(const row of rows){const media=presentationData.media[row.id];assert.equal(media?.kind,'cg',row.id);for(const [file,sha] of [[media.src,row.desktopSha],['assets/vis-'+row.id+'-portrait.png',row.portraitSha]])assert.equal(createHash('sha256').update(readFileSync(new URL('../game-studio/'+file,import.meta.url))).digest('hex'),sha);for(const id of row.beats){const variant=presentationData.beats[id][0];assert.deepEqual(variant.cg,{mediaId:row.id,mode:'replace-stage'},id);assert.equal(variant.portraits,undefined,id);}}assert.equal(presentationData.beats['s01-common-01'][0].background,'s01-road-trip-van-interior');
});
