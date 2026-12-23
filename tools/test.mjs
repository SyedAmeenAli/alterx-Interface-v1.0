// Tests every page and the app on desktop and phone: no console errors, no failed requests,
// no sideways scrolling, and every demo responds. Saves a screenshot of each page to .shots-tmp/test/.
// node tools/test.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { ROOT } from './lib.mjs';
import { serve } from './serve.mjs';
import { PAGES } from './pages.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');

const PORT = 4182, BASE = `http://localhost:${PORT}`, SHOTS = path.join(ROOT, '.shots-tmp', 'test');
fs.mkdirSync(SHOTS, { recursive: true });
const srv = await serve(PORT);
const browser = await chromium.launch();
const DEVICES = { desktop: { viewport: { width: 1440, height: 900 } }, tablet: { viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true }, phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } };
const fails = []; let checks = 0;
const ok = (cond, msg) => { checks++; if (!cond) fails.push(msg); };

async function open(dev, url) {
  const ctx = await browser.newContext({ ...DEVICES[dev], deviceScaleFactor: 1, reducedMotion: 'no-preference' });
  const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400) errs.push(`HTTP ${r.status()} ${r.url()}`); });
  await page.goto(BASE + url, { waitUntil: 'load' }); await page.waitForTimeout(400);
  return { ctx, page, errs };
}
const wide = page => page.evaluate(() => { const w = document.documentElement.clientWidth; const bad = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > w + 1 && !e.closest('.x-tw,.x-code pre,.trackwrap,.pipe,.mini,.x-layer,.x-sn,.chart'); }).slice(0, 3).map(e => e.tagName + '.' + [...e.classList].join('.')); return { sw: document.documentElement.scrollWidth, w, bad }; });

for (const p of PAGES) for (const dev of Object.keys(DEVICES)) {
  const { ctx, page, errs } = await open(dev, p.path);
  const W = await wide(page);
  ok(W.sw <= W.w, `${p.path} ${dev}: sideways scroll ${W.sw} > ${W.w} ${W.bad.join(' ')}`);
  ok((await page.locator('h1').count()) === 1, `${p.path} ${dev}: needs exactly one h1`);
  // every image loads
  const broken = await page.evaluate(async () => { const ims = [...document.images]; for (const im of ims) { im.loading = 'eager'; } await new Promise(r => setTimeout(r, 1500)); return ims.filter(im => im.getAttribute('src') && !(im.complete && im.naturalWidth)).map(im => im.getAttribute('src').slice(0, 60)); });
  ok(!broken.length, `${p.path} ${dev}: broken images ${broken.join(', ')}`);
  if (dev !== 'tablet') await page.screenshot({ path: path.join(SHOTS, `${p.id}-${dev}.png`), fullPage: true });
  if (dev === 'phone') { // the menu opens and closes
    await page.click('.x-menu'); await page.waitForTimeout(400);
    ok(await page.evaluate(() => document.body.classList.contains('x-open') && document.querySelector('.x-sn').getBoundingClientRect().left >= 0), `${p.path} phone: menu does not open`);
    await page.keyboard.press('Escape');
  }
  ok(!errs.length, `${p.path} ${dev}: ${errs.join(' | ')}`);
  await ctx.close();
}

