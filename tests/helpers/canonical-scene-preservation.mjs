import assert from 'node:assert/strict';

// Independent, explicit contract for the R02.1 paragraph-boundary splits.
// Each entry describes [scene ID, original beat count, exact nextSceneId].
// null means the original terminal choice remains the final beat, with no
// nextSceneId. Unlisted scenes must still match their original node verbatim.
export const s24s25Splits = Object.freeze({
  's24-evening-eric': [
    ['s24-evening-eric', 3, 's24-c90'],
    ['s24-evening-eric-tail', 1, 's24-contact-dispatch'],
  ],
  's24-evening-alice': [
    ['s24-evening-alice', 3, 's24-c90'],
    ['s24-evening-alice-tail', 1, 's24-contact-dispatch'],
  ],
  's24-common-a': [
    ['s24-common-a', 5, 's24-after-common-five'],
    ['s24-common-a-tail', 3, 's24-after-common-eight'],
    ['s24-c1-decision', 1, null],
  ],
  's24-choice-limited': [
    ['s24-choice-limited', 1, 's24-choice-limited-after-one'],
    ['s24-choice-limited-tail', 4, 's24-common-b'],
  ],
  's24-choice-no-review': [
    ['s24-choice-no-review', 1, 's24-choice-no-review-after-one'],
    ['s24-choice-no-review-tail', 3, 's24-common-b'],
  ],
  's25-evening-eric': [
    ['s25-evening-eric', 2, 's25-c90'],
    ['s25-evening-eric-tail', 1, 's25-contact-dispatch'],
  ],
  's25-evening-nick': [
    ['s25-evening-nick', 2, 's25-c90'],
    ['s25-evening-nick-tail', 3, 's25-contact-dispatch'],
  ],
  's25-evening-damir': [
    ['s25-evening-damir', 2, 's25-c90'],
    ['s25-evening-damir-tail', 2, 's25-contact-dispatch'],
  ],
  's25-evening-alice': [
    ['s25-evening-alice', 2, 's25-c90'],
    ['s25-evening-alice-tail', 1, 's25-contact-dispatch'],
  ],
  's25-common-a': [
    ['s25-common-a', 4, 's25-after-common-four'],
    ['s25-common-a-tail', 2, 's25-after-common-six'],
    ['s25-c1-decision', 1, null],
  ],
  's25-choice-scheduled': [
    ['s25-choice-scheduled', 2, 's25-choice-scheduled-after-two'],
    ['s25-choice-scheduled-tail', 1, 's25-common-b'],
  ],
  's25-choice-wait': [
    ['s25-choice-wait', 2, 's25-choice-wait-after-two'],
    ['s25-choice-wait-tail', 1, 's25-common-b'],
  ],
  's25-common-b': [
    ['s25-common-b', 1, 's25-after-common-b-one'],
    ['s25-common-b-tail', 4, 's25-eric-dispatch'],
  ],
});

// Compare each original beat object, in order, within its exact approved
// fragment; includes canonical choice labels, target, effects and conditions.
// No prefix matching, blanket S24/S25 exclusion or unordered set substitution.
// The historical migration deliberately used en=ru placeholders. Compare the
// full Russian graph with those legacy placeholders while the new independent
// bilingual gate verifies every restored English field against its source proof.
export function canonicalRuProjection(value) {
  if (Array.isArray(value)) return value.map(canonicalRuProjection);
  if (!value || typeof value !== 'object') return value;
  const result = Object.fromEntries(Object.entries(value).map(([k,v])=>[k,canonicalRuProjection(v)]));
  if (typeof value.ru==='string' && typeof value.en==='string') result.en=value.ru;
  return result;
}
export function assertCanonicalSplit(original, revised, segments) {
  assert.equal(segments[0][0], original.id, 'split must retain original scene ID');
  let offset = 0;
  for (const [id, count, next] of segments) {
    const node = revised.get(id);
    assert.ok(node, 'missing approved canonical fragment: ' + id);
    assert.ok(Number.isInteger(count) && count > 0 && offset + count <= original.beats.length,
      'invalid canonical fragment size: ' + id);
    assert.deepEqual(canonicalRuProjection(node.beats), original.beats.slice(offset, offset + count),
      'canonical fragment changed: ' + id);
    assert.equal(node.nextSceneId, next ?? undefined, 'unexpected fragment transition: ' + id);
    offset += count;
  }
  assert.equal(offset, original.beats.length, 'canonical split omitted original beats: ' + original.id);
}

// Exactly 40 new scenes in R02.1: approved continuation fragments,
// four authored prompts with two answer nodes each, four guarded resume
// nodes and nine conditional gates. Keep this inventory independent of
// the production transformation.
export const s24s25AddedIds = Object.freeze([
  ...Object.values(s24s25Splits).flatMap(segments => segments.slice(1).map(s => s[0])),
  ...['s24-c90','s24-c91','s25-c90','s25-c91'].flatMap(id =>
    [id, id + '-answer-a', id + '-answer-b', id + '-resume']),
  's24-after-common-five', 's24-after-common-eight',
  's24-choice-limited-after-one', 's24-choice-no-review-after-one',
  's25-after-common-four', 's25-after-common-six',
  's25-choice-scheduled-after-two', 's25-choice-wait-after-two',
  's25-after-common-b-one',
]);

