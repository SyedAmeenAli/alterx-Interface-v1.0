// Sprite sheets and GIFs of the ten bots, drawn by the app's own botURL().
// node tools/sprites.mjs   (after node tools/build.mjs, which writes public/js/engine.js)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { OUT, ROOT } from './lib.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');

const COL = { 'dev-1': '#7CC7FF', 'dev-2': '#B9A7FF', verifier: '#35EFC0', docs: '#FFD6A5', deploy: '#FF9BD2', security: '#FFB547', tester: '#C6F432', designer: '#FF8A6B', data: '#E8E8E4', ops: '#C9A27E' };
const TMP = path.join(ROOT, '.shots-tmp', 'frames'); fs.mkdirSync(TMP, { recursive: true });
const browser = await chromium.launch(); const page = await browser.newPage();
await page.setContent('<html><body></body></html>');
await page.addScriptTag({ content: fs.readFileSync(path.join(OUT, 'js', 'engine.js'), 'utf8') });
const frames = await page.evaluate(COL => {
  const out = [];
  for (const [n, c] of Object.entries(COL)) for (const [m, k] of Object.entries(AX.FRAMES)) for (let f = 0; f < k; f++) out.push([`${n}-${m}-${String(f).padStart(2, '0')}`, AX.botURL(n, c, m, f)]);
  return out;
}, COL);
for (const [name, url] of frames) fs.writeFileSync(path.join(TMP, name + '.png'), Buffer.from(url.split(',')[1], 'base64'));
await browser.close();
console.log(frames.length, 'frames');
execFileSync('python3', ['-I', path.join(ROOT, 'tools', 'sprites.py'), TMP, path.join(OUT, 'bots', 'sprites')], { stdio: 'inherit' });
