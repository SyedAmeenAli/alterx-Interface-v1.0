// Small HTML helpers for the pages.
import { esc, appRules, keyframes } from './lib.mjs';
export { esc, appRules, keyframes };

export const code = (lang, txt, o = {}) => `<div class="x-code"><div class="x-codeh"><span class="lab">${esc(o.label || lang)}</span><span class="sp"></span><button class="btn sm x-copy" type="button">Copy ${esc(lang)}</button></div><pre${o.tall ? ' class="tall"' : ''}><code${o.id ? ` id="${o.id}"` : ''}>${esc(txt.replace(/^\n+|\s+$/g, ''))}</code></pre></div>`;
export const sec = (id, title, intro, body) => `<section class="x-sec" id="${id}"><h2 class="x-h2">${esc(title)}</h2>${intro ? `<p class="x-p">${intro}</p>` : ''}${body}</section>`;
export const table = (head, rows, cls = '') => `<div class="x-tw"><table class="x-t ${cls}"><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => typeof c === 'object' && c ? `<td class="${c.cls || ''}">${c.h}</td>` : `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
/* one component: live, then its HTML and the app's own CSS */
export function entry({ id, name, tag, desc, html, demo, css, stage = '', note = '' }) {
  return `<article class="x-entry" id="${id}"><div class="x-eh"><h3 class="x-h3">${esc(name)}</h3>${tag ? `<span class="tag">${esc(tag)}</span>` : ''}</div>
<p class="x-p">${desc}</p>
<div class="x-stage ${stage}" data-live>${demo || html}</div>${note ? `<p class="x-small" style="margin-top:10px">${note}</p>` : ''}
<div class="x-code2">${code('HTML', html)}${code('CSS', css, { label: 'CSS · from the app' })}</div></article>`;
}
import { botsSource } from './lib.mjs';
const BM = new Function(botsSource().bm + ' return BM;')();
export function icon(n, cls = 'ic') { let d = ''; BM[n].forEach((row, y) => [...row].forEach((c, x) => { if (c === '#') d += `M${x} ${y}h1v1h-1z`; })); return `<svg class="${cls}" viewBox="0 0 7 7" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="${d}"/></svg>`; }
export const ICON = { trash: icon('trash') };
export const bot = (n, mood = 'idle', cls = 'av', extra = '') => `<img class="${cls}" data-bot="${n}" data-mood="${mood}" alt=""${extra}>`;
export const kbd = s => s.split(' ').map(k => `<kbd>${esc(k)}</kbd>`).join(' ');
