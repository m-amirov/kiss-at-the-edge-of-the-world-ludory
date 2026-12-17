import { interactionBeats } from './original-interactive-beats.js';

// Pinned EP10 paragraph thresholds. Preserve the existing departure/epilogue
// ordering and all seven terminal IDs. Existing S02→S41 echo is unchanged
// in this pass; its exact first-paragraph position belongs to R02.7.
export function restoreFinalePacing(scenes, { t, beats }) {
  const nodes = new Map(scenes.map(node => [node.id, { ...node, beats: [...node.beats] }]));
  const add = node => {
    if (nodes.has(node.id)) throw new Error('Duplicate pacing scene ' + node.id);
    nodes.set(node.id, node);
  };
  const get = id => {
    const node = nodes.get(id);
    if (!node) throw new Error('Missing canonical pacing scene ' + id);
    return node;
  };
  const split = (id, count, tail, next) => {
    const node = get(id);
    if (count < 1 || count >= node.beats.length ||
        node.beats.slice(0, count).some(b => b.type !== 'dialogue')) {
      throw new Error('Invalid authored paragraph split ' + id);
    }
    const suffix = { id: tail, beats: node.beats.slice(count) };
    if (node.nextSceneId) suffix.nextSceneId = node.nextSceneId;
    add(suffix);
    node.beats = node.beats.slice(0, count);
    node.nextSceneId = next;
  };
  const redirect = (id, expected, target) => {
    const node = get(id);
    if (node.nextSceneId !== expected) throw new Error('Unexpected canonical continuation ' + id);
    node.nextSceneId = target;
  };
  const insert = (prefix, resume) => {
    const source = interactionBeats[prefix.toUpperCase()];
    if (source?.length !== 1 || source[0].options.map(o => o.code).join(',') !== 'A,B') {
      throw new Error('Pinned source interaction changed: ' + prefix);
    }
    const id = prefix + '-c90';
    add({ id, beats: [
      { id: id + '-prompt', type: 'dialogue', text: t(source[0].question) },
      { id: id + '-choice', type: 'choice', choices: source[0].options.map(o => ({
        id: o.code.toLowerCase(), label: t(o.label), targetSceneId: id + '-answer-' + o.code.toLowerCase(),
      })) },
    ] });
    for (const o of source[0].options) {
      const answer = id + '-answer-' + o.code.toLowerCase();
      add({ id: answer, beats: beats(answer, o.text), nextSceneId: resume });
    }
  };



  for (const [prefix,count] of [['s41',5],['s43',2],['s44',3],['s45',2],['s46',2],['s47',2],['s48',2]]) {
    split(prefix+'-intro',count,prefix+'-intro-tail',prefix+'-c90');
    insert(prefix,prefix+'-intro-tail');
  }
  // S42 reaches paragraph two on every route; only Damir has a suffix.
  redirect('s42-eric','s42-c1-choice','s42-c90');
  redirect('s42-nick','s42-c1-choice','s42-c90');
  split('s42-damir',2,'s42-damir-tail','s42-c90');
  insert('s42','s42-c90-resume');
  add({ id:'s42-c90-resume', beats:[{
    id:'s42-c90-resume-choice', type:'choice',
    choices:['eric','nick','damir'].map(routeId=>({
      id:routeId, routeId, label:t('Продолжить'),
      targetSceneId:routeId==='damir'?'s42-damir-tail':'s42-c1-choice',
    })),
  }] });
  return [...nodes.values()];
}
