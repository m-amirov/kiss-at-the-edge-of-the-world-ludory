import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {presentationData} from '../game-studio/src/story.js';

import {readFileSync} from 'node:fs';
test('S04 batch 03 replaces genuine dialogue gaps with complete CG',()=>{
 const rows=[{"id": "s04-alice-reviews-consented-clip", "beats": ["s04-accepted-02", "s04-accepted-03", "s04-accepted-04"], "desktopSha": "7ef35cac82ba77a8123f16cf35f1d8597881a97ed8f63cd93dd80507e1275bc7", "portraitSha": "b94c42aff7752647e02285d20ea2442508b84ee07f48e0ca396ba0bc8ef6d095"}, {"id": "s04-four-friends-timer-photo", "beats": ["s04-negotiated-02", "s04-negotiated-03"], "desktopSha": "194f87a9e985e19496be559a7e0b7424b81ab2b9fa15b8ea5770cf252fd69dea", "portraitSha": "2495169990dc0c1fd7cdfc737fc5d6fb13c37ebd4988fe6fc413d2158df122cf"}];
 for(const row of rows){const media=presentationData.media[row.id];assert.equal(media?.kind,'cg',row.id);for(const [file,sha] of [[media.src,row.desktopSha],['assets/vis-'+row.id+'-portrait.png',row.portraitSha]])assert.equal(createHash('sha256').update(readFileSync(new URL('../game-studio/'+file,import.meta.url))).digest('hex'),sha);for(const id of row.beats){const variant=presentationData.beats[id][0];assert.deepEqual(variant.cg,{mediaId:row.id,mode:'replace-stage'},id);assert.equal(variant.portraits,undefined,id);}}assert.equal(presentationData.beats['s01-common-01'][0].background,'s01-road-trip-van-interior');
});
