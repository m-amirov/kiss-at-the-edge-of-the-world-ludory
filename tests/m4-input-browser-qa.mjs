// Focused real-browser regression: Yandex 1.6.1.8 / 1.6.2.7.
// Run with the workflow-pinned Playwright installed: node tests/m4-input-browser-qa.mjs
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, firefox, webkit } from 'playwright';

const gameRoot = fileURLToPath(new URL('../game-studio/', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp',
  '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.ttf': 'font/ttf' };
const server = createServer(async (req, res) => {
  const path = resolve(gameRoot, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname === '/'
    ? '/index.html' : new URL(req.url, 'http://localhost').pathname));
  const inside = relative(gameRoot, path);
  try {
    if (inside === '..' || inside.startsWith('..' + sep) || inside.startsWith(sep)) throw new Error('invalid path');
    const data = await readFile(path);
    res.writeHead(200, { 'Content-Type': types[extname(path)] || 'application/octet-stream' });
    res.end(data);
  } catch { res.writeHead(404); res.end(); }
});
const failures = [];
function check(label, actual, expected) {
  try { assert.deepEqual(actual, expected); console.log('PASS', label); }
  catch { failures.push({ label, actual, expected }); console.error('FAIL', label, JSON.stringify({ actual, expected })); }
}
const panel = page => page.locator('.ludory-narrative__panel');
const step = page => panel(page).evaluate(p => p.dataset.beatId + ':' + (p.dataset.readerPage || 1));
const waitChanged = (page, before) => page.waitForFunction(old => {
  const p = document.querySelector('.ludory-narrative__panel');
  return p && p.dataset.beatId + ':' + (p.dataset.readerPage || 1) !== old;
}, before);
async function open(page) {
  await page.addInitScript(() => {
    window.inputEvents = [];
    // Window bubble listener observes final cancellation after game listeners.
    for (const type of ['contextmenu', 'dragstart']) window.addEventListener(type, e => {
      window.inputEvents.push({ type, trusted: e.isTrusted, prevented: e.defaultPrevented });
    });
  });
  await page.goto('http://127.0.0.1:' + server.address().port + '/', { waitUntil: 'networkidle' });
  await page.locator('#original-home').waitFor();
  await panel(page).waitFor({ state: 'attached' });
  await page.evaluate(() => document.fonts.ready);
}
async function rightClick(page, locator, label, expected) {
  await page.evaluate(() => { window.inputEvents.length = 0; });
  await locator.click({ button: 'right' });
  const result = await page.evaluate(() => window.inputEvents.filter(e => e.type === 'contextmenu').at(-1));
  check(label, result, { type: 'contextmenu', trusted: true, prevented: expected });
}
async function start(page) {
  await page.locator('[data-ui="continue-story"]').click();
  await panel(page).waitFor();
}
async function desktop(browser, label) {
  const context = await browser.newContext({ viewport: { width: 1066, height: 768 }, reducedMotion: 'reduce' });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await open(page);
    await rightClick(page, page.locator('.original-home h1'), label + ' home context menu', true);
    await page.locator('[data-ui="settings"]').click();
    const volume = page.locator('[data-ui="music-volume"]');
    await rightClick(page, volume, label + ' range retains native context behavior', false);
    await volume.focus();
    await volume.press('End');
    check(label + ' keyboard range', await volume.inputValue(), '1');
    await volume.press('Home');
    check(label + ' range editable', await volume.inputValue(), '0');
    // A genuine touch/drag on the slider remains possible; do not globally cancel pointer events.
    const vb = await volume.boundingBox();
    await volume.click({ position: { x: vb.width * 0.75, y: vb.height / 2 } });
    check(label + ' range pointer control', Number(await volume.inputValue()) > 0, true);
    await start(page);
    const prose = panel(page).locator(':scope > p:not([class])');
    const before = await step(page);
    await rightClick(page, prose, label + ' prose context menu', true);
    await rightClick(page, page.locator('[data-ui="open-menu"]'), label + ' HUD context menu', true);
    check(label + ' right clicks do not advance', await step(page), before);
    const box = await prose.boundingBox();
    await page.mouse.move(box.x + 8, box.y + 10);
    await page.mouse.down();
    await page.mouse.move(box.x + Math.min(box.width - 8, 260), box.y + 10, { steps: 12 });
    await page.waitForTimeout(500);
    await page.mouse.up();
    check(label + ' text drag no selection', await page.evaluate(() => getSelection().toString()), '');
    check(label + ' text drag no advance', await step(page), before);
    await page.waitForTimeout(400);
    // Avoid masking a regression: collect remaining independent checks even after a failed selection check.
    await page.evaluate(() => { if (getSelection().toString()) getSelection().removeAllRanges(); });
    await prose.click();
    await waitChanged(page, before);
    const afterTap = await step(page);
    await panel(page).focus();
    await page.keyboard.press('ArrowRight');
    await waitChanged(page, afterTap);
    check(label + ' deliberate tap and keyboard advance', (await step(page)) !== before, true);

    // Probe a real image target, not a synthetic dragstart dispatch.
    // The title-menu icon is not interactive; test that the browser's image drag is cancelled.
    await page.locator('[data-ui="open-menu"]').click();
    const icon = page.locator('.original-home__icon');
    const ib = await icon.boundingBox();
    await page.evaluate(() => { window.inputEvents.length = 0; });
    await page.mouse.move(ib.x + ib.width/2, ib.y + ib.height/2);
    await page.mouse.down();
    await page.mouse.move(ib.x + ib.width/2 - 90, ib.y + ib.height/2 - 60, { steps: 8 });
    await page.mouse.up();
    const imageDrag = await page.evaluate(() => ({
      unprevented: window.inputEvents.some(e => e.type === 'dragstart' && e.trusted && !e.prevented),
      style: getComputedStyle(document.querySelector('.original-home__icon')).userSelect,
    }));
    check(label + ' image drag native action', imageDrag.unprevented, false);

    // Outside the three authored surfaces, native context behavior must be untouched.
    await page.evaluate(() => {
      const probe = document.createElement('p');
      probe.id = 'outside-author-ui';
      probe.textContent = 'Outside the game surface';
      probe.style.cssText = 'position:fixed;top:8px;right:8px;z-index:10000;background:white;color:black';
      document.body.append(probe);
    });
    await rightClick(page, page.locator('#outside-author-ui'), label + ' outside surface', false);
    check(label + ' runtime errors', errors, []);
  } finally { await context.close(); }
}