// R02.2: independent exact fragment contract, same strict assertion as R02.1.
export const s58s26s27Splits = Object.freeze({
  "s58-choice-eric": [
    [
      "s58-choice-eric",
      2,
      "s58-c90"
    ],
    [
      "s58-choice-eric-tail",
      5,
      "s58-common-a"
    ]
  ],
  "s58-choice-nick": [
    [
      "s58-choice-nick",
      2,
      "s58-c90"
    ],
    [
      "s58-choice-nick-tail",
      5,
      "s58-common-a"
    ]
  ],
  "s58-choice-damir": [
    [
      "s58-choice-damir",
      2,
      "s58-c90"
    ],
    [
      "s58-choice-damir-tail",
      6,
      "s58-common-a"
    ]
  ],
  "s58-common-b": [
    [
      "s58-common-b",
      1,
      "s58-after-common-one"
    ],
    [
      "s58-common-b-after-one",
      1,
      "s58-after-common-two"
    ],
    [
      "s58-common-b-after-two",
      5,
      "s58-after-common-seven"
    ],
    [
      "s58-common-b-after-seven",
      5,
      "s26-intro"
    ]
  ],
  "s26-intro": [
    [
      "s26-intro",
      3,
      "s26-c90"
    ],
    [
      "s26-route-decision",
      1,
      null
    ]
  ],
  "s26-choice-eric": [
    [
      "s26-choice-eric",
      4,
      "s26-c91"
    ],
    [
      "s26-choice-eric-tail",
      2,
      "s26-eric-evening-dispatch"
    ]
  ],
  "s26-choice-nick": [
    [
      "s26-choice-nick",
      4,
      "s26-c91"
    ],
    [
      "s26-choice-nick-tail",
      2,
      "s26-nick-evening-dispatch"
    ]
  ],
  "s26-choice-damir": [
    [
      "s26-choice-damir",
      4,
      "s26-c91"
    ],
    [
      "s26-choice-damir-tail",
      1,
      "s26-damir-evening-dispatch"
    ]
  ],
  "s26-callback-alice-eric": [
    [
      "s26-callback-alice-eric",
      1,
      "s26-c91"
    ],
    [
      "s26-callback-alice-eric-tail",
      2,
      "s26-common-alice"
    ]
  ],
  "s26-callback-alice-nick": [
    [
      "s26-callback-alice-nick",
      1,
      "s26-c91"
    ],
    [
      "s26-callback-alice-nick-tail",
      2,
      "s26-common-alice"
    ]
  ],
  "s27-intro": [
    [
      "s27-intro",
      1,
      "s27-s26-c90-echo-dispatch"
    ],
    [
      "s27-intro-after-one",
      5,
      "s27-c90"
    ],
    [
      "s27-intro-after-six",
      5,
      null
    ]
  ]
});
export const s58s26s27AddedIds = Object.freeze([
  "s58-choice-eric-tail",
  "s58-choice-nick-tail",
  "s58-choice-damir-tail",
  "s58-common-b-after-one",
  "s58-common-b-after-two",
  "s58-common-b-after-seven",
  "s26-route-decision",
  "s26-choice-eric-tail",
  "s26-choice-nick-tail",
  "s26-choice-damir-tail",
  "s26-callback-alice-eric-tail",
  "s26-callback-alice-nick-tail",
  "s27-intro-after-one",
  "s27-intro-after-six",
  "s58-c90",
  "s58-c90-answer-a",
  "s58-c90-answer-b",
  "s58-c91",
  "s58-c91-answer-a",
  "s58-c91-answer-b",
  "s26-c90",
  "s26-c90-answer-a",
  "s26-c90-answer-b",
  "s26-c91",
  "s26-c91-answer-a",
  "s26-c91-answer-b",
  "s27-c90",
  "s27-c90-answer-a",
  "s27-c90-answer-b",
  "s58-c90-resume",
  "s58-c91-resume",
  "s58-after-common-one",
  "s58-after-common-two",
  "s58-after-common-seven",
  "s26-c91-resume",
  "s27-s26-c90-echo-dispatch",
  "s27-s26-c90-echo-a",
  "s27-s26-c90-echo-b"
]);

