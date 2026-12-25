import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {presentationData} from '../game-studio/src/story.js';

import {readFileSync} from 'node:fs';
test('S04 batch 06 replaces genuine dialogue gaps with complete CG',()=>{
 const rows=[{"id": "s04-mitten-left-on-post", "beats": ["s04-common-20", "s04-common-21", "s04-common-22"], "desktopSha": "1b6de6d1fe78aba3f1259009292848c323b7e884b7705fca7b30b373e2afffed", "portraitSha": "4497433e812ec6bffdeb341ce8e0341111f11345154ebe97529b486abdeb93cb"}, {"id": "s04-return-van-nick-wakes", "beats": ["s04-common-72", "s04-common-73", "s04-common-74", "s04-common-75"], "desktopSha": "f21364a8b8a3ae884ef59adfef3e5bceb1bb4ef4053ed3810814dd600365356a", "portraitSha": "1f75cde0e4f0727b7e8d048479d8ed1307bc8d7a68cc14094764ad9b34258d7d"}, {"id": "s04-alice-damir-understood-silence", "beats": ["s04-after-message-01", "s04-after-silence-01"], "desktopSha": "6fbf3831a4de25f36a361b7ca3c8a30c44e4d7de2e0f3655873163e5d32742c6", "portraitSha": "cd5b70e9767ac48bdd49622dd4736baa3a9055aee6e2ccb2ebe38e82c448b418"}];
 for(const row of rows){const media=presentationData.media[row.id];assert.equal(media?.kind,'cg',row.id);for(const [file,sha] of [[media.src,row.desktopSha],['assets/vis-'+row.id+'-portrait.png',row.portraitSha]])assert.equal(createHash('sha256').update(readFileSync(new URL('../game-studio/'+file,import.meta.url))).digest('hex'),sha);for(const id of row.beats){const variant=presentationData.beats[id][0];assert.deepEqual(variant.cg,{mediaId:row.id,mode:'replace-stage'},id);assert.equal(variant.portraits,undefined,id);}}assert.equal(presentationData.beats['s01-common-01'][0].background,'s01-road-trip-van-interior');
});

test('S04 walking transition reuses verified matching group shot',()=>{for(const [beat,media] of Object.entries({"s04-common-23": "s04-four-friends-windy-trail", "s04-pacing-enter-90-choice": "s04-four-friends-windy-trail"})){assert.deepEqual(presentationData.beats[beat][0].cg,{mediaId:media,mode:'replace-stage'},beat);assert.equal(presentationData.media[media].kind,'cg')}});
