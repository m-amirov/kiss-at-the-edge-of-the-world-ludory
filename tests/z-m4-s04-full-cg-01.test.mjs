import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {presentationData} from '../game-studio/src/story.js';

import {readFileSync} from 'node:fs';
test('S04 batch 01 replaces genuine dialogue gaps with complete CG',()=>{
 const rows=[{"id": "s04-damir-hat-joke", "beats": ["s04-intro-06", "s04-intro-07", "s04-intro-08", "s04-intro-09", "s04-intro-10", "s04-intro-11", "s04-intro-12"], "desktopSha": "31f9a66347e1f7028d560241e8de2e71ff837038ab31c49f1765c0414db83460", "portraitSha": "4c8725f416c9b329152e6d1956ac69b7d87cee2701fd52096413de412c35a095"}, {"id": "s04-nick-camera-away", "beats": ["s04-declined-02", "s04-declined-03", "s04-declined-04"], "desktopSha": "0113f7143006eac93ba47705d10b94bf1229862e01688aefdc8278b523acb82f", "portraitSha": "f8ece71d9fe23fcdb77a6e76394523a055c23af504eb2c378465f755e77db7c1"}];
 for(const row of rows){const media=presentationData.media[row.id];assert.equal(media?.kind,'cg',row.id);for(const [file,sha] of [[media.src,row.desktopSha],['assets/vis-'+row.id+'-portrait.png',row.portraitSha]])assert.equal(createHash('sha256').update(readFileSync(new URL('../game-studio/'+file,import.meta.url))).digest('hex'),sha);for(const id of row.beats){const variant=presentationData.beats[id][0];assert.deepEqual(variant.cg,{mediaId:row.id,mode:'replace-stage'},id);assert.equal(variant.portraits,undefined,id);}}assert.equal(presentationData.beats['s01-common-01'][0].background,'s01-road-trip-van-interior');
});