// R02.3: nine unconditional intro splits; independent exact inventory.
export const day14Splits = Object.freeze({
  "s59-intro": [
    [
      "s59-intro",
      4,
      "s59-c90"
    ],
    [
      "s59-intro-tail",
      4,
      null
    ]
  ],
  "s28-intro": [
    [
      "s28-intro",
      7,
      "s28-c90"
    ],
    [
      "s28-intro-tail",
      5,
      null
    ]
  ],
  "s49-intro": [
    [
      "s49-intro",
      5,
      "s49-c90"
    ],
    [
      "s49-intro-tail",
      3,
      null
    ]
  ],
  "s29-intro": [
    [
      "s29-intro",
      4,
      "s29-c90"
    ],
    [
      "s29-intro-tail",
      3,
      null
    ]
  ],
  "s52-intro": [
    [
      "s52-intro",
      6,
      "s52-c90"
    ],
    [
      "s52-intro-tail",
      3,
      null
    ]
  ],
  "s30-intro": [
    [
      "s30-intro",
      6,
      "s30-c90"
    ],
    [
      "s30-intro-tail",
      3,
      null
    ]
  ],
  "s55-intro": [
    [
      "s55-intro",
      5,
      "s55-c90"
    ],
    [
      "s55-intro-tail",
      4,
      null
    ]
  ],
  "s31-intro": [
    [
      "s31-intro",
      5,
      "s31-c90"
    ],
    [
      "s31-intro-tail",
      3,
      null
    ]
  ],
  "s62-intro": [
    [
      "s62-intro",
      3,
      "s62-c90"
    ],
    [
      "s62-intro-tail",
      1,
      null
    ]
  ]
});
export const day14AddedIds = Object.freeze([
  "s59-intro-tail",
  "s59-c90",
  "s59-c90-answer-a",
  "s59-c90-answer-b",
  "s28-intro-tail",
  "s28-c90",
  "s28-c90-answer-a",
  "s28-c90-answer-b",
  "s49-intro-tail",
  "s49-c90",
  "s49-c90-answer-a",
  "s49-c90-answer-b",
  "s29-intro-tail",
  "s29-c90",
  "s29-c90-answer-a",
  "s29-c90-answer-b",
  "s52-intro-tail",
  "s52-c90",
  "s52-c90-answer-a",
  "s52-c90-answer-b",
  "s30-intro-tail",
  "s30-c90",
  "s30-c90-answer-a",
  "s30-c90-answer-b",
  "s55-intro-tail",
  "s55-c90",
  "s55-c90-answer-a",
  "s55-c90-answer-b",
  "s31-intro-tail",
  "s31-c90",
  "s31-c90-answer-a",
  "s31-c90-answer-b",
  "s62-intro-tail",
  "s62-c90",
  "s62-c90-answer-a",
  "s62-c90-answer-b"
]);

// R02.4: independent exact split, redirect and added-ID inventory.
export const day15Splits = Object.freeze({
  "s32-intro": [
    [
      "s32-intro",
      7,
      "s32-c90"
    ],
    [
      "s32-intro-tail",
      5,
      null
    ]
  ],
  "s33-intro": [
    [
      "s33-intro",
      5,
      "s33-c90"
    ],
    [
      "s33-intro-tail",
      4,
      null
    ]
  ],
  "s34-intro": [
    [
      "s34-intro",
      6,
      "s34-c90"
    ],
    [
      "s34-intro-tail",
      4,
      null
    ]
  ],
  "s35-intro": [
    [
      "s35-intro",
      2,
      "s35-c90"
    ],
    [
      "s35-intro-tail",
      2,
      null
    ]
  ],
  "s63-intro": [
    [
      "s63-intro",
      2,
      "s63-c90"
    ],
    [
      "s63-intro-tail",
      1,
      null
    ]
  ],
  "s50-common": [
    [
      "s50-common",
      1,
      "s50-after-common"
    ],
    [
      "s50-common-tail",
      1,
      null
    ]
  ],
  "s53-common": [
    [
      "s53-common",
      1,
      "s53-after-common"
    ],
    [
      "s53-common-tail",
      1,
      null
    ]
  ],
  "s56-common": [
    [
      "s56-common",
      1,
      "s56-after-common"
    ],
    [
      "s56-common-tail",
      1,
      null
    ]
  ],
  "s37-active": [
    [
      "s37-active",
      1,
      "s37-s32-c90-echo-dispatch"
    ],
    [
      "s37-active-tail",
      2,
      "s37-c1"
    ]
  ],
  "s38-active": [
    [
      "s38-active",
      1,
      "s38-s33-c90-echo-dispatch"
    ],
    [
      "s38-active-tail",
      3,
      "s38-c1"
    ]
  ],
  "s39-active": [
    [
      "s39-active",
      1,
      "s39-s34-c90-echo-dispatch"
    ],
    [
      "s39-active-tail",
      2,
      "s39-c1"
    ]
  ],
  "s40-intro": [
    [
      "s40-intro",
      1,
      "s40-s35-c90-echo-dispatch"
    ],
    [
      "s40-intro-tail",
      2,
      null
    ]
  ]
});
export const day15Redirects = Object.freeze({
  "s50-active": "s50-c90",
  "s53-active": "s53-c90",
  "s56-active": "s56-c90",
  "s37-paused": "s37-s32-c90-echo-dispatch",
  "s38-paused": "s38-s33-c90-echo-dispatch",
  "s39-paused": "s39-s34-c90-echo-dispatch"
});
export const day15AddedIds = Object.freeze([
  "s32-intro-tail",
  "s33-intro-tail",
  "s34-intro-tail",
  "s35-intro-tail",
  "s63-intro-tail",
  "s50-common-tail",
  "s53-common-tail",
  "s56-common-tail",
  "s37-active-tail",
  "s38-active-tail",
  "s39-active-tail",
  "s40-intro-tail",
  "s32-c90",
  "s32-c90-answer-a",
  "s32-c90-answer-b",
  "s50-c90",
  "s50-c90-answer-a",
  "s50-c90-answer-b",
  "s33-c90",
  "s33-c90-answer-a",
  "s33-c90-answer-b",
  "s53-c90",
  "s53-c90-answer-a",
  "s53-c90-answer-b",
  "s34-c90",
  "s34-c90-answer-a",
  "s34-c90-answer-b",
  "s56-c90",
  "s56-c90-answer-a",
  "s56-c90-answer-b",
  "s35-c90",
  "s35-c90-answer-a",
  "s35-c90-answer-b",
  "s63-c90",
  "s63-c90-answer-a",
  "s63-c90-answer-b",
  "s50-after-common",
  "s50-c90-resume",
  "s53-after-common",
  "s53-c90-resume",
  "s56-after-common",
  "s56-c90-resume",
  "s37-s32-c90-echo-dispatch",
  "s37-s32-c90-echo-a",
  "s37-s32-c90-echo-b",
  "s37-s32-c90-echo-resume",
  "s38-s33-c90-echo-dispatch",
  "s38-s33-c90-echo-a",
  "s38-s33-c90-echo-b",
  "s38-s33-c90-echo-resume",
  "s39-s34-c90-echo-dispatch",
  "s39-s34-c90-echo-a",
  "s39-s34-c90-echo-b",
  "s39-s34-c90-echo-resume",
  "s40-s35-c90-echo-dispatch",
  "s40-s35-c90-echo-a",
  "s40-s35-c90-echo-b"
]);

