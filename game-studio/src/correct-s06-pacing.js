// Restore C90/C91 at 32/64 authored paragraphs, including each weather path.
export function correctS06Pacing(scenes, text) {
  const nodes = new Map(scenes.map(node => [node.id, node]));
  const get = id => {
    const node = nodes.get(id);
    if (!node) throw new Error('Missing S06 pacing node ' + id);
    return node;
  };
  const add = node => {
    if (nodes.has(node.id)) throw new Error('Duplicate S06 pacing node ' + node.id);
    nodes.set(node.id, node);
  };
  const redirect = (id, from, to) => {
    const node = get(id);
    if (node.nextSceneId !== from) throw new Error('Unexpected S06 transition ' + id);
    nodes.set(id, {...node, nextSceneId:to});
  };
  const gate = (id, longTarget, shortTarget) => add({id, beats:[{
    id:id+'-choice', type:'choice',
    choices:[
      {id:'erik',label:text('Продолжить'),when:{flag:'weather-choice-erik'},targetSceneId:longTarget},
      {id:'other',label:text('Продолжить'),when:{any:[{flag:'weather-choice-nick'},
        {flag:'weather-choice-damir'}]},targetSceneId:shortTarget},
    ],
  }]});
  const common = get('s06-common-b');
  if (common.nextSceneId || common.beats.length !== 84 ||
      common.beats.at(-1).id !== 's06-eric-choice' ||
      common.beats.slice(0,-1).some(b=>b.type!=='dialogue')) {
    throw new Error('Unexpected S06 canonical common scene');
  }
  for(const [id,count] of [['s06-intro',9],['s06-weather-erik',3],['s06-weather-other',1],
    ['s06-common-a',1],['s06-seat-eric',1],['s06-seat-other',1]]) {
    if(get(id).beats.filter(b=>b.type==='dialogue').length!==count) {
      throw new Error('Unexpected S06 prefix length '+id);
    }
  }
  // The actual opening is 14 paragraphs on Erik weather, 12 otherwise.
  // Both routes read every common beat once, but the two shared windows
  // are on opposite sides of the respective choices.
  nodes.set(common.id,{...common,beats:common.beats.slice(0,18),nextSceneId:'s06-pacing-enter-90'});
  add({id:'s06-common-19-20',beats:common.beats.slice(18,20),nextSceneId:'s06-pacing-after-20'});
  add({id:'s06-common-middle',beats:common.beats.slice(20,50),nextSceneId:'s06-pacing-enter-91'});
  add({id:'s06-common-51-52',beats:common.beats.slice(50,52),nextSceneId:'s06-pacing-after-52'});
  add({id:'s06-common-tail',beats:common.beats.slice(52)});
  gate('s06-pacing-enter-90','s06-c90','s06-common-19-20');
  gate('s06-pacing-after-20','s06-common-middle','s06-c90');
  gate('s06-pacing-resume-90','s06-common-19-20','s06-common-middle');
  gate('s06-pacing-enter-91','s06-c91','s06-common-51-52');
  gate('s06-pacing-after-52','s06-common-tail','s06-c91');
  gate('s06-pacing-resume-91','s06-common-51-52','s06-common-tail');
  for(const option of ['a','b']) {
    redirect('s06-c90-answer-'+option,'s06-c91','s06-pacing-resume-90');
    redirect('s06-c91-answer-'+option,'s07-intro','s06-pacing-resume-91');
  }
  for(const id of ['s06-favorite-place','s06-music']) redirect(id,'s06-c90','s07-intro');
  return [...nodes.values()];
}