async function mobile(browser) {
  const context = await browser.newContext({ viewport: { width: 320, height: 468 },
    deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  try {
    const page = await context.newPage();
    await open(page);
    await start(page);
    const prose = panel(page).locator(':scope > p:not([class])');
    const box = await prose.boundingBox();
    const before = await step(page);
    const cdp = await context.newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x+8, y: box.y+10 }] });
    await page.waitForTimeout(800);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(80);
    check('Chromium touch hold no selection', await page.evaluate(() => getSelection().toString()), '');
    check('Chromium touch hold no progression', await step(page), before);
    const touchContext = await page.evaluate(() => window.inputEvents.filter(e => e.type === 'contextmenu'));
    check('Chromium touch no unprevented context menu', touchContext.some(e => e.trusted && !e.prevented), false);
    await page.waitForTimeout(400);
    const afterHold = await step(page);
    await prose.tap();
    await waitChanged(page, afterHold);
    check('Chromium intentional touch advances', (await step(page)) !== afterHold, true);
    // Native toolbar and choice handlers remain usable in the real UI.
    const journal = page.locator('button[data-ui="journal"]');
    await journal.tap();
    check('Chromium touch journal opens', await page.locator('.ludory-narrative__journal').isVisible(), true);
    await journal.tap();
    check('Chromium touch journal closes', await page.locator('.ludory-narrative__journal').count(), 0);
    for (let i=0; i<100 && !await page.locator('button[data-action^="narrative:choose:"]').count(); i++) {
      const old = await step(page);
      await prose.tap();
      await waitChanged(page, old);
    }
    const choice = page.locator('button[data-action^="narrative:choose:"]').first();
    await choice.waitFor({ timeout: 5000 });
    const old = await step(page);
    await choice.tap();
    await waitChanged(page, old);
    check('Chromium touch choice progresses', (await step(page)) !== old, true);
  } finally { await context.close(); }
}
await new Promise(r => server.listen(0, '127.0.0.1', r));
try {
  const engines = process.argv.includes('--all-engines') ? [chromium, firefox, webkit] : [chromium];
  for (const engine of engines) {
    const browser = await engine.launch({ headless: true });
    try {
      await desktop(browser, engine.name());
      if (engine === chromium) await mobile(browser);
    } finally { await browser.close(); }
  }
  assert.deepEqual(failures, [], 'real-browser input contract regressions');
  console.log('M4_INPUT_BROWSER_PASS');
} finally { await new Promise(r => server.close(r)); }