// R02.5: explicit new fragments and the single updated day-15 continuation.
export const day18Splits = Object.freeze({
  "s36-intro": [
    [
      "s36-intro",
      3,
      "s36-c90"
    ],
    [
      "s36-intro-tail",
      2,
      null
    ]
  ],
  "s51-intro": [
    [
      "s51-intro",
      3,
      "s51-c90"
    ],
    [
      "s51-intro-tail",
      2,
      null
    ]
  ],
  "s54-intro": [
    [
      "s54-intro",
      4,
      "s54-c90"
    ],
    [
      "s54-intro-tail",
      2,
      null
    ]
  ],
  "s57-intro": [
    [
      "s57-intro",
      3,
      "s57-c90"
    ],
    [
      "s57-intro-tail",
      2,
      null
    ]
  ],
  "s64-intro": [
    [
      "s64-intro",
      3,
      "s64-c90"
    ],
    [
      "s64-intro-tail",
      1,
      null
    ]
  ],
  "s60-intro": [
    [
      "s60-intro",
      2,
      "s60-c90"
    ],
    [
      "s60-intro-tail",
      1,
      null
    ]
  ],
  "s37-c1-a": [
    [
      "s37-c1-a",
      1,
      "s37-c1-a-after-one"
    ],
    [
      "s37-c1-a-tail",
      1,
      "s37-common"
    ]
  ],
  "s37-c1-b": [
    [
      "s37-c1-b",
      1,
      "s37-c1-b-after-one"
    ],
    [
      "s37-c1-b-tail",
      1,
      "s37-common"
    ]
  ],
  "s39-c1-a": [
    [
      "s39-c1-a",
      1,
      "s39-c1-a-after-one"
    ],
    [
      "s39-c1-a-tail",
      1,
      "s39-common"
    ]
  ],
  "s39-c1-b": [
    [
      "s39-c1-b",
      1,
      "s39-c1-b-after-one"
    ],
    [
      "s39-c1-b-tail",
      1,
      "s39-common"
    ]
  ]
});
export const day18Redirects = Object.freeze({
  "s37-common": "s37-after-common",
  "s39-common": "s39-after-common",
  "s38-common": "s38-after-common",
  "s40-c1-a": "s40-c90",
  "s40-c1-b": "s40-c90"
});
export const day18AddedIds = Object.freeze([
  "s36-intro-tail",
  "s51-intro-tail",
  "s54-intro-tail",
  "s57-intro-tail",
  "s64-intro-tail",
  "s60-intro-tail",
  "s37-c1-a-tail",
  "s37-c1-b-tail",
  "s39-c1-a-tail",
  "s39-c1-b-tail",
  "s36-c90",
  "s36-c90-answer-a",
  "s36-c90-answer-b",
  "s37-c90",
  "s37-c90-answer-a",
  "s37-c90-answer-b",
  "s51-c90",
  "s51-c90-answer-a",
  "s51-c90-answer-b",
  "s38-c90",
  "s38-c90-answer-a",
  "s38-c90-answer-b",
  "s54-c90",
  "s54-c90-answer-a",
  "s54-c90-answer-b",
  "s39-c90",
  "s39-c90-answer-a",
  "s39-c90-answer-b",
  "s57-c90",
  "s57-c90-answer-a",
  "s57-c90-answer-b",
  "s40-c90",
  "s40-c90-answer-a",
  "s40-c90-answer-b",
  "s64-c90",
  "s64-c90-answer-a",
  "s64-c90-answer-b",
  "s60-c90",
  "s60-c90-answer-a",
  "s60-c90-answer-b",
  "s37-c1-a-after-one",
  "s37-c1-b-after-one",
  "s37-after-common",
  "s37-c90-resume",
  "s39-c1-a-after-one",
  "s39-c1-b-after-one",
  "s39-after-common",
  "s39-c90-resume",
  "s38-after-common",
  "s38-c90-resume"
]);
export const day18PriorSplitOverrides = Object.freeze({
  's38-active': [['s38-active',1,'s38-s33-c90-echo-dispatch'],['s38-active-tail',3,'s38-c90']],
});

