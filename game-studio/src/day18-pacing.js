import { interactionBeats } from './original-interactive-beats.js';

// Pinned source paragraph thresholds. Run after day-15 echo restoration.
// Never count echo text as an original paragraph or modify relationship flags.
export function restoreDay18Pacing(scenes, { t, beats }) {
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
  const flag = id => ({ flag: id });
  const all = (...terms) => ({ all: terms });
  const dispatch = (id, routes) => add({ id, beats: [{
    id: id + '-choice', type: 'choice',
    choices: routes.map(([code, when, targetSceneId]) => ({
      id: code, label: t('Продолжить'), when, targetSceneId,
    })),
  }] });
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


  for (const [prefix,count] of [['s36',3],['s51',3],['s54',4],['s57',3],['s64',3],['s60',2]]) {
    split(prefix+'-intro',count,prefix+'-intro-tail',prefix+'-c90');
    insert(prefix,prefix+'-intro-tail');
  }
  // S37 and S39: active (3 opening paragraphs) reaches threshold 4
  // on the first C1 response paragraph. Paused (1 opening paragraph)
  // reaches threshold 4 on the common paragraph, after both response paragraphs.
  for (const [prefix,earlier] of [['s37','s32'],['s39','s34']]) {
    const active=flag(earlier+'-status-active'), paused=flag(earlier+'-status-paused');
    const continues=flag(prefix+'-status-continues'), closed=flag(prefix+'-status-closed');
    const common=get(prefix+'-common').nextSceneId;
    for (const code of ['a','b']) {
      const id=prefix+'-c1-'+code;
      split(id,1,id+'-tail',id+'-after-one');
      dispatch(id+'-after-one',[
        ['active',active,prefix+'-c90'],['paused',paused,id+'-tail'],
      ]);
    }
    redirect(prefix+'-common',common,prefix+'-after-common');
    dispatch(prefix+'-after-common',[
      ['active',active,common],['paused',paused,prefix+'-c90'],
    ]);
    insert(prefix,prefix+'-c90-resume');
    dispatch(prefix+'-c90-resume',[
      ['active-a',all(active,continues),prefix+'-c1-a-tail'],
      ['active-b',all(active,closed),prefix+'-c1-b-tail'],
      ['paused',paused,common],
    ]);
  }
  // S38 active opening contains four paragraphs, paused only one.
  redirect('s38-active-tail','s38-c1','s38-c90');
  redirect('s38-common','s38-status-dispatch','s38-after-common');
  dispatch('s38-after-common',[
    ['active',flag('s33-status-active'),'s38-status-dispatch'],
    ['paused',flag('s33-status-paused'),'s38-c90'],
  ]);
  insert('s38','s38-c90-resume');
  dispatch('s38-c90-resume',[
    ['active',flag('s33-status-active'),'s38-c1'],
    ['paused',flag('s33-status-paused'),'s38-status-dispatch'],
  ]);
  // S40 always has two original opening paragraphs plus one C1 response.
  for (const code of ['a','b']) redirect('s40-c1-'+code,'s40-common','s40-c90');
  insert('s40','s40-common');
  return [...nodes.values()];
}
