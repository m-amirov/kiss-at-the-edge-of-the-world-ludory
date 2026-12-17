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
export function assertCanonicalSplit(original, revised, segments) {
  assert.equal(segments[0][0], original.id, 'split must retain original scene ID');
  let offset = 0;
  for (const [id, count, next] of segments) {
    const node = revised.get(id);
    assert.ok(node, 'missing approved canonical fragment: ' + id);
    assert.ok(Number.isInteger(count) && count > 0 && offset + count <= original.beats.length,
      'invalid canonical fragment size: ' + id);
    assert.deepEqual(node.beats, original.beats.slice(offset, offset + count),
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