// R02.6: independent EP10 fragment and redirect inventory.
export const finaleSplits = Object.freeze({
  "s41-intro": [
    [
      "s41-intro",
      5,
      "s41-c90"
    ],
    [
      "s41-intro-tail",
      1,
      "s41-career-dispatch"
    ]
  ],
  "s43-intro": [
    [
      "s43-intro",
      2,
      "s43-c90"
    ],
    [
      "s43-intro-tail",
      2,
      null
    ]
  ],
  "s44-intro": [
    [
      "s44-intro",
      3,
      "s44-c90"
    ],
    [
      "s44-intro-tail",
      2,
      null
    ]
  ],
  "s45-intro": [
    [
      "s45-intro",
      2,
      "s45-c90"
    ],
    [
      "s45-intro-tail",
      1,
      null
    ]
  ],
  "s46-intro": [
    [
      "s46-intro",
      2,
      "s46-c90"
    ],
    [
      "s46-intro-tail",
      1,
      null
    ]
  ],
  "s47-intro": [
    [
      "s47-intro",
      2,
      "s47-c90"
    ],
    [
      "s47-intro-tail",
      1,
      null
    ]
  ],
  "s48-intro": [
    [
      "s48-intro",
      2,
      "s48-c90"
    ],
    [
      "s48-intro-tail",
      1,
      null
    ]
  ],
  "s42-damir": [
    [
      "s42-damir",
      2,
      "s42-c90"
    ],
    [
      "s42-damir-tail",
      3,
      "s42-c1-choice"
    ]
  ]
});
export const finaleRedirects = Object.freeze({
  "s42-eric": "s42-c90",
  "s42-nick": "s42-c90"
});
export const finaleAddedIds = Object.freeze([
  "s41-intro-tail",
  "s43-intro-tail",
  "s44-intro-tail",
  "s45-intro-tail",
  "s46-intro-tail",
  "s47-intro-tail",
  "s48-intro-tail",
  "s42-damir-tail",
  "s41-c90",
  "s41-c90-answer-a",
  "s41-c90-answer-b",
  "s42-c90",
  "s42-c90-answer-a",
  "s42-c90-answer-b",
  "s43-c90",
  "s43-c90-answer-a",
  "s43-c90-answer-b",
  "s44-c90",
  "s44-c90-answer-a",
  "s44-c90-answer-b",
  "s45-c90",
  "s45-c90-answer-a",
  "s45-c90-answer-b",
  "s46-c90",
  "s46-c90-answer-a",
  "s46-c90-answer-b",
  "s47-c90",
  "s47-c90-answer-a",
  "s47-c90-answer-b",
  "s48-c90",
  "s48-c90-answer-a",
  "s48-c90-answer-b",
  "s42-c90-resume"
]);

// R02.7.1a: relocate existing S65/S03 interactions, preserving original beats.
export const s65s03CorrectionSplits = Object.freeze({
  "s65-guesthouse": [
    [
      "s65-guesthouse",
      35,
      "s65-c90"
    ],
    [
      "s65-guesthouse-middle",
      35,
      "s65-c91"
    ],
    [
      "s65-guesthouse-tail",
      36,
      "s03-editorial"
    ]
  ],
  "s03-editorial": [
    [
      "s03-editorial",
      1,
      "s03-s65-c90-echo-route"
    ],
    [
      "s03-editorial-tail",
      16,
      null
    ]
  ],
  "s03-coffee": [
    [
      "s03-coffee",
      11,
      "s03-c90"
    ],
    [
      "s03-coffee-tail",
      4,
      null
    ]
  ],
  "s03-waterfront": [
    [
      "s03-waterfront",
      22,
      "s03-c91"
    ],
    [
      "s03-waterfront-tail",
      29,
      null
    ]
  ]
});
export const s65s03CorrectionAddedIds = Object.freeze([
  "s65-guesthouse-middle",
  "s65-guesthouse-tail",
  "s03-editorial-tail",
  "s03-coffee-tail",
  "s03-waterfront-tail"
]);

