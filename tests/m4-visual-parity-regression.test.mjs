import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';

const ui = new URL('../game-studio/src/ui/original-game-ui.js', import.meta.url);
const css = new URL('../game-studio/src/ui/original-game.css', import.meta.url);
const browserQaScript = new URL('./m4-browser-qa.mjs', import.meta.url);

test('menu copy and action grouping follow the pinned original without inventing episode controls', async () => {
  const source = await readFile(ui, 'utf8');
  assert.match(source, /РОМАНТИЧЕСКАЯ ИСТОРИЯ · ИСЛАНДИЯ/);
  assert.match(source, /Три недели дороги\. Три возможные истории любви\. И возможность выбрать себя\./);
  assert.match(source, /original-home__secondary/);
  assert.match(source, /data-ui="settings">Настройки<\/button>/);
  assert.doesNotMatch(source, />Эпизоды<\/button>/);
});

test('primary menu action names the actual fresh or restored runtime state', async () => {
  const { originalMenuActionLabel } = await import(ui.href);
  assert.equal(originalMenuActionLabel(false), 'Новая игра');
  assert.equal(originalMenuActionLabel(true), 'Продолжить чтение');
});

test('menu follows only the validated native save or restore status, in either language', async () => {
  const { originalSaveAvailableFromRuntimeStatus } = await import(ui.href);
  for (const status of ['Сохранено', 'Сохранение восстановлено', 'Saved', 'Save restored']) {
    assert.equal(originalSaveAvailableFromRuntimeStatus(status), true, status);
  }
  for (const status of ['История запущена', 'Story started', 'Сохранения недоступны',
    'Saving is unavailable', 'Не удалось восстановить сохранение. Исходная запись не изменена.',
    'Could not restore your save. The original record was kept.', '', 'unrecognized status']) {
    assert.equal(originalSaveAvailableFromRuntimeStatus(status, true), false, status);
  }
  for (const status of ['Не удалось сохранить', 'Could not save']) {
    assert.equal(originalSaveAvailableFromRuntimeStatus(status, false), false, status);
    assert.equal(originalSaveAvailableFromRuntimeStatus(status, true), true, status);
  }
});

