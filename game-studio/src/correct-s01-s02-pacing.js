// R02.7.1b: relocate existing authored interactions and echoes to the
// source literary-pacing.js paragraph thresholds. Preserve every beat ID.
export function correctS01S02Pacing(scenes) {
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
  const exclusiveEcho = (id, beatId, flagPrefix, legacyTarget) => {
    const node = get(id);
    const beat = node.beats[0];
    const expected = legacyTarget ? 'a,b,legacy' : 'a,b';
    if (node.beats.length !== 1 || beat.id !== beatId ||
        beat.choices.map(o=>o.id).join(',') !== expected) {
      throw new Error('Unexpected existing echo dispatch ' + id);
    }
    node.beats = [{ ...beat, choices: beat.choices.map(o => o.id === 'legacy'
      // Preserve the existing no-choice compatibility route, not a bypass
      // when either current authored choice flag exists.
      ? { ...o, targetSceneId: legacyTarget }
      : { ...o, when: { all: [
        { flag: flagPrefix + o.id },
        { not: { flag: flagPrefix + (o.id === 'a' ? 'b' : 'a') } },
      ] } }) }];
  };

  // S01: source A read has 48 paragraphs; both thresholds precede seat choice.
  split('s01-airport',16,'s01-airport-middle','s01-c90');
  split('s01-airport-middle',16,'s01-airport-tail','s01-c91');
  redirect('s01-common','s01-c90','s02-road');
  for (const code of ['a','b']) {
    redirect('s01-c90-answer-'+code,'s01-c91','s01-airport-middle');
    redirect('s01-c91-answer-'+code,'s02-c90-echo','s01-airport-tail');
  }

  // S02: echo after paragraph one; 21 and 43 precede the career branch.
  split('s02-road',1,'s02-road-after-echo','s02-c90-echo');
  split('s02-road-after-echo',20,'s02-road-middle','s02-c90');
  split('s02-road-middle',22,'s02-road-tail','s02-c91');
  redirect('s02-common','s02-c90','s65-guesthouse');
  exclusiveEcho('s02-c90-echo','s02-c90-echo-route','s01-extra-c90-');
  for (const code of ['a','b']) {
    redirect('s02-c90-echo-'+code,'s02-road','s02-road-after-echo');
    redirect('s02-c90-answer-'+code,'s02-c91','s02-road-middle');
    redirect('s02-c91-answer-'+code,'s65-guesthouse','s02-road-tail');
  }

  // S41 already has its own paragraph-five choice from R02.6. Split only
  // its first fragment so the existing delayed echo appears after para 1.
  redirect('s60-common','s41-c90-echo-route','s41-intro');
  split('s41-intro',1,'s41-intro-after-echo','s41-c90-echo-route');
  exclusiveEcho('s41-c90-echo-route','s41-c90-echo-dispatch','s02-extra-c90-','s41-intro-after-echo');
  for (const code of ['a','b']) {
    redirect('s41-c90-echo-'+code,'s41-intro','s41-intro-after-echo');
  }
  return [...nodes.values()];
}
