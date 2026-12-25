import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {presentationData} from '../game-studio/src/story.js';

import {readFileSync} from 'node:fs';
test('S03 editor call and career reflection have complete CG',()=>{
 const rows=[{"id": "s03-alice-editor-morning-call", "beats": ["s03-editorial-03", "s03-editorial-04", "s03-editorial-05", "s03-editorial-06", "s03-editorial-07", "s03-editorial-08", "s03-editorial-09", "s03-editorial-10", "s03-editorial-11", "s03-editorial-12", "s03-editorial-13", "s03-editorial-14", "s03-editorial-15"], "desktopSha": "c870c22b87c05464028bce9d11d83d95d4993ec6311bd0617e3e02f5fa46c3b4", "portraitSha": "70f4f66ab2c3cfffc3b580cafde4596b505fcd19495308b3dd9e25cf6c8b6699"}, {"id": "s03-alice-career-notebook", "beats": ["s03-editorial-16", "s03-career-dispatch", "s03-career-people-01", "s03-career-place-01", "s03-career-own-01"], "desktopSha": "2e34a9a6c65d953ed7ab76cd2d4ca314b1d47d3b4052046d858eac35c2557e29", "portraitSha": "51f3d8a58578109d63d065d80fc25eac42cfa873daebf22e4a6cffe751c45a8b"}];
 for(const row of rows){const media=presentationData.media[row.id];assert.equal(media?.kind,'cg',row.id);for(const [file,sha] of [[media.src,row.desktopSha],['assets/vis-'+row.id+'-portrait.png',row.portraitSha]])assert.equal(createHash('sha256').update(readFileSync(new URL('../game-studio/'+file,import.meta.url))).digest('hex'),sha);for(const id of row.beats){const variant=presentationData.beats[id][0];assert.deepEqual(variant.cg,{mediaId:row.id,mode:'replace-stage'},id);assert.equal(variant.portraits,undefined,id);}}assert.equal(presentationData.beats['s03-editorial-01'][0].background,'guesthouse-morning');assert.equal(presentationData.beats['s03-editorial-02'][0].background,'guesthouse-morning');
});