test('reader parity keeps the menu first, keeps runtime utilities real, and protects mobile artwork', async () => {
  const source = await readFile(css, 'utf8');
  assert.match(source, /\.reader-chrome\s*\{[^}]*left:\s*0/s);
  assert.match(source, /#game \.ludory-narrative__toolbar\s*\{[^}]*right:/s);
  assert.match(source, /@media \(max-width: 680px\)[\s\S]*?\.ludory-narrative__cg\s*\{[^}]*object-fit:\s*contain/s);
  assert.match(source, /#game \.ludory-narrative__panel\s*\{[^}]*overflow-y:\s*auto/s);
  assert.match(source, /@media \(max-width: 680px\)[\s\S]*?\.ludory-narrative__panel\s*\{[^}]*max-height:\s*min\(64dvh,560px\)/s);
  assert.match(source, /stage\[data-original-cg\]::before/);
  const uiSource = await readFile(ui, 'utf8');
  assert.match(uiSource, /getAttribute\('src'\)\s*\|\|\s*image\.currentSrc/,
    'responsive source switching must use the current src attribute before currentSrc');
  assert.match(uiSource, /addEventListener\('load',[\s\S]*?ludory-narrative__cg/);
  assert.match(uiSource, /requestAnimationFrame\(retry\)/);
});

test('approved mobile CG compositions are explicit and keep the runtime controls in one row', async () => {
  const { originalCgComposition } = await import(`${ui.href}?composition-regression`);
  const expected = {
    'vis-s03-damir.png': 'a2-s03',
    'vis-s07-kitchen-pasta.png': 'a1-s07',
    'vis-s07-kitchen-cards.png': 'a1-s07',
    'vis-s26-eric-choice.png': 'a2-s26',
    'vis-s26-nick-choice.png': 'a2-s26',
    'vis-s26-damir-choice.png': 'a2-s26',
    'vis-s26-alice-choice.png': 'a2-s26',
    'vis-s38-alice-nick-ordinary-day.png': 'a2-group',
    'vis-s39-alice-damir-cafe.png': 'a2-s39',
    'vis-s39-alice-damir-cafe-walk.png': 'a2-s39',
  };
  for (const [mediaFile, composition] of Object.entries(expected)) {
    assert.equal(originalCgComposition(mediaFile), composition, mediaFile);
  }
  assert.equal(originalCgComposition('vis-unmapped.png'), 'default');

  const source = await readFile(css, 'utf8');
  assert.match(source, /data-original-cg-composition\][\s\S]*?object-fit:\s*contain/);
  assert.match(source, /data-original-cg-source-mode="portrait"\][\s\S]*?display:\s*none/);
  assert.match(source, /data-original-cg-mobile-fallback="true"\][\s\S]*?transform:\s*none/);
  assert.doesNotMatch(source, /transform:\s*scale\((?:1\.45|1\.6|1\.48|1\.18)\)/);
  assert.match(source, /data-original-cg-composition\][\s\S]*?object-fit:\s*contain/);
  assert.match(source, /data-original-cg-mobile-fallback="true"[\s\S]*?\.ludory-narrative__background[\s\S]*?object-fit:\s*cover/);
  assert.match(source, /data-original-cg-mobile-fallback="true"[\s\S]*?object-position:\s*center center/);
  assert.match(source, /--original-cg-safe-top:\s*0px/);
  assert.match(source, /\.reader-chrome\s*\{[^}]*background:\s*transparent/);
  assert.match(source, /\.reader-chrome\s*\{[^}]*env\(safe-area-inset-top/);
  assert.match(source, /data-original-cg-media="vis-s39-alice-damir-cafe-walk\.png"\]\[data-original-cg-source-mode="portrait"\][\s\S]*?\.ludory-narrative__background[\s\S]*?top:\s*var\(--original-cg-safe-top\)/);
  assert.match(source, /data-original-cg-composition\][\s\S]*?top:\s*var\(--original-cg-safe-top\)/);
  assert.match(source, /data-original-cg-mobile-fallback="true"[\s\S]*?\.ludory-narrative__background[\s\S]*?top:\s*0/);
  assert.match(source, /data-original-cg-composition="a2-group"[\s\S]*?\.ludory-narrative__panel/);
  assert.match(source, /data-original-cg-composition="a2-group"[\s\S]*?text-shadow:/);
  assert.match(source, /scroll-padding-block-end:\s*max\(18px,[\s\S]*?safe-area-inset-bottom/);
  assert.match(source, /scroll-margin-block-end:\s*max\(18px,[\s\S]*?safe-area-inset-bottom/);
  assert.match(source, /\.ludory-narrative__panel\s*\{[^}]*min-height:\s*0/);
  assert.match(source, /@media \(max-width: 680px\)[\s\S]*?\.ludory-narrative__toolbar \{\s*top:\s*max\(10px,/);
  const browserQa = await readFile(browserQaScript, 'utf8');
  assert.match(browserQa, /panelScrollable:\s*panelElement\s*\?\s*panelElement\.scrollHeight\s*>\s*panelElement\.clientHeight/);
  assert.match(browserQa, /assertShortReaderPages\(/,
    'browser QA must cover real short-page narrative progression');
  assert.match(browserQa, /Далее must not be visible/);
  assert.doesNotMatch(browserQa, /Далее must be reachable/);
  assert.match(browserQa, /data-original-cg-media/);
  assert.match(browserQa, /scrollIntoViewIfNeeded\(\)/);
  assert.match(browserQa, /action\.y\s*>=\s*-2[\s\S]*?action\.y\s*\+\s*action\.height/);
  // The approved floating text HUD overlays full-height artwork; the old
  // solid navigation bar required a gap above the CG. Assert the new exact
  // image top and the accessible, transparent, 44px medium-weight controls.
  assert.match(browserQa, /Math\.abs\(geometry\.y\)\s*<=\s*1/);
  assert.match(browserQa, /nav\.length\s*>=\s*2\s*&&\s*nav\.every\(e=>e\.width>=44&&e\.height>=44&&e\.border==='0px'&&e\.bg==='rgba\(0, 0, 0, 0\)'&&e\.weight==='500'\)/);
});

test('S39 active artwork follows canonical paragraph beats without UI page-count coupling', async () => {
  const story = await import('../game-studio/src/scenes/s39.js');
  const authored = story.s39Active.trim().split(/\n\s*\n/u);
  const presentation = JSON.parse(await readFile(new URL('../game-studio/visuals/presentation.json', import.meta.url), 'utf8'));
  assert.equal(authored.length, 3);
  assert.match(authored[0], /^Они вышли из гостевого дома/u);
  assert.match(authored[1], /^В кафе они заказали/u);
  assert.match(authored[2], /^У Дамира зазвонил телефон/u);
  assert.equal(presentation.beats['s39-active-01'][0].id, 'visual-s39-alice-damir-walk-prelude-1');
  assert.equal(presentation.beats['s39-active-01'][0].cg.mediaId, 's39-alice-damir-musical-postcard-shop');
  assert.equal(presentation.beats['s39-active-01'][0].cg.mode, 'replace-stage');
  assert.equal(presentation.beats['s39-active-01'][0].background, undefined);
  for (const id of ['s39-active-02', 's39-active-03']) {
    assert.equal(presentation.beats[id][0].cg.mediaId, 's39-alice-damir-cafe');
    assert.equal(presentation.beats[id][0].cg.mode, 'replace-stage');
  }
  // The paused-route opening is already in the café; do not move its cue.
  assert.equal(presentation.beats['s39-paused-01'][0].cg.mediaId, 's39-alice-damir-cafe');
  assert.equal(presentation.beats['s39-common-01'][0].id, 'visual-s39-alice-damir-cafe-walk-1');
  assert.equal(presentation.beats['s39-common-01'][0].cg.mediaId, 's39-damir-invites-alice-to-buy-bread');
  assert.equal(presentation.beats['s39-common-01'][0].cg.mode, 'replace-stage');
  assert.equal(presentation.beats['s39-common-01'][0].background, undefined);
});
