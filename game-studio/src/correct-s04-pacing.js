// S04 C90/C91 occur after 42/85 actually read authored paragraphs.
export function correctS04Pacing(scenes, text) {
  const nodes = new Map(scenes.map(node => [node.id, node]));
  const get = id => {
    const node = nodes.get(id);
    if (!node) throw new Error('Missing S04 pacing node ' + id);
    return node;
  };
  const add = node => {
    if (nodes.has(node.id)) throw new Error('Duplicate S04 pacing node ' + node.id);
    nodes.set(node.id, node);
  };
  const negotiated = {flag:'consent-camera-negotiated'};
  const standard = {any:[{flag:'consent-camera-accepted'}, {flag:'consent-camera-declined-respected'}]};
  const gate = (id, standardTarget, negotiatedTarget) => add({id, beats:[{
    id:id+'-choice', type:'choice',
    choices:[
      {id:'standard',label:text('Продолжить'),when:{all:[standard,{not:negotiated}]},targetSceneId:standardTarget},
      {id:'negotiated',label:text('Продолжить'),when:{all:[negotiated,{not:standard}]},targetSceneId:negotiatedTarget},
    ],
  }]});
  const after = (id, expected, target) => {
    const node=get(id);
    if (node.nextSceneId!==expected) throw new Error('Unexpected S04 transition '+id);
    nodes.set(id,{...node,nextSceneId:target});
  };
  const common=get('s04-common');
  if (common.nextSceneId || common.beats.length!==109 ||
      common.beats.at(-1).id!=='s04-s03-dispatch' ||
      common.beats.slice(0,-1).some(b=>b.type!=='dialogue')) {
    throw new Error('Unexpected S04 canonical common scene');
  }
  // 15 opening + 4 camera-answer paragraphs (3 for negotiated).
  // Common paragraphs 24 and 67 therefore fall on opposite sides of the
  // same interaction depending on consent. Keep a single copy of each beat.
  nodes.set(common.id,{...common,beats:common.beats.slice(0,23),nextSceneId:'s04-pacing-enter-90'});
  add({id:'s04-common-24',beats:common.beats.slice(23,24),nextSceneId:'s04-pacing-after-24'});
  add({id:'s04-common-middle',beats:common.beats.slice(24,66),nextSceneId:'s04-pacing-enter-91'});
  add({id:'s04-common-67',beats:common.beats.slice(66,67),nextSceneId:'s04-pacing-after-67'});
  add({id:'s04-common-tail',beats:common.beats.slice(67)});

  gate('s04-pacing-enter-90','s04-c90','s04-common-24');
  gate('s04-pacing-after-24','s04-common-middle','s04-c90');
  gate('s04-pacing-resume-90','s04-common-24','s04-common-middle');
  gate('s04-pacing-enter-91','s04-c91','s04-common-67');
  gate('s04-pacing-after-67','s04-common-tail','s04-c91');
  gate('s04-pacing-resume-91','s04-common-67','s04-common-tail');

  for (const option of ['a','b']) {
    after('s04-c90-answer-'+option,'s04-c91','s04-pacing-resume-90');
    after('s04-c91-answer-'+option,'s05-intro','s04-pacing-resume-91');
  }
  after('s04-after-message','s04-c90','s05-intro');
  after('s04-after-silence','s04-c90','s05-intro');
  return [...nodes.values()];
}