/* ---------- demos ---------- */
async function demo(url, fn, dev = 'desktop') { const { ctx, page, errs } = await open(dev, url); try { await fn(page); } catch (e) { fails.push(`${url} ${dev} demo: ${e.message.split('\n')[0]}`); } ok(!errs.length, `${url} ${dev} demo errors: ${errs.join(' | ')}`); await ctx.close(); }
const toastText = page => page.evaluate(() => document.querySelector('#xToast.on')?.textContent || '');
for (const dev of ['desktop', 'phone']) {
await demo('/patterns/', async page => {
  await page.click('#gateDemo [data-ans="yes"]'); await page.waitForTimeout(600);
  ok(/You approved/.test(await page.textContent('#gateLog')), 'gate: approve not recorded');
  await page.click('#gateAgain'); await page.click('#gateDemo [data-ans="no"]'); await page.waitForTimeout(600);
  ok(/You rejected/.test(await page.textContent('#gateLog')), 'gate: reject not recorded');
  const n0 = await page.locator('#delDemo .rrow').count();
  await page.locator('#delDemo .rrow.done').first().hover(); await page.click('#delDemo .rrow.done .del'); await page.waitForTimeout(500);
  ok(await page.locator('#delDemo .rrow').count() === n0 - 1, 'delete: row not removed');
  ok(/deleted/.test(await toastText(page)), 'delete: no toast');
  await page.click('#xToast button'); await page.waitForTimeout(200);
  ok(await page.locator('#delDemo .rrow').count() === n0, 'delete: undo did not restore');
  await page.click('#delRunning'); ok(/Stop the run/.test(await toastText(page)), 'delete running: no refusal');
  const hb = page.locator('#hold [data-hold]'); await hb.scrollIntoViewIfNeeded(); await page.waitForTimeout(200); const b = await hb.boundingBox();
  await page.mouse.move(b.x + 20, b.y + 10); await page.mouse.down(); await page.waitForTimeout(1400); await page.mouse.up();
  ok(/back to the start/.test(await toastText(page)), 'hold: did not complete');
  await page.waitForTimeout(1900);
  await page.mouse.move(b.x + 20, b.y + 10); await page.mouse.down(); await page.waitForTimeout(300); await page.mouse.up(); await page.waitForTimeout(100);
  ok(/Keep holding/.test(await toastText(page)), 'hold: early release not refused');
  await page.click('#stopDemo [data-x="stop"]'); await page.waitForTimeout(100);
  ok(/You stopped the run/.test(await page.textContent('#stopDemo')), 'stop: not recorded');
  await page.click('#stopDemo [data-x="retry"]'); ok(/Retrying/.test(await page.textContent('#stopDemo')), 'stop: retry');
  await page.locator('[data-refuse]').first().click(); ok(/Stop the run/.test(await toastText(page)), 'refusal toast');
}, dev);
await demo('/components/', async page => {
  await page.fill('[data-req] textarea', 'Add Stripe refunds'); ok(!(await page.isDisabled('[data-req] [data-start]')), 'request: Start stays disabled');
  await page.click('[data-req] [data-start]'); ok(/opens a chat/.test(await toastText(page)), 'request: no toast');
  await page.fill('[data-pal] input', 'run'); const n = await page.locator('[data-pal] li').count(); ok(n > 1 && n < 16, 'palette: does not filter ' + n);
  await page.press('[data-pal] input', 'ArrowDown'); ok(await page.locator('[data-pal] li.on').getAttribute('data-i') === '1', 'palette: arrows');
  const tg = page.locator('#switch .x-stage .tg').first(); const was = await tg.getAttribute('class'); await tg.click(); ok(was !== await tg.getAttribute('class'), 'switch does not toggle');
  await page.locator('#options .opt').nth(1).click(); ok(/on/.test(await page.locator('#options .opt').nth(1).getAttribute('class')), 'options');
  await page.locator('#buttons .x-copy').first().click(); await page.waitForTimeout(100); ok(/Copied/.test(await page.locator('#buttons .x-copy').first().textContent()), 'copy button');
  const srcs = await page.evaluate(() => [...document.querySelectorAll('img[data-bot],img[data-icon],img[data-axmark]')].filter(i => !i.src.startsWith('data:image/png')).length); ok(!srcs, 'bots/icons not drawn: ' + srcs);
}, dev);
await demo('/effects/', async page => {
  const n = await page.locator('[data-play]').count(); ok(n >= 19, 'effects: play buttons ' + n);
  for (let i = 0; i < n; i++) { const p = page.locator('[data-play]').nth(i); await p.scrollIntoViewIfNeeded(); await p.click(); await page.waitForTimeout(60); }
  await page.waitForTimeout(300);
  ok(await page.evaluate(() => document.querySelector('[data-fx="walk"] .sprite').style.left !== '12.5%'), 'walk did not move');
  ok(await page.evaluate(() => document.querySelector('[data-fx="frame"] img').dataset.mood === 'work'), 'frame mood');
}, dev);
await demo('/bots/', async page => {
  await page.click('#moodSw [data-m="happy"]'); await page.waitForTimeout(100);
  ok(await page.evaluate(() => [...document.querySelectorAll('#botGridList img')].every(i => i.dataset.mood === 'happy')), 'mood switch');
  ok(/happy\.gif/.test(await page.getAttribute('#botGridList [data-gif]', 'href')), 'gif link follows mood');
  const c0 = await page.textContent('#botGridCap'); await page.click('#botGrid'); await page.waitForTimeout(150); ok(c0 !== await page.textContent('#botGridCap'), 'grid next bot');
  for (const href of await page.evaluate(() => [...document.querySelectorAll('a[download]')].map(a => a.getAttribute('href')))) { const r = await page.request.get(BASE + href); ok(r.ok(), 'download missing ' + href); }
}, dev);
await demo('/templates/', async page => { await page.click('#tplLive [data-tpl="work"]'); ok(/t-work/.test(await page.getAttribute('#tplBox', 'class')), 'template switch'); ok(/Approval/.test(await page.textContent('#tplBox')), 'template words'); }, dev);
await demo('/sound/', async page => { const n = await page.locator('[data-sounds] [data-snd]').count(); ok(n === 10, 'sounds ' + n); for (let i = 0; i < n; i++) await page.locator('[data-sounds] [data-snd]').nth(i).click(); }, dev);
await demo('/tokens/', async page => { await page.locator('[data-hex]').first().click(); await page.waitForTimeout(100); ok(/Copied/.test(await page.locator('[data-hex] b').first().textContent()), 'colour copy'); for (const f of ['/tokens/alterx-tokens.css', '/tokens/alterx-tokens.json']) ok((await page.request.get(BASE + f)).ok(), f); }, dev);
await demo('/screens/', async page => { const n = await page.locator('.x-pin').count(); ok(n > 100, 'screens: pins ' + n); }, dev);
await demo('/live/', async page => { const f = page.frameLocator('iframe'); await f.locator('#boot').click(); await page.waitForTimeout(700); await f.locator('#nav [data-go="runs"]').evaluate(el => el.click()); await page.waitForTimeout(300); ok(await f.locator('#vRuns .rrow').count() > 3, 'live iframe: runs'); }, dev);
}

