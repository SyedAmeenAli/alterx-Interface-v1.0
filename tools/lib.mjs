// Shared helpers for the site build: read the app's own CSS and JS so the site shows the real thing.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const APP = path.join(ROOT, 'source', 'app');
export const OUT = path.join(ROOT, 'public');
export const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');

/* ---------- a tiny CSS parser: top-level rules and at-rules ---------- */
export function parseCSS(src) {
  src = src.replace(/\/\*[\s\S]*?\*\//g, '');
  const items = []; let i = 0;
  while (i < src.length) {
    const open = src.indexOf('{', i); if (open < 0) break;
    const head = src.slice(i, open).trim();
    let depth = 1, j = open + 1;
    while (j < src.length && depth) { if (src[j] === '{') depth++; else if (src[j] === '}') depth--; j++; }
    const body = src.slice(open + 1, j - 1);
    if (head.startsWith('@media') || head.startsWith('@supports')) items.push({ at: head, rules: parseCSS(body) });
    else if (head.startsWith('@')) items.push({ raw: `${head}{${body}}`, at: head });
    else items.push({ sel: head, body: body.trim() });
    i = j;
  }
  return items;
}
export function splitSel(sel) { // split on commas that are not inside brackets
  const out = []; let d = 0, cur = '';
  for (const ch of sel) { if (ch === '(' || ch === '[') d++; if (ch === ')' || ch === ']') d--; if (ch === ',' && !d) { out.push(cur.trim()); cur = ''; } else cur += ch; }
  if (cur.trim()) out.push(cur.trim()); return out;
}

/* scope every app rule under .kit, so the site can use the app's components anywhere */
function scopeOne(s, inMedia) {
  if (s === ':root') return '.kit';
  if (/^html\b/.test(s) || s === 'main') return null;
  if (inMedia && /(^|\s|\.)side\b|body\.open|^body$/.test(s)) return null;
  if (s === '*') return '.kit,.kit *';
  if (/^body/.test(s)) return '.kit' + s.slice(4);
  if (/^\.t-(arcade|studio|clay|work)$/.test(s)) return '.kit' + s;
  return '.kit ' + s;
}
export function scopeCSS(items, inMedia = false) {
  let out = '';
  for (const it of items) {
    if (it.raw) { out += it.raw + '\n'; continue; }
    if (it.rules) { const inner = scopeCSS(it.rules, true); if (inner.trim()) out += `${it.at}{\n${inner}}\n`; continue; }
    if (it.sel === 'html,body' || it.sel === 'body') continue;
    const sels = splitSel(it.sel).map(s => scopeOne(s, inMedia)).filter(Boolean);
    if (sels.length) out += `${sels.join(',')}{${it.body}}\n`;
  }
  return out;
}

function decls(body) { const out = []; let d = 0, cur = ''; for (const ch of body) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ';' && !d) { if (cur.trim()) out.push(cur.trim()); cur = ''; } else cur += ch; } if (cur.trim()) out.push(cur.trim()); return out; }
export const pretty = (sel, body, ind = '') => `${ind}${sel} {\n${decls(body).map(x => `${ind}  ${x.replace(/\s+/g, ' ')};`).join('\n')}\n${ind}}`;
/* pull the app's own rules for a component, exactly as written in style.css */
let APPCSS = null;
export function appRules(test) {
  APPCSS = APPCSS || parseCSS(read('source/app/style.css'));
  const hit = s => (typeof test === 'function' ? test(s) : test.some(t => s === t || s.startsWith(t + ' ') || s.startsWith(t + ':') || s.startsWith(t + '.') || s.startsWith(t + '::') || s.startsWith(t + '>') || s.startsWith(t + '[')));
  const lines = [];
  const walk = (items, media) => items.forEach(it => {
    if (it.rules) { const sub = []; it.rules.forEach(r => r.sel && splitSel(r.sel).some(hit) && sub.push(pretty(r.sel, r.body, '  '))); if (sub.length) lines.push(`${it.at}{\n${sub.join('\n')}\n}`); return; }
    if (it.raw) { if (typeof test !== 'function' && test.some(t => it.at === '@keyframes ' + t)) lines.push(it.raw); return; }
    if (splitSel(it.sel).some(hit)) lines.push(pretty(it.sel, it.body));
  });
  walk(APPCSS);
  return lines.join('\n');
}
export function keyframes(names) { APPCSS = APPCSS || parseCSS(read('source/app/style.css')); return APPCSS.filter(it => it.raw && names.some(n => it.at === '@keyframes ' + n)).map(it => it.raw.replace(/\{/, ' {\n  ').replace(/\}\s*\}$/, '}\n}').replace(/\}(?=\S)/g, '}\n  ')).join('\n'); }

/* the bot drawing code, straight from the app */
export function botsSource() {
  const js = read('source/app/app.js');
  const a = js.indexOf('const BOTS = {'), b = js.indexOf('/* one clock animates');
  const seq = js.match(/const SEQ = \{[^\n]*\};/)[0];
  const bm = js.slice(js.indexOf('const BM = {'), js.indexOf('function icon('));
  return { bots: js.slice(a, b), seq, bm };
}

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function write(rel, content) { const p = path.join(OUT, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, content); }
export function copy(from, to) { const p = path.join(OUT, to); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.copyFileSync(path.join(ROOT, from), p); }
