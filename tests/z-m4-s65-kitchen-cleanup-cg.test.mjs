import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {presentationData} from '../game-studio/src/story.js';

import {readFileSync} from 'node:fs';
test('S65 group cleans the unlocked kitchen have complete CG',()=>{
 const rows=[{"id": "s65-group-cleans-unlocked-kitchen", "beats": ["s65-guesthouse-48"], "desktopSha": "94d5f803deef0a091ec8f9474522f75e986cfe6ba37dc463a8231b90a8ad2965", "portraitSha": "a2687eac4f3bf4993dc16518e4fd7835ca8867b5b33c3e8c922deaa043626b70"}];
 for(const row of rows){const media=presentationData.media[row.id];assert.equal(media?.kind,'cg',row.id);for(const [file,sha] of [[media.src,row.desktopSha],['assets/vis-'+row.id+'-portrait.png',row.portraitSha]])assert.equal(createHash('sha256').update(readFileSync(new URL('../game-studio/'+file,import.meta.url))).digest('hex'),sha);for(const id of row.beats){const variant=presentationData.beats[id][0];assert.deepEqual(variant.cg,{mediaId:row.id,mode:'replace-stage'},id);assert.equal(variant.portraits,undefined,id);}}assert.equal(presentationData.beats['s01-common-01'][0].background,'s01-road-trip-van-interior');
});
