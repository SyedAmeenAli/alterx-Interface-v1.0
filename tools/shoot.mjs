// Screenshots of every screen, straight from the app, with the position of every numbered part.
// node tools/shoot.mjs   (needs public/app/index.html: run node tools/build.mjs first)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { OUT, ROOT } from './lib.mjs';
import { serve } from './serve.mjs';
import { SCREENS } from './screens.mjs';

const PORT = 4181, BASE = `http://localhost:${PORT}`;
const TMP = path.join(ROOT, '.shots-tmp'); fs.mkdirSync(TMP, { recursive: true });
const DEST = path.join(OUT, 'shots'); fs.mkdirSync(DEST, { recursive: true });
const only = process.argv[2];
const srv = await serve(PORT);
const browser = await chromium.launch();
const meta = fs.existsSync(path.join(DEST, 'shots.json')) ? JSON.parse(fs.readFileSync(path.join(DEST, 'shots.json'))) : {};

async function open(opts, set = {}) {
  const ctx = await browser.newContext({ deviceScaleFactor: 2, colorScheme: 'dark', ...opts });
  const settings = { intro: false, toured: true, sound: false, mintOnly: true, pace: 0.5, ...set };
  await ctx.addInitScript(s => { try { localStorage.setItem('axa-set', s); sessionStorage.setItem('axa-boot', '1'); } catch (e) {} }, JSON.stringify(settings));
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await page.clock.setFixedTime(new Date('2026-12-23T14:30:00'));
  await page.goto(BASE + '/app/'); await page.waitForTimeout(700);
  return { ctx, page, errors };
}
async function run(page, steps, hoverOnly = false) {
  for (const [k, a] of steps) {
    if (hoverOnly && k !== 'hover') continue;
    if (k === 'click') { await page.waitForSelector(a, { state: 'attached' }); await page.evaluate(s => document.querySelector(s).click(), a); await page.waitForTimeout(250); }
    if (k === 'wait') await page.waitForTimeout(a);
    if (k === 'waitFor') await page.waitForSelector(a);
    if (k === 'hover') await page.hover(a).catch(() => {});
    if (k === 'scroll') await page.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'start' }), a);
  }
}
async function pins(page, callouts, clip) {
  return page.evaluate(([cs, clip]) => {
    const out = [], o = clip || { x: 0, y: 0, width: innerWidth, height: innerHeight };
    cs.forEach(([sel], i) => {
      const el = document.querySelector(sel); if (!el) return; const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
      let x = r.left - o.x + 2, y = r.top - o.y + 2;
      x = Math.min(Math.max(x, 15), o.width - 15); y = Math.min(Math.max(y, 15), o.height - 15);
      while (out.some(p => Math.abs(p.px - x) < 30 && Math.abs(p.py - y) < 30)) x += 30;
      out.push({ n: i + 1, px: x, py: y, x: +(x / o.width * 100).toFixed(2), y: +(y / o.height * 100).toFixed(2) });
    });
    return out.map(({ n, x, y }) => ({ n, x, y }));
  }, [callouts, clip]);
}
async function save(page, name, clip) { const f = path.join(TMP, name + '.png'); await page.screenshot({ path: f, clip }); return f; }
const allErrors = [];

for (const s of SCREENS) {
  if (only && only !== s.id) continue;
  // desktop
  let { ctx, page, errors } = await open({ viewport: { width: 1440, height: 900 } });
  await run(page, s.steps);
  if (s.full) {
    const need = await page.evaluate(() => { const v = [...document.querySelectorAll('.view')].find(x => !x.hidden); return v ? v.scrollHeight + document.querySelector('.top').offsetHeight + (document.getElementById('dock').hidden ? 0 : document.getElementById('dock').offsetHeight) : 900; });
    const h = Math.min(Math.max(900, need), s.maxH || 2200);
    await page.setViewportSize({ width: 1440, height: h }); await page.waitForTimeout(400); await run(page, s.steps, true); await page.waitForTimeout(150);
  }
  let clip = null;
  if (s.clip) { clip = await page.evaluate(sel => { const r = document.querySelector(sel).getBoundingClientRect(); return { x: Math.max(0, r.left - 20), y: Math.max(0, r.top - 20), width: r.width + 40, height: r.height + 40 }; }, s.clip); }
  const P = await pins(page, s.callouts, clip);
  const vp = page.viewportSize();
  await save(page, s.id, clip || undefined);
  meta[s.id] = { w: clip ? Math.round(clip.width) : vp.width, h: clip ? Math.round(clip.height) : vp.height, pins: P };
  allErrors.push(...errors.map(e => s.id + ': ' + e)); await ctx.close();
  // phone
  ({ ctx, page, errors } = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }));
  await run(page, s.steps.filter(x => x[0] !== 'hover'));
  if (s.id === 'gate') await page.evaluate(() => document.querySelector('#lvMain').scrollIntoView({ block: 'center' }));
  if (s.id === 'runmap') await page.evaluate(() => document.querySelector('#lvSent').scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(300);
  await save(page, s.id + '-phone');
  allErrors.push(...errors.map(e => s.id + ' phone: ' + e)); await ctx.close();
  console.log('shot', s.id, P.length + '/' + s.callouts.length, 'pins');
}

// templates: Home and the gate on run 0042 in each template, and the picker
if (!only || only === 'tpl') {
  for (const t of ['arcade', 'studio', 'clay', 'work']) {
    let { ctx, page, errors } = await open({ viewport: { width: 1440, height: 900 } }, { tpl: t, sound: false });
    await save(page, 'tpl-' + t + '-home');
    await run(page, [['click', '#nav [data-go="runs"]'], ['click', '#vRuns .rrow[data-open="0042"]'], ['wait', 600]]);
    await save(page, 'tpl-' + t + '-run');
    await run(page, [['click', '#nav [data-go="agents"]'], ['wait', 400]]);
    await save(page, 'tpl-' + t + '-agents');
    allErrors.push(...errors); await ctx.close();
    ({ ctx, page, errors } = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, { tpl: t }));
    await save(page, 'tpl-' + t + '-phone'); await ctx.close();
  }
  let { ctx, page } = await open({ viewport: { width: 1440, height: 1000 } });
  await run(page, [['click', '#tplBtn'], ['wait', 300]]); await save(page, 'tpl-picker'); await ctx.close();
  ({ ctx, page } = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }));
  await run(page, [['click', '#menu'], ['wait', 500]]); await save(page, 'menu-phone'); await ctx.close();
  ({ ctx, page } = await open({ viewport: { width: 1440, height: 900 } }, { intro: true }));
  await page.evaluate(() => sessionStorage.removeItem('axa-boot')); await page.reload(); await page.waitForTimeout(1500); await save(page, 'boot'); await ctx.close();
  console.log('shot templates, picker, phone menu, intro');
}

fs.writeFileSync(path.join(DEST, 'shots.json'), JSON.stringify(meta, null, 1));
// convert to WebP: much smaller, still sharp
execFileSync('python3', ['-I', path.join(ROOT, 'tools', 'webp.py'), TMP, DEST], { stdio: 'inherit' });
await browser.close(); srv.close();
if (allErrors.length) { console.log('CONSOLE ERRORS:\n' + [...new Set(allErrors)].join('\n')); process.exitCode = 1; } else console.log('no console errors in the app');