// R02.7.1b: the four early choices and two first-paragraph echoes.
export const s01s02CorrectionSplits = Object.freeze({
  's01-airport': [
    ['s01-airport', 16, 's01-c90'],
    ['s01-airport-middle', 16, 's01-c91'],
    ['s01-airport-tail', 8, null],
  ],
  's02-road': [
    ['s02-road', 1, 's02-c90-echo'],
    ['s02-road-after-echo', 20, 's02-c90'],
    ['s02-road-middle', 22, 's02-c91'],
    ['s02-road-tail', 20, null],
  ],
  's41-intro': [
    ['s41-intro', 1, 's41-c90-echo-route'],
    ['s41-intro-after-echo', 4, 's41-c90'],
    ['s41-intro-tail', 1, 's41-career-dispatch'],
  ],
});
export const s01s02CorrectionAddedIds = Object.freeze([
  's01-airport-middle', 's01-airport-tail', 's02-road-after-echo',
  's02-road-middle', 's02-road-tail', 's41-intro-after-echo',
]);

// S05 only: positions 31/63, with the original weather choice retained.
export const s05CorrectionSplits = Object.freeze({
  's05-intro': [['s05-intro', 31, 's05-c90'], ['s05-weather', 1, null]],
  's05-common': [['s05-common', 28, 's05-c91'], ['s05-common-tail', 32, 's06-intro']],
});
export const s05CorrectionAddedIds = Object.freeze(['s05-weather', 's05-common-tail']);

// S04 branches differ by one paragraph; the same two choice nodes are shared.
export const s04CorrectionSplits = Object.freeze({
  's04-common': [
    ['s04-common', 23, 's04-pacing-enter-90'],
    ['s04-common-24', 1, 's04-pacing-after-24'],
    ['s04-common-middle', 42, 's04-pacing-enter-91'],
    ['s04-common-67', 1, 's04-pacing-after-67'],
    ['s04-common-tail', 42, null],
  ],
});
export const s04CorrectionAddedIds = Object.freeze([
  's04-common-24','s04-common-middle','s04-common-67','s04-common-tail',
  's04-pacing-enter-90','s04-pacing-after-24','s04-pacing-resume-90',
  's04-pacing-enter-91','s04-pacing-after-67','s04-pacing-resume-91',
]);

export const s06CorrectionSplits = Object.freeze({
  's06-common-b': [
    ['s06-common-b', 18, 's06-pacing-enter-90'],
    ['s06-common-19-20', 2, 's06-pacing-after-20'],
    ['s06-common-middle', 30, 's06-pacing-enter-91'],
    ['s06-common-51-52', 2, 's06-pacing-after-52'],
    ['s06-common-tail', 32, null],
  ],
});
export const s06CorrectionAddedIds = Object.freeze([
  's06-common-19-20','s06-common-middle','s06-common-51-52','s06-common-tail',
  's06-pacing-enter-90','s06-pacing-after-20','s06-pacing-resume-90',
  's06-pacing-enter-91','s06-pacing-after-52','s06-pacing-resume-91',
]);

export const s07CorrectionSplits = Object.freeze({
  's07-common-a': [
    ['s07-common-a', 32, 's07-pacing-at-32'],
    ['s07-common-after-32', 1, 's07-pacing-at-33'],
    ['s07-common-after-33', 3, 's07-pacing-at-36'],
    ['s07-common-after-36', 1, 's07-pacing-at-37'],
    ['s07-common-after-37', 33, 's07-pacing-at-70'],
    ['s07-common-after-70', 1, 's07-pacing-at-71'],
    ['s07-common-after-71', 3, 's07-pacing-at-74'],
    ['s07-common-after-74', 1, 's07-pacing-at-75'],
    ['s07-common-after-75', 20, null],
  ],
});
export const s07CorrectionAddedIds = Object.freeze([
  ...[32,33,36,37,70,71,74,75].flatMap(n=>['s07-common-after-'+n,'s07-pacing-at-'+n]),
  's07-c90-resume','s07-c91-resume',
]);

export const s08CorrectionSplits = Object.freeze({
  's08-intro': [['s08-intro',1,'s08-s07-c90-echo-route'],['s08-weather',1,null]],
  's08-common': [
    ['s08-common',28,'s08-pacing-at-28'],
    ['s08-common-29-30',2,'s08-pacing-at-30'],
    ['s08-common-middle',30,'s08-pacing-at-60'],
    ['s08-common-61-62',2,'s08-pacing-at-62'],
    ['s08-common-tail',29,null],
  ],
});
export const s08CorrectionAddedIds=Object.freeze([
  's08-weather','s08-common-29-30','s08-common-middle','s08-common-61-62','s08-common-tail',
  's08-pacing-at-28','s08-pacing-at-30','s08-pacing-at-60','s08-pacing-at-62','s08-c90-resume','s08-c91-resume',
]);

