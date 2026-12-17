import { interactionBeats, interactionEchoes } from './original-interactive-beats.js';

// Pinned original literary-pacing.js (1e775f1): paragraph thresholds, not
// node counts. Echoes follow paragraph one and never change romance status.
export function restoreDay15Pacing(scenes, { t, beats }) {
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
  const any = (...terms) => ({ any: terms });
  const not = term => ({ not: term });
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
  const insert = (prefix, resume, remember = false) => {
    const source = interactionBeats[prefix.toUpperCase()];
    if (source?.length !== 1 || source[0].options.map(o => o.code).join(',') !== 'A,B') {
      throw new Error('Pinned source interaction changed: ' + prefix);
    }
    const id = prefix + '-c90';
    add({ id, beats: [
      { id: id + '-prompt', type: 'dialogue', text: t(source[0].question) },
      { id: id + '-choice', type: 'choice', choices: source[0].options.map(o => ({
        id: o.code.toLowerCase(), label: t(o.label), targetSceneId: id + '-answer-' + o.code.toLowerCase(),
        ...(remember ? { effects: [{ op: 'flag_set', id: prefix + '-extra-c90-' + o.code.toLowerCase(), value: true }] } : {}),
      })) },
    ] });
    for (const o of source[0].options) {
      const answer = id + '-answer-' + o.code.toLowerCase();
      add({ id: answer, beats: beats(answer, o.text), nextSceneId: resume });
    }
  };

  // Before the canonical choice, in unconditional introductory prose.
  for (const [prefix, count] of [['s32',7],['s33',5],['s34',6],['s35',2],['s63',2]]) {
    split(prefix + '-intro', count, prefix + '-intro-tail', prefix + '-c90');
    insert(prefix, prefix + '-intro-tail', prefix !== 's63');
  }
  // Active opening contains three paragraphs; paused opening only one.
  // On paused branches C90 follows the C1 answer and common paragraph.
  for (const [prefix, earlier, c1] of [
    ['s50','s32','s50-c1'], ['s53','s33','s53-c1'], ['s56','s34','s56-c1-dispatch'],
  ]) {
    const active = flag(earlier + '-status-active'), paused = flag(earlier + '-status-paused');
    redirect(prefix + '-active', c1, prefix + '-c90');
    split(prefix + '-common', 1, prefix + '-common-tail', prefix + '-after-common');
    dispatch(prefix + '-after-common', [
      ['active', active, prefix + '-common-tail'], ['paused', paused, prefix + '-c90'],
    ]);
    insert(prefix, prefix + '-c90-resume');
    dispatch(prefix + '-c90-resume', [
      ['active', active, c1], ['paused', paused, prefix + '-common-tail'],
    ]);
  }

  // One source echo, immediately after paragraph one of either opening.
  // Both flags or neither flag are invalid for a visited source choice.
  for (const [target, earlier] of [['s37','s32'],['s38','s33'],['s39','s34'],['s40','s35']]) {
    const source = interactionEchoes[target.toUpperCase()]?.[0];
    if (source?.[0] !== earlier.toUpperCase() + '-C90' || source.length !== 3) {
      throw new Error('Pinned source echo changed: ' + target);
    }
    const stem = target + '-' + earlier + '-c90-echo';
    const a = flag(earlier + '-extra-c90-a'), b = flag(earlier + '-extra-c90-b');
    const routes = [['a',all(a,not(b)),stem+'-a'],['b',all(b,not(a)),stem+'-b']];
    let resume;
    if (target === 's40') {
      resume = target + '-intro-tail';
      split(target + '-intro', 1, resume, stem + '-dispatch');
      // S35 was not visited when romance ended later in S37/S38/S39.
      // Only a proven late-close path may omit its echo, not a missing flag
      // on a path that actually visited S35.
      const lateClose = any(...['s37','s38','s39'].map(id => flag(id + '-status-closed')));
      routes.push(['none',all(not(a),not(b),lateClose),resume]);
    } else {
      const activeTail = target + '-active-tail';
      split(target + '-active', 1, activeTail, stem + '-dispatch');
      redirect(target + '-paused', target + '-c1', stem + '-dispatch');
      resume = stem + '-resume';
      dispatch(resume, [
        ['active',flag(earlier + '-status-active'),activeTail],
        ['paused',flag(earlier + '-status-paused'),target + '-c1'],
      ]);
    }
    dispatch(stem + '-dispatch', routes);
    for (const [i, code] of ['a','b'].entries()) {
      const id = stem + '-' + code;
      add({ id, beats: beats(id, source[i+1]), nextSceneId: resume });
    }
  }
  return [...nodes.values()];
}