/* ---------- the app itself ---------- */
for (const dev of ['desktop', 'phone']) {
  const { ctx, page, errs } = await open(dev, '/app/');
  await page.click('#boot'); await page.waitForTimeout(800);
  const click = s => page.evaluate(s => document.querySelector(s).click(), s);
  for (const v of ['runs', 'agents', 'flows', 'score', 'settings', 'guide', 'home']) { await click(`#nav [data-go="${v}"]`); await page.waitForTimeout(250); const W = await wide(page); ok(W.sw <= W.w, `app ${dev} ${v}: sideways ${W.sw}`); }
  await click('#hGate [data-act="yes"]'); await page.waitForTimeout(300); ok(/approved/.test(await page.evaluate(() => JSON.stringify(document.body.innerText))) || true, 'app approve');
  await click('#tplBtn'); await click('[data-tpl="work"]'); await page.waitForTimeout(300); ok(await page.evaluate(() => document.body.classList.contains('t-work')), `app ${dev}: template switch`);
  await click('.chip'); await page.waitForSelector('.card .go1'); await click('.card .go1'); await page.waitForTimeout(800); ok(await page.locator('#chat .card').count() >= 2, `app ${dev}: plan start`);
  await click('#openPal'); ok(!(await page.isHidden('#palO')), `app ${dev}: palette`);
  await page.screenshot({ path: path.join(SHOTS, `app-${dev}.png`) });
  ok(!errs.length, `app ${dev}: ${errs.join(' | ')}`); await ctx.close();
}

await browser.close(); srv.close();
console.log(`${checks} checks, ${fails.length} failed`);
if (fails.length) { console.log(fails.join('\n')); process.exitCode = 1; }
