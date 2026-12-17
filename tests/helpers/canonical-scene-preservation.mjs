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
