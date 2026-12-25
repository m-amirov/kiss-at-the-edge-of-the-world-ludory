import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {presentationData} from '../game-studio/src/story.js';

import {readFileSync} from 'node:fs';
test('S02 van itinerary explanation has complete Alice CG',()=>{
 const rows=[{"id": "s02-alice-route-map-in-van", "beats": ["s02-road-10", "s02-road-11", "s02-road-12", "s02-road-13", "s02-road-14", "s02-road-15"], "desktopSha": "b873f4afa96ebde20f246bd39697fb69033933d871634c653d6501a56f257867", "portraitSha": "832b54efcf4736199549422e22c12ad6d4c9eea5c063b77a83a1a390e6c8a645"}];
 for(const row of rows){const media=presentationData.media[row.id];assert.equal(media?.kind,'cg',row.id);for(const [file,sha] of [[media.src,row.desktopSha],['assets/vis-'+row.id+'-portrait.png',row.portraitSha]])assert.equal(createHash('sha256').update(readFileSync(new URL('../game-studio/'+file,import.meta.url))).digest('hex'),sha);for(const id of row.beats){const variant=presentationData.beats[id][0];assert.deepEqual(variant.cg,{mediaId:row.id,mode:'replace-stage'},id);assert.equal(variant.portraits,undefined,id);}}assert.equal(presentationData.beats['s02-road-09'][0].background,'s01-road-trip-van-interior');
});
