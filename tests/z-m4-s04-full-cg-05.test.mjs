import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {presentationData} from '../game-studio/src/story.js';

import {readFileSync} from 'node:fs';
test('S04 batch 05 replaces genuine dialogue gaps with complete CG',()=>{
 const rows=[{"id": "s04-nick-holds-lost-mitten", "beats": ["s04-common-10", "s04-common-11", "s04-common-12", "s04-common-13", "s04-common-14"], "desktopSha": "d5537b416065e6ebb3573ec9bdeb9b54f166482c0b8c2c701248a866c9437520", "portraitSha": "e16c707d57d2cf861d5a6451c9052971ab78765d43f2e415f5cdbfe258102f33"}, {"id": "s04-alice-eric-overheard-question", "beats": ["s04-common-15", "s04-common-16", "s04-common-17", "s04-common-18", "s04-common-19"], "desktopSha": "f021483ee25486cc23948c2e9ad99fd7b093e4868592338cdb2c5ec2da2501b3", "portraitSha": "33510185ca3f5009c5223b59b0ed738999e3612bc73834552292d69875e62ee8"}];
 for(const row of rows){const media=presentationData.media[row.id];assert.equal(media?.kind,'cg',row.id);for(const [file,sha] of [[media.src,row.desktopSha],['assets/vis-'+row.id+'-portrait.png',row.portraitSha]])assert.equal(createHash('sha256').update(readFileSync(new URL('../game-studio/'+file,import.meta.url))).digest('hex'),sha);for(const id of row.beats){const variant=presentationData.beats[id][0];assert.deepEqual(variant.cg,{mediaId:row.id,mode:'replace-stage'},id);assert.equal(variant.portraits,undefined,id);}}assert.equal(presentationData.beats['s01-common-01'][0].background,'s01-road-trip-van-interior');
});
