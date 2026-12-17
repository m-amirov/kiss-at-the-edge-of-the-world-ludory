import { interactionBeats, interactionEchoes } from './original-interactive-beats.js';

// Source: literary-pacing.js at 1e775f1; S58 9/19, S26 3/7, S27 6.
// Keep original beat IDs, route-lock effects and artwork anchors.
// S26-C90 is required by new action logs; legacy migration remains separate.
export function restoreS58S26S27Pacing(scenes, { t, beats }) {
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
  const any = (...terms) => ({ any: terms });
  const all = (...terms) => ({ all: terms });
  const not = term => ({ not: term });
  const evening = name => flag('s17-evening-' + name);
  const shop = name => flag('s58-shop-' + name);
  const route = name => ({ routeLock: name });
  const dispatch = (id, routes) => add({ id, beats: [{
    id: id + '-choice', type: 'choice',
    choices: routes.map(([code, when, targetSceneId]) => ({
      id: code, label: t('Продолжить'), when, targetSceneId,
    })),
  }] });
  const conditional = (id, when, yes, no) => dispatch(id, [
    ['insert', when, yes], ['continue', not(when), no],
  ]);
  // Keep the original first segment and all original beat IDs. Split a
  // dialogue-only prefix from its suffix (which may end in an existing choice).
  const split = (id, count, tail, next) => {
    const node = get(id);
    if (count < 1 || count >= node.beats.length ||
        node.beats.slice(0, count).some(beat => beat.type !== 'dialogue')) {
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
  const insert = (sourceId, index, resume, remember = false) => {
    const source = interactionBeats[sourceId]?.[index];
    if (!source || source.options.map(o => o.code).join(',') !== 'A,B') {
      throw new Error('Pinned source interaction changed: ' + sourceId);
    }
    const id = sourceId.toLowerCase() + '-c' + (90 + index);
    add({ id, beats: [
      { id: id + '-prompt', type: 'dialogue', text: t(source.question) },
      { id: id + '-choice', type: 'choice', choices: source.options.map(option => ({
        id: option.code.toLowerCase(), label: t(option.label),
        targetSceneId: id + '-answer-' + option.code.toLowerCase(),
          ...(remember ? { effects: [{ op: 'flag_set', id: 's26-extra-c90-' + option.code.toLowerCase(), value: true }] } : {}),
      })) },
    ] });
    for (const option of source.options) {
      const answer = id + '-answer-' + option.code.toLowerCase();
      add({ id: answer, beats: beats(answer, option.text), nextSceneId: resume });
    }
  };


  // Seven common introductory paragraphs, then two from any shopping branch.
  for (const name of ['eric', 'nick', 'damir']) {
    const id = 's58-choice-' + name;
    split(id, 2, id + '-tail', 's58-c90');
  }
  redirect('s58-choice-alone', 's58-common-a', 's58-c90');
  insert('S58', 0, 's58-c90-resume');
  dispatch('s58-c90-resume', [
    ...['eric', 'nick', 'damir'].map(name => [name, shop(name), 's58-choice-' + name + '-tail']),
    ['alone', shop('alone'), 's58-common-a'],
  ]);
  // Each shopping path hits paragraph 19 at exactly one of these gates.
  split('s58-common-b', 1, 's58-common-b-after-one', 's58-after-common-one');
  split('s58-common-b-after-one', 1, 's58-common-b-after-two', 's58-after-common-two');
  split('s58-common-b-after-two', 5, 's58-common-b-after-seven', 's58-after-common-seven');
  conditional('s58-after-common-one', shop('damir'), 's58-c91', 's58-common-b-after-one');
  conditional('s58-after-common-two', any(shop('eric'), shop('nick')), 's58-c91', 's58-common-b-after-two');
  conditional('s58-after-common-seven', shop('alone'), 's58-c91', 's58-common-b-after-seven');
  insert('S58', 1, 's58-c91-resume');
  dispatch('s58-c91-resume', [
    ['damir', shop('damir'), 's58-common-b-after-one'],
    ['eric-or-nick', any(shop('eric'), shop('nick')), 's58-common-b-after-two'],
    ['alone', shop('alone'), 's58-common-b-after-seven'],
  ]);
  // C90 before the only canonical route-lock choice; C91 after four more
  // paragraphs. Alice's fourth paragraph is in the prior-evening callback.
  split('s26-intro', 3, 's26-route-decision', 's26-c90');
  insert('S26', 0, 's26-route-decision', true);
  for (const name of ['eric', 'nick', 'damir']) {
    const id = 's26-choice-' + name;
    split(id, 4, id + '-tail', 's26-c91');
  }
  for (const name of ['eric', 'nick']) {
    const id = 's26-callback-alice-' + name;
    split(id, 1, id + '-tail', 's26-c91');
  }
  for (const name of ['damir', 'self']) {
    redirect('s26-callback-alice-' + name, 's26-common-alice', 's26-c91');
  }
  insert('S26', 1, 's26-c91-resume');
  dispatch('s26-c91-resume', [
    ...['eric', 'nick', 'damir'].map(name => [name, route(name), 's26-choice-' + name + '-tail']),
    ...['eric', 'nick'].map(name => ['alice-' + name, all(route('alice'), evening(name)), 's26-callback-alice-' + name + '-tail']),
    ['alice-other', all(route('alice'), any(evening('damir'), evening('self'))), 's26-common-alice'],
  ]);
  // Original echo immediately follows the first readable paragraph of S27.
  const echo = interactionEchoes.S27?.[0];
  if (echo?.[0] !== 'S26-C90' || echo.length !== 3) throw new Error('Pinned S27 echo changed');
  split('s27-intro', 1, 's27-intro-after-one', 's27-s26-c90-echo-dispatch');
  dispatch('s27-s26-c90-echo-dispatch', ['a', 'b'].map(code => [
    code, all(flag('s26-extra-c90-' + code), not(flag('s26-extra-c90-' + (code === 'a' ? 'b' : 'a')))),
    's27-s26-c90-echo-' + code,
  ]));
  for (const [i, code] of ['a','b'].entries()) {
    const id = 's27-s26-c90-echo-' + code;
    add({ id, beats: beats(id, echo[i + 1]), nextSceneId: 's27-intro-after-one' });
  }
  split('s27-intro-after-one', 5, 's27-intro-after-six', 's27-c90');
  insert('S27', 0, 's27-intro-after-six');
  return [...nodes.values()];
}
