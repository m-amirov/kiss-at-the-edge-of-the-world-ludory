import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { presentationData } from '../game-studio/src/story.js';

// The full route takes minutes before reaching later scenes. Catch stale literal
// browser expectations in the fast suite, without replacing the real browser checks.
test('literal browser visual fixtures match explicit source cue and media contracts', () => {
  const source = readFileSync(new URL('./m4-browser-qa.mjs', import.meta.url), 'utf8');
  const rows = [...source.matchAll(/['"](s\d\d-[a-z0-9-]+)['"]\s*,\s*['"]([a-z0-9-]+)['"]\s*,\s*['"]([^'"]+)['"]\s*,\s*['"]([a-z0-9-]+)['"]/g)]
    .filter(([, beat, , , media]) => Object.hasOwn(presentationData.beats, beat) && Object.hasOwn(presentationData.media, media));
  assert.ok(rows.length >= 40, 'expected existing literal browser fixture corpus');
  for (const [, beat, variant, label, media] of rows) {
    assert.ok(presentationData.beats[beat].some(cue => cue.id === variant &&
      (cue.cg?.mediaId === media || cue.background === media || cue.portraits?.some(portrait => portrait.mediaId === media))),
    `${label}: stale browser fixture (${beat}, ${variant}, ${media})`);
  }
});