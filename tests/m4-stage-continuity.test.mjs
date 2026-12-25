import test from 'node:test';
import assert from 'node:assert/strict';
import { fitStageImage, createStageContinuity } from '../game-studio/src/ui/stage-continuity.js';

test('transition frame preserves the authored object-fit geometry, not an arbitrary crop', () => {
  assert.deepEqual(fitStageImage(1600, 900, 400, 800, 'cover', '50% 50%'),
    { x: (400 - 1600 * (800 / 900)) / 2, y: 0, width: 1600 * (800 / 900), height: 800 });
  assert.deepEqual(fitStageImage(940, 1672, 390, 844, 'contain', 'center top'),
    { x: 0, y: 0, width: 390, height: 1672 * (390 / 940) });
  assert.deepEqual(fitStageImage(800, 600, 400, 400, 'fill', '50% 50%'),
    { x: 0, y: 0, width: 400, height: 400 });
});

function continuityFixture(asyncDecode = false) {
  const rect = { left: 0, top: 0, width: 400, height: 800 };
  let now = 0, timeout, delay, current; const frames = [];
  const ctx = { setTransform() {}, fillRect() {}, save() {}, beginPath() {}, rect() {}, clip() {}, drawImage() {}, restore() {} };
  const view = { devicePixelRatio: 1, performance: { now: () => now },
    getComputedStyle: () => ({ objectFit: 'cover', objectPosition: 'center center', opacity: '1' }),
    setTimeout: (callback, ms) => { timeout = callback; delay = ms; return 1; }, clearTimeout: () => { timeout = null; } };
  if (asyncDecode) view.requestAnimationFrame = callback => frames.push(callback);
  const doc = { defaultView: view, createElement: () => ({ width: 0, height: 0, parentElement: null,
    setAttribute() {}, getContext: () => ctx, remove() { if (this.parentElement) this.parentElement.hold = null; this.parentElement = null; } }) };
  const root = { querySelector: () => current };
  const makeStage = (src, complete = true, dataset = {}) => ({ dataset, hold: null,
    setAttribute() {}, removeAttribute() {}, getBoundingClientRect: () => rect, querySelectorAll: () => [{ src, currentSrc: src, complete,
      naturalWidth: complete ? 800 : 0, naturalHeight: 600, dataset: { role: 'cg' }, getBoundingClientRect: () => rect }],
    insertBefore(canvas) { canvas.remove(); this.hold = canvas; canvas.parentElement = this; } });
  const stage = createStageContinuity({ document: doc, root, maxHoldMs: 1200 });
  return { makeStage, stage, show: s => { current = s; stage.sync(); }, timer: () => ({ timeout, delay }), advance: ms => { now += ms; }, paint: () => { const callbacks = frames.splice(0); for (const callback of callbacks) callback(); } };
}

test('cold source changes hold one last decoded frame, then clear it on load, neutral or timeout', () => {
  const f = continuityFixture();
  const first = f.makeStage('a.webp'); f.show(first); assert.equal(first.hold, null);
  const pending = f.makeStage('b.webp', false); f.show(pending); assert.ok(pending.hold); const oldFrame = pending.hold;
  f.stage.sync(); assert.equal(pending.hold, oldFrame); assert.equal(f.timer().delay, 1200);
  const decoded = f.makeStage('b.webp'); f.show(decoded); assert.equal(pending.hold, null); assert.equal(decoded.hold, null);
  const next = f.makeStage('c.webp', false); f.show(next); assert.ok(next.hold); assert.notEqual(next.hold, oldFrame);
  f.show(f.makeStage('neutral.webp', false, { neutral: 'unmapped' })); assert.equal(next.hold, null);
  const loadingAfterNeutral = f.makeStage('d.webp', false); f.show(loadingAfterNeutral); assert.equal(loadingAfterNeutral.hold, null);
  f.show(f.makeStage('d.webp')); const stalled = f.makeStage('e.webp', false); f.show(stalled); assert.ok(stalled.hold);
  f.advance(1200); f.timer().timeout(); assert.equal(stalled.hold, null); f.stage.sync(); assert.equal(stalled.hold, null);
});

test('request completion alone does not clear held frame before decoded paint turns', async () => {
  const f = continuityFixture(true); const first = f.makeStage('a.webp'); f.show(first);
  await Promise.resolve(); await Promise.resolve(); f.paint(); f.paint();
  const pending = f.makeStage('b.webp', false); f.show(pending); assert.ok(pending.hold);
  const loaded = f.makeStage('b.webp'); f.show(loaded); assert.ok(loaded.hold);
  await Promise.resolve(); await Promise.resolve(); f.paint(); assert.ok(loaded.hold);
  f.paint(); assert.equal(loaded.hold, null);
});