// R02.7.1a: relocate existing authored choice nodes, not duplicate them.
// Source: original literary-pacing.js and pinned S65/S03 source positions.
// All canonical beat IDs and existing authored option/answer IDs are retained.
export function correctS65S03Pacing(scenes) {
  const nodes = new Map(scenes.map(node => [node.id, { ...node, beats: [...node.beats] }]));
  const get = id => {
    const node = nodes.get(id);
    if (!node) throw new Error('Missing pacing scene ' + id);
    return node;
  };
  const redirect = (id, expected, target) => {
    const node = get(id);
    if (node.nextSceneId !== expected) throw new Error('Unexpected canonical continuation ' + id);
    node.nextSceneId = target;
  };
  const split = (id, count, tail, next) => {
    const node = get(id);
    if (nodes.has(tail) || count < 1 || count >= node.beats.length ||
        node.beats.slice(0, count).some(b => b.type !== 'dialogue')) {
      throw new Error('Invalid authored paragraph split ' + id);
    }
    const suffix = { id: tail, beats: node.beats.slice(count) };
    if (node.nextSceneId) suffix.nextSceneId = node.nextSceneId;
    nodes.set(tail, suffix);
    node.beats = node.beats.slice(0, count);
    node.nextSceneId = next;
  };

  // S65 is unconditional: 106 source paragraphs; targets 35 and 70.
  split('s65-guesthouse',35,'s65-guesthouse-middle','s65-c90');
  split('s65-guesthouse-middle',35,'s65-guesthouse-tail','s65-c91');
  redirect('s65-guesthouse-tail','s65-c90','s03-editorial');
  for (const code of ['a','b']) {
    redirect('s65-c90-answer-'+code,'s65-c91','s65-guesthouse-middle');
    redirect('s65-c91-answer-'+code,'s03-s65-c90-echo-route','s65-guesthouse-tail');
  }

  // The actual source echoes after paragraph one, not before S03.
  split('s03-editorial',1,'s03-editorial-tail','s03-s65-c90-echo-route');
  const dispatch = get('s03-s65-c90-echo-route');
  if (dispatch.beats.length !== 1 || dispatch.beats[0].id !== 's03-s65-c90-echo-dispatch' ||
      dispatch.beats[0].choices.map(o=>o.id).join(',') !== 'a,b,legacy') {
    throw new Error('Unexpected existing S65 echo dispatch');
  }
  dispatch.beats = [{ ...dispatch.beats[0], choices: dispatch.beats[0].choices
    .filter(o=>o.id !== 'legacy').map(o=>({ ...o, when:{ all:[
      {flag:'s65-extra-c90-'+o.id},
      {not:{flag:'s65-extra-c90-'+(o.id==='a'?'b':'a')}},
    ]} })) }];
  for (const code of ['a','b']) {
    redirect('s03-s65-c90-echo-'+code,'s03-editorial','s03-editorial-tail');
  }

  // S03: 16 opening + 1 career + 11 coffee = 28.
  // 16 + 1 + 14 coffee + 3 seat + 22 waterfront = 56.
  // All career and seat branches have equal counts.
  split('s03-coffee',11,'s03-coffee-tail','s03-c90');
  split('s03-waterfront',22,'s03-waterfront-tail','s03-c91');
  for (const code of ['a','b']) {
    redirect('s03-c90-answer-'+code,'s03-c91','s03-coffee-tail');
    redirect('s03-c91-answer-'+code,'s04-intro','s03-waterfront-tail');
  }
  redirect('s03-message','s03-c90','s04-intro');
  redirect('s03-silence','s03-c90','s04-intro');
  return [...nodes.values()];
}
