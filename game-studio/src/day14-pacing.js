import { interactionBeats } from './original-interactive-beats.js';

// Pinned source literary-pacing.js at 1e775f1; all nine thresholds fall
// within unconditional introductory prose, before the canonical C1 choice.
// No additional route state or effects; all canonical beat IDs stay intact.
const positions = Object.freeze({
  "s59": 4,
  "s28": 7,
  "s49": 5,
  "s29": 4,
  "s52": 6,
  "s30": 6,
  "s55": 5,
  "s31": 5,
  "s62": 3
});

export function restoreDay14Pacing(scenes, { t, beats }) {
  const nodes = new Map(scenes.map(node => [node.id, { ...node, beats: [...node.beats] }]));
  const add = node => {
    if (nodes.has(node.id)) throw new Error('Duplicate pacing scene ' + node.id);
    nodes.set(node.id, node);
  };
  for (const [prefix, count] of Object.entries(positions)) {
    const intro = nodes.get(prefix + '-intro');
    const source = interactionBeats[prefix.toUpperCase()];
    if (!intro || intro.nextSceneId || intro.beats.at(-1)?.type !== 'choice' ||
        count < 1 || count >= intro.beats.length ||
        intro.beats.slice(0, count).some(beat => beat.type !== 'dialogue') ||
        source?.length !== 1 || source[0].options.map(o => o.code).join(',') !== 'A,B') {
      throw new Error('Pinned day-14 source or canonical intro changed: ' + prefix);
    }
    const id = prefix + '-c90';
    const tail = prefix + '-intro-tail';
    add({ id: tail, beats: intro.beats.slice(count) });
    intro.beats = intro.beats.slice(0, count);
    intro.nextSceneId = id;
    add({ id, beats: [
      { id: id + '-prompt', type: 'dialogue', text: t(source[0].question) },
      { id: id + '-choice', type: 'choice', choices: source[0].options.map(o => ({
        id: o.code.toLowerCase(), label: t(o.label), targetSceneId: id + '-answer-' + o.code.toLowerCase(),
      })) },
    ] });
    for (const option of source[0].options) {
      const answer = id + '-answer-' + option.code.toLowerCase();
      add({ id: answer, beats: beats(answer, option.text), nextSceneId: tail });
    }
  }
  return [...nodes.values()];
}
