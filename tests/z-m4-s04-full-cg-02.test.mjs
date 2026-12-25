import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {presentationData} from '../game-studio/src/story.js';

import {readFileSync} from 'node:fs';
test('S04 batch 02 replaces genuine dialogue gaps with complete CG',()=>{
 const rows=[{"id": "s04-nick-asks-camera-consent", "beats": ["s04-intro-13", "s04-intro-14", "s04-intro-15", "s04-camera-consent-choice", "s04-accepted-01", "s04-declined-01", "s04-negotiated-01"], "desktopSha": "05761d520342addc991674d55192ee3f03658d5570f6ccb8b22bcc7335b1713e", "portraitSha": "a9cc1bb893bd48ca1209a25ff9a7222dcec42e8e8cf818233cefc0af02f42864"}];
 for(const row of rows){const media=presentationData.media[row.id];assert.equal(media?.kind,'cg',row.id);for(const [file,sha] of [[media.src,row.desktopSha],['assets/vis-'+row.id+'-portrait.png',row.portraitSha]])assert.equal(createHash('sha256').update(readFileSync(new URL('../game-studio/'+file,import.meta.url))).digest('hex'),sha);for(const id of row.beats){const variant=presentationData.beats[id][0];assert.deepEqual(variant.cg,{mediaId:row.id,mode:'replace-stage'},id);assert.equal(variant.portraits,undefined,id);}}assert.equal(presentationData.beats['s01-common-01'][0].background,'s01-road-trip-van-interior');
});
