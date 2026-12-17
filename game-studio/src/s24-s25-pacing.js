import { interactionBeats } from './original-interactive-beats.js';

// Source: literary-pacing.js at 1e775f1; S24 targets 9/18, S25 11/22.
// Split only at authored paragraph boundaries. All pre-existing beat IDs,
// prose, predicates and effects survive. Native single-eligible-choice
// dispatchers resume the interrupted branch without creating romance flags.
// Old action-log saves crossing these new splits require migration separately.
export function restoreS24S25Pacing(scenes, { t, beats }) {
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
  const eric = evening('eric'), nick = evening('nick');
  const damir = evening('damir'), self = evening('self');
  const ericOrSelf = any(eric, self);
  const limited = flag('nick-choice-limited-review');
  const noReview = flag('nick-choice-no-review');
  const scheduled = flag('damir-choice-scheduled-talk');
  const wait = flag('damir-choice-wait-with-boundary');
  const tea = flag('damir-dinner-tea-without-touch');
  const kissOrLeave = any(flag('damir-dinner-new-kiss'), flag('damir-dinner-leave'));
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
  const insert = (sourceId, index, resume) => {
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
      })) },
    ] });
    for (const option of source.options) {
      const answer = id + '-answer-' + option.code.toLowerCase();
      add({ id: answer, beats: beats(answer, option.text), nextSceneId: resume });
    }
  };

  // S24: six introductory paragraphs, then three of the selected evening.
  split('s24-evening-eric', 3, 's24-evening-eric-tail', 's24-c90');
  split('s24-evening-alice', 3, 's24-evening-alice-tail', 's24-c90');
  redirect('s24-evening-nick', 's24-contact-dispatch', 's24-c90');
  redirect('s24-evening-damir', 's24-contact-dispatch', 's24-c90');
  insert('S24', 0, 's24-c90-resume');
  dispatch('s24-c90-resume', [
    ['eric', eric, 's24-evening-eric-tail'],
    ['nick', nick, 's24-contact-dispatch'],
    ['damir', damir, 's24-contact-dispatch'],
    ['self', self, 's24-evening-alice-tail'],
  ]);

  // C91 at paragraph 18: Nick has four contact paragraphs; Eric/Alice
  // have four evening paragraphs; Damir reaches 18 after the first C1
  // response paragraph. Resume to exactly the next authored beat.
  split('s24-common-a', 5, 's24-common-a-tail', 's24-after-common-five');
  split('s24-common-a-tail', 3, 's24-c1-decision', 's24-after-common-eight');
  conditional('s24-after-common-five', nick, 's24-c91', 's24-common-a-tail');
  conditional('s24-after-common-eight', ericOrSelf, 's24-c91', 's24-c1-decision');
  for (const response of ['limited', 'no-review']) {
    const id = 's24-choice-' + response;
    split(id, 1, id + '-tail', id + '-after-one');
    conditional(id + '-after-one', damir, 's24-c91', id + '-tail');
  }
  insert('S24', 1, 's24-c91-resume');
  dispatch('s24-c91-resume', [
    ['nick', nick, 's24-common-a-tail'],
    ['eric-or-self', ericOrSelf, 's24-c1-decision'],
    ['damir-limited', all(damir, limited), 's24-choice-limited-tail'],
    ['damir-no-review', all(damir, noReview), 's24-choice-no-review-tail'],
  ]);

  // S25: nine introductory paragraphs, then two of the evening callback.
  for (const name of ['eric', 'nick', 'damir', 'alice']) {
    split('s25-evening-' + name, 2, 's25-evening-' + name + '-tail', 's25-c90');
  }
  insert('S25', 0, 's25-c90-resume');
  dispatch('s25-c90-resume', [
    ['eric', eric, 's25-evening-eric-tail'],
    ['nick', nick, 's25-evening-nick-tail'],
    ['damir', damir, 's25-evening-damir-tail'],
    ['self', self, 's25-evening-alice-tail'],
  ]);

  // C91 at 22: Damir tea has five contact paragraphs (common-a #4);
  // kiss/leave have three (common-a #6); Nick reaches 22 in C1 response
  // #2; Eric/Alice reach it in common-b #1. All guards reuse authored flags.
  split('s25-common-a', 4, 's25-common-a-tail', 's25-after-common-four');
  split('s25-common-a-tail', 2, 's25-c1-decision', 's25-after-common-six');
  conditional('s25-after-common-four', all(damir, tea), 's25-c91', 's25-common-a-tail');
  conditional('s25-after-common-six', all(damir, kissOrLeave), 's25-c91', 's25-c1-decision');
  for (const response of ['scheduled', 'wait']) {
    const id = 's25-choice-' + response;
    split(id, 2, id + '-tail', id + '-after-two');
    conditional(id + '-after-two', nick, 's25-c91', id + '-tail');
  }
  split('s25-common-b', 1, 's25-common-b-tail', 's25-after-common-b-one');
  conditional('s25-after-common-b-one', ericOrSelf, 's25-c91', 's25-common-b-tail');
  insert('S25', 1, 's25-c91-resume');
  dispatch('s25-c91-resume', [
    ['damir-tea', all(damir, tea), 's25-common-a-tail'],
    ['damir-kiss-or-leave', all(damir, kissOrLeave), 's25-c1-decision'],
    ['nick-scheduled', all(nick, scheduled), 's25-choice-scheduled-tail'],
    ['nick-wait', all(nick, wait), 's25-choice-wait-tail'],
    ['eric-or-self', ericOrSelf, 's25-common-b-tail'],
  ]);
  return [...nodes.values()];
}