export const s66s09s10CorrectionSplits=Object.freeze({
  's66-intro': [['s66-intro',33,'s66-c90'],['s66-intro-middle',34,'s66-c91'],['s66-intro-tail',24,null]],
  's09-intro': [['s09-intro',12,'s09-c90'],['s09-intro-middle',12,'s09-c91'],['s09-intro-tail',2,null]],
  's10-intro': [['s10-intro',15,'s10-c90'],['s10-intro-middle',16,'s10-c91'],['s10-intro-tail',7,null]],
});
export const s66s09s10CorrectionAddedIds=Object.freeze([
  's66-intro-middle','s66-intro-tail','s09-intro-middle','s09-intro-tail','s10-intro-middle','s10-intro-tail',
]);

export const s11CorrectionSplits=Object.freeze({
  's11-common-a': [['s11-common-a',6,'s11-common-a-pacing'],
    ['s11-common-a-window',1,'s11-common-a-after-window'],['s11-common-a-tail',7,null]],
  's11-safe-point': [['s11-safe-point',5,'s11-safe-point-pacing'],
    ['s11-safe-point-window',1,'s11-safe-point-after-window'],['s11-safe-point-tail',5,'s11-common-b']],
  's11-leave-water': [['s11-leave-water',5,'s11-leave-water-pacing'],
    ['s11-leave-water-window',1,'s11-leave-water-after-window']],
  's11-check-rules': [['s11-check-rules',5,'s11-check-rules-pacing'],
    ['s11-check-rules-window',1,'s11-check-rules-after-window'],['s11-check-rules-tail',2,'s11-common-b']],
});
export const s11CorrectionAddedIds=Object.freeze([
  ...['common-a','safe-point','leave-water','check-rules'].flatMap(x=>
    ['window','pacing','after-window',...(x==='leave-water'?[]:['tail'])].map(suffix=>'s11-'+x+'-'+suffix)),
  's11-c90-resume','s11-c91-resume',
]);

const s12DraftFragments=(draft,tailLength)=>{
  const id='s12-draft-'+draft;
  return [
    ...[1,2,3,4].map(n=>[n===1?id:id+'-after-'+(n-1),1,id+'-pacing-'+n]),
    ...(tailLength?[[id+'-after-4',tailLength,'s12-common-d']]:[]),
  ];
};
export const s12CorrectionSplits=Object.freeze({
  's12-common-b': [['s12-common-b',7,'s12-pacing-at-7'],
    ['s12-common-8',1,'s12-pacing-at-8'],['s12-common-b-tail',1,null]],
  's12-draft-damir': s12DraftFragments('damir',4),
  's12-draft-private': s12DraftFragments('private',0),
});
export const s12CorrectionAddedIds=Object.freeze([
  's12-common-8','s12-common-b-tail','s12-pacing-at-7','s12-pacing-at-8','s12-c90-resume','s12-c91-resume',
  ...['damir','private'].flatMap(draft=>[1,2,3,4].flatMap(n=>[
    's12-draft-'+draft+'-pacing-'+n,...(draft==='damir'||n<4?['s12-draft-'+draft+'-after-'+n]:[]),
  ])),
]);

export const s13CorrectionSplits=Object.freeze({
  's13-intro': [['s13-intro',19,'s13-c90'],['s13-intro-tail',10,null]],
  's13-common-a': [['s13-common-a',5,'s13-pacing-39'],['s13-common-a-tail',2,null]],
  's13-work-editor': [['s13-work-editor',1,'s13-work-editor-pacing'],['s13-work-editor-tail',11,'s13-common-b']],
  's13-work-shared': [['s13-work-shared',1,'s13-work-shared-pacing'],['s13-work-shared-tail',10,'s13-common-b']],
});
export const s13CorrectionAddedIds=Object.freeze([
  's13-intro-tail','s13-common-a-tail','s13-pacing-39','s13-c91-resume',
  's13-work-editor-tail','s13-work-editor-pacing','s13-work-shared-tail','s13-work-shared-pacing',
]);

export const s14CorrectionSplits=Object.freeze({
  's14-common-a': [['s14-common-a',6,'s14-c90'],['s14-common-middle',17,'s14-c91'],['s14-common-tail',4,null]],
});
export const s14CorrectionAddedIds=Object.freeze(['s14-common-middle','s14-common-tail']);

export const s15CorrectionSplits=Object.freeze({
  's15-common-a': [['s15-common-a',3,'s15-pacing-at-3'],['s15-common-middle',17,'s15-pacing-at-20'],
    ['s15-common-21-23',3,'s15-pacing-at-23'],['s15-common-tail',7,null]],
});
export const s15CorrectionAddedIds=Object.freeze([
  's15-common-middle','s15-common-21-23','s15-common-tail','s15-pacing-at-3',
  's15-pacing-at-20','s15-pacing-at-23','s15-c90-resume','s15-c91-resume',
]);

