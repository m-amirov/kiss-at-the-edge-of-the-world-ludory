// Pinned original S05 thresholds: 31 before weather; 63 after the
// four weather-specific paragraphs and 28 common paragraphs.
export function correctS05Pacing(scenes) {
  const nodes = new Map(scenes.map(node => [node.id, node]));
  const get = id => {
    const node = nodes.get(id);
    if (!node) throw new Error('Missing S05 pacing node ' + id);
    return node;
  };
  const split = (id, count, tail, next) => {
    const node = get(id);
    if (nodes.has(tail) || count >= node.beats.length ||
        node.beats.slice(0, count).some(beat => beat.type !== 'dialogue')) {
      throw new Error('Invalid S05 paragraph split ' + id);
    }
    const { nextSceneId, ...prefix } = node;
    nodes.set(id, { ...prefix, beats: node.beats.slice(0, count), nextSceneId: next });
    nodes.set(tail, { id: tail, beats: node.beats.slice(count),
      ...(nextSceneId ? { nextSceneId } : {}) });
  };
  const redirect = (id, expected, target) => {
    const node = get(id);
    if (node.nextSceneId !== expected) throw new Error('Unexpected S05 transition ' + id);
    nodes.set(id, { ...node, nextSceneId: target });
  };
  split('s05-intro', 31, 's05-weather', 's05-c90');
  split('s05-common', 28, 's05-common-tail', 's05-c91');
  redirect('s05-common-tail', 's05-c90', 's06-intro');
  for (const option of ['a','b']) {
    redirect('s05-c90-answer-' + option, 's05-c91', 's05-weather');
    redirect('s05-c91-answer-' + option, 's06-intro', 's05-common-tail');
  }
  return [...nodes.values()];
}
