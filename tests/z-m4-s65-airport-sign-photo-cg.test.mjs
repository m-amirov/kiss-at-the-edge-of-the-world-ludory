import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {presentationData} from '../game-studio/src/story.js';

import {readFileSync} from 'node:fs';
test('S65 Alice photographs the sign have complete CG',()=>{
 const rows=[{"id": "s65-alice-photographs-sign", "beats": ["s65-guesthouse-49", "s65-guesthouse-50"], "desktopSha": "fdc1b89a96d681f9f52bb3540a809a32cae87ee57fa8ce37a26b186e18623819", "portraitSha": "16ad9b4f7d9555b82a032c2f8c129ab6a43c07f0e32b05e9bfd0ea3116e22b11"}];
 for(const row of rows){const media=presentationData.media[row.id];assert.equal(media?.kind,'cg',row.id);for(const [file,sha] of [[media.src,row.desktopSha],['assets/vis-'+row.id+'-portrait.png',row.portraitSha]])assert.equal(createHash('sha256').update(readFileSync(new URL('../game-studio/'+file,import.meta.url))).digest('hex'),sha);for(const id of row.beats){const variant=presentationData.beats[id][0];assert.deepEqual(variant.cg,{mediaId:row.id,mode:'replace-stage'},id);assert.equal(variant.portraits,undefined,id);}}assert.equal(presentationData.beats['s01-common-01'][0].background,'s01-road-trip-van-interior');
});