export const s16CorrectionSplits=Object.freeze({
  's16-intro': [['s16-intro',11,'s16-c90'],['s16-intro-tail',7,null]],
  's16-tea': [['s16-tea',5,'s16-c91'],['s16-tea-tail',4,'s16-common']],
});
export const s16CorrectionAddedIds=Object.freeze(['s16-intro-tail','s16-tea-tail','s16-c91-resume']);

export const s17CorrectionSplits=Object.freeze({
  's17-intro': [['s17-intro',16,'s17-c90'],['s17-intro-tail',11,'s17-n-dispatch']],
  's17-e-a': [['s17-e-a',1,'s17-e-a-pacing'],['s17-e-a-tail',1,'s17-d-dispatch']],
  's17-e-b': [['s17-e-b',1,'s17-e-b-pacing'],['s17-e-b-tail',1,'s17-d-dispatch']],
});
export const s17CorrectionAddedIds=Object.freeze([
  's17-intro-tail','s17-e-a-pacing','s17-e-a-tail','s17-e-b-pacing','s17-e-b-tail',
  's17-pacing-common','s17-c91-resume',
]);

export const s18s20CorrectionSplits=Object.freeze({
  's18-intro': [['s18-intro',19,'s18-c90'],['s18-intro-middle',20,'s18-c91'],['s18-intro-tail',9,null]],
  's20-intro': [['s20-intro',14,'s20-c90'],['s20-intro-middle',15,'s20-c91'],['s20-intro-tail',7,null]],
});
export const s18s20CorrectionAddedIds=Object.freeze([
  's18-intro-middle','s18-intro-tail','s20-intro-middle','s20-intro-tail',
]);

const s19s21s61ReplyFragments=(id,cut,rest,next)=>[
  [id,cut,id.slice(0,3)+'-c91'],[id+'-tail',rest,next],
];
export const s19s21s61CorrectionSplits=Object.freeze({
  's19-intro': [['s19-intro',22,'s19-c90'],['s19-intro-tail',21,null]],
  's21-intro': [['s21-intro',4,'s21-c90'],['s21-intro-tail',3,'s21-choice-note']],
  's61-intro': [['s61-intro',7,'s61-c90'],['s61-intro-tail',5,'s61-editor-dispatch']],
  ...Object.fromEntries(['private-photo','no-photo','ask-tomorrow'].map(x=>
    ['s19-'+x,s19s21s61ReplyFragments('s19-'+x,2,4,'s19-common-a')])),
  ...Object.fromEntries(['people','place','own'].map(x=>
    ['s21-'+x,s19s21s61ReplyFragments('s21-'+x,1,1,'s21-common')])),
  ...Object.fromEntries(['r-a','r-b','r-c'].map(x=>
    ['s61-'+x,s19s21s61ReplyFragments('s61-'+x,2,1,'s61-common-a')])),
});
export const s19s21s61CorrectionAddedIds=Object.freeze([
  ...Object.keys(s19s21s61CorrectionSplits).map(x=>x+'-tail'),
  's19-c91-resume','s21-c91-resume','s61-c91-resume',
]);

export const s22s23CorrectionSplits=Object.freeze({
  's22-intro': [['s22-intro',1,'s22-s17-c90-echo-dispatch'],['s22-intro-tail',11,'s22-weather-dispatch']],
  's22-common-a': [['s22-common-a',13,'s22-at-13'],['s22-common-14',1,'s22-at-14'],['s22-common-a-tail',8,null]],
  ...Object.fromEntries([['nick',2],['erik',2],['damir',1]].map(([key,rest])=>{
    const id='s22-weather-'+key;
    return [id,[[id,3,'s22-c90'],[id+'-tail',rest,'s22-common-a']]];
  })),
  ...Object.fromEntries([['eric',1],['nick',2],['damir',2],['alice',2]].map(([key,rest])=>{
    const id='s23-evening-'+key;
    return [id,[[id,2,'s23-c90'],[id+'-tail',rest,'s23-contact-dispatch']]];
  })),
  's23-common-a': [['s23-common-a',8,'s23-at-8'],['s23-common-after-8',2,'s23-at-10'],
    ['s23-common-after-10',1,'s23-at-11'],['s23-common-a-tail',1,null]],
  's23-choice-read': [['s23-choice-read',1,'s23-choice-read-pacing'],['s23-choice-read-tail',4,'s23-common-b']],
  's23-choice-trial': [['s23-choice-trial',1,'s23-choice-trial-pacing'],['s23-choice-trial-tail',3,'s23-common-b']],
});
export const s22s23CorrectionAddedIds=Object.freeze([
  ...Object.values(s22s23CorrectionSplits).flatMap(fragments=>fragments.slice(1).map(([id])=>id)),
  's22-at-13','s22-at-14','s22-c90-resume','s22-c91-resume',
  's23-at-8','s23-at-10','s23-at-11','s23-choice-read-pacing','s23-choice-trial-pacing','s23-c90-resume','s23-c91-resume',
]);
