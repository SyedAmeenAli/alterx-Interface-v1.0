/* AlterX Interface v1.0: one script for every page. Bots, sounds and effects come from the app (engine.js). */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const A = window.AX;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- the ten agents, as the app defines them ---------- */
const TEAM = {
  'dev-1': ['#7CC7FF', 'Builder. Writes the code.', 'Its antenna light pulses mint.'],
  'dev-2': ['#B9A7FF', 'Second builder. Takes tasks in parallel.', 'A music note floats up from its headphones.'],
  'verifier': ['#35EFC0', 'Checks every stage against the spec.', 'Its hover flame flickers.'],
  'docs': ['#FFD6A5', 'Writes changelogs, readmes and notes.', 'It types a line onto its page.'],
  'deploy': ['#FF9BD2', 'Ships to production, only with your approval.', 'Its rocket flame burns and flares.'],
  'security': ['#FFB547', 'Scans for secrets and risky changes.', 'A shine runs across its helmet.'],
  'tester': ['#C6F432', 'Writes and runs extra tests. Catches bugs early.', 'Its legs wiggle.'],
  'designer': ['#FF8A6B', 'Draws screens and checks they match the brand.', 'It taps its feet, one then the other.'],
  'data': ['#E8E8E4', 'Writes database changes and checks migrations.', 'A scan light sweeps its visor.'],
  'ops': ['#C9A27E', 'Watches servers, logs and costs after a deploy.', 'Lights chase round its gear.']
};
window.AXTEAM = TEAM;
const colorOf = im => im.dataset.c || (TEAM[im.dataset.bot] || ['#C9C9C6'])[0];

/* ---------- bots: draw every sprite, then one clock moves them all ---------- */
function paintBots(root = document) {
  $$('img[data-bot]', root).forEach(im => {
    if (!im.dataset.ph) im.dataset.ph = String(Math.floor(Math.random() * 12));
    im.src = A.botURL(im.dataset.bot, colorOf(im), im.dataset.mood || 'idle', +im.dataset.frame || 0);
  });
}
window.paintBots = paintBots;
paintBots();
let tick = 0;
setInterval(() => {
  if (calm() || document.hidden) return; tick++;
  $$('img[data-bot]').forEach(im => {
    if (im.dataset.still != null) return;
    const r = im.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
    const src = A.botURL(im.dataset.bot, colorOf(im), im.dataset.mood || 'idle', tick + (+im.dataset.ph || 0));
    if (im.getAttribute('src') !== src) im.src = src;
  });
}, 230);

/* ---------- sound: the app's own square-wave notes ---------- */
let AC = null, vol = 0.6;
function tone(f, t, d, type, v) { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07 * vol * v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + 0.02); }
function snd(n) {
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
    let t = AC.currentTime + 0.01; for (const [f, d] of A.SEQ[n] || []) { tone(f, t, d, n === 'err' ? 'sawtooth' : 'square', n === 'tick' || n === 'nav' ? .4 : 1); t += d; } } catch (e) {}
}
window.snd = snd;

/* ---------- effects: burst, shake ---------- */
const layer = document.createElement('div'); layer.className = 'x-layer'; layer.innerHTML = '<div class="toast" id="xToast" role="status" aria-live="polite"></div>'; document.body.appendChild(layer);
function burst(el, color = '#35EFC0', n = 16) {
  if (!el || calm()) return; const b = el.getBoundingClientRect(); if (!b.width) return;
  const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
  for (let k = 0; k < n; k++) { const p = document.createElement('i'); p.className = 'px-bit'; const a = (k / n) * Math.PI * 2 + Math.random() * .4, d = 40 + Math.random() * 46;
    p.style.cssText = `left:${cx}px;top:${cy}px;background:${k % 4 === 3 ? '#F4F4F2' : color};--dx:${Math.round(Math.cos(a) * d / 4) * 4}px;--dy:${Math.round(Math.sin(a) * d / 4) * 4}px`;
    layer.appendChild(p); setTimeout(() => p.remove(), 720); }
}
function shake(el) { if (!el || calm()) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 420); }
window.burst = burst; window.shake = shake;

/* ---------- toast: the app's toast, with Undo and its 6 s bar ---------- */
function toast(msg, act, fn, ms) {
  const t = $('#xToast'), dur = ms || (act ? 5000 : 2200);
  t.innerHTML = `<span>${msg}</span>${act ? `<button>${esc(act)}</button><i class="tbar" style="animation-duration:${dur}ms"></i>` : ''}`;
  if (act) t.querySelector('button').onclick = () => { t.classList.remove('on'); fn(); };
  t.classList.remove('on'); void t.offsetWidth; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), dur);
}
window.toast = toast;

/* ---------- menu ---------- */
const menu = $('.x-menu');
if (menu) {
  menu.onclick = () => { const o = document.body.classList.toggle('x-open'); menu.setAttribute('aria-expanded', o); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { document.body.classList.remove('x-open'); menu.setAttribute('aria-expanded', 'false'); } });
  document.addEventListener('click', e => { if (document.body.classList.contains('x-open') && !e.target.closest('.x-sn,.x-menu')) { document.body.classList.remove('x-open'); menu.setAttribute('aria-expanded', 'false'); } });
}

/* ---------- copy code, copy colours ---------- */
async function copyText(txt) { try { await navigator.clipboard.writeText(txt); return true; } catch (e) { const ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (er) {} ta.remove(); return ok; } }
document.addEventListener('click', async e => {
  const c = e.target.closest('.x-copy'); if (c) {
    const pre = c.closest('.x-code').querySelector('pre'); await copyText(pre.innerText);
    c.classList.add('done'); const l = c.textContent; c.textContent = 'Copied'; snd('coin'); setTimeout(() => { c.classList.remove('done'); c.textContent = l; }, 1200); return;
  }
  const h = e.target.closest('[data-hex]'); if (h) { await copyText(h.dataset.hex); const b = h.querySelector('b'); const o = b.textContent; b.textContent = 'Copied ' + h.dataset.hex; snd('coin'); setTimeout(() => b.textContent = o, 1100); }
});

/* ---------- small live parts: switches, options, pickers, chips, swatches ---------- */
document.addEventListener('click', e => {
  const t = e.target; if (!t.closest('[data-live]')) return;
  const tg = t.closest('.tg'); if (tg) { tg.classList.toggle('on'); tg.setAttribute('aria-pressed', tg.classList.contains('on')); snd('tick'); return; }
  const o = t.closest('.opt'); if (o && o.parentElement.classList.contains('opts')) { $$('.opt', o.parentElement).forEach(x => x.classList.toggle('on', x === o)); snd('tick'); return; }
  const f = t.closest('.fsel button'); if (f) { $$('button', f.parentElement).forEach(x => x.classList.toggle('on', x === f)); snd('tick'); return; }
  const sw = t.closest('.sw'); if (sw) { $$('.sw', sw.parentElement).forEach(x => x.classList.toggle('on', x === sw)); snd('tick'); return; }
  const ch = t.closest('.chip'); if (ch) { snd('tick'); toast(`In the app this starts a chat: “${esc(ch.textContent)}”`); return; }
  const b = t.closest('[data-say]'); if (b) { snd(b.dataset.snd || 'tick'); toast(esc(b.dataset.say)); return; }
  const s = t.closest('.btn[data-snd]'); if (s && !s.closest('[data-sounds]')) snd(s.dataset.snd);
});

/* ---------- hold to confirm ---------- */
function holdBtn(b, ms, done) {
  let tm = null;
  const start = e => { if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return; if (e.repeat) return; e.preventDefault(); if (b.classList.contains('held')) return; b.classList.add('holding'); b.style.setProperty('--hold', ms + 'ms'); snd('tick');
    tm = setTimeout(() => { tm = null; b.classList.remove('holding'); b.classList.add('held'); burst(b, '#FF7A6B', 18); snd('clear'); done(b); }, ms); };
  const stop = () => { if (tm) { clearTimeout(tm); tm = null; } if (b.classList.contains('holding')) { b.classList.remove('holding'); shake(b); snd('no'); toast('Keep holding to confirm'); } };
  b.addEventListener('pointerdown', start); b.addEventListener('keydown', start);
  ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur'].forEach(n => b.addEventListener(n, stop));
  b.addEventListener('contextmenu', e => e.preventDefault());
}
$$('[data-hold]').forEach(b => holdBtn(b, 1200, b => { const l = $('.lbl', b), o = l.textContent; toast('Everything is back to the start'); l.textContent = 'Done'; setTimeout(() => { b.classList.remove('held'); l.textContent = o; }, 1800); }));

/* ---------- screens: pins and callouts light up together ---------- */
$$('[data-shot]').forEach(fig => {
  const id = fig.dataset.shot, co = $(`[data-co="${id}"]`); if (!co) return;
  const on = n => { $$('.x-pin', fig).forEach(p => p.classList.toggle('on', p.dataset.n === n)); $$('li', co).forEach(l => l.classList.toggle('on', l.dataset.n === n)); };
  fig.addEventListener('pointerover', e => { const p = e.target.closest('.x-pin'); on(p ? p.dataset.n : null); });
  co.addEventListener('pointerover', e => { const l = e.target.closest('li'); on(l ? l.dataset.n : null); });
  [fig, co].forEach(x => x.addEventListener('pointerleave', () => on(null)));
});

/* ---------- sounds page ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-sounds] [data-snd]'); if (!b) return;
  snd(b.dataset.snd); const c = b.closest('.x-sndc'); if (c) { c.classList.add('play'); const d = (A.SEQ[b.dataset.snd] || []).reduce((a, x) => a + x[1], 0); setTimeout(() => c.classList.remove('play'), d * 1000 + 120); }
});
const vr = $('#xVol'); if (vr) vr.oninput = () => { vol = +vr.value; }; if (vr) vr.onchange = () => snd('coin');

/* ---------- effects page: every Play button ---------- */
const FX = {
  press: s => { const b = $('.btn', s); b.classList.add('x-press'); setTimeout(() => b.classList.remove('x-press'), 160); snd('tick'); },
  burst: s => { burst($('.btn', s), '#35EFC0', 20); snd('yes'); },
  shake: s => { shake($('.gatepn', s)); snd('no'); },
  fold: s => { const r = $('.rrow', s); r.classList.add('gone'); snd('no'); setTimeout(() => r.classList.remove('gone'), 1000); },
  undo: s => { const t = $('.toast', s); t.classList.remove('on'); const bar = $('.tbar', t); bar.style.animation = 'none'; void t.offsetWidth; bar.style.animation = ''; t.classList.add('on'); snd('no'); },
  hold: s => { const b = $('.btn.hold', s); b.style.setProperty('--hold', '1200ms'); b.classList.remove('held'); b.classList.add('holding'); snd('tick'); setTimeout(() => { b.classList.remove('holding'); b.classList.add('held'); burst(b, '#FF7A6B', 16); snd('clear'); setTimeout(() => b.classList.remove('held'), 1000); }, 1200); },
  flash: s => { const t = $$('.tile', s)[1]; t.classList.remove('flash'); void t.offsetWidth; t.className = 'tile d flash'; const c = document.createElement('span'); c.className = 'coin'; c.textContent = '+$0.25'; t.appendChild(c); snd('coin'); setTimeout(() => { c.remove(); t.className = 'tile r'; }, 1500); },
  walk: s => { const sp = $('.sprite', s), ts = $$('.x-wt i', s); let k = (+sp.dataset.k + 1) % 4; sp.dataset.k = k; ts.forEach((x, i) => x.className = i < k ? 'd' : i === k ? 'r' : ''); sp.style.left = (12.5 + k * 25) + '%'; snd('clear'); },
  blink: () => snd('gate'),
  think: () => snd('tick'),
  msg: s => { const m = $('.msg', s), c = m.cloneNode(true); m.replaceWith(c); snd('tick'); },
  toast: s => { const t = $('.toast', s); t.classList.remove('on'); void t.offsetWidth; t.classList.add('on'); snd('nav'); },
  switch: s => { $('.tg', s).classList.toggle('on'); snd('tick'); },
  trash: s => { s.classList.toggle('x-show'); snd('tick'); },
  meter: s => { const is = $$('.meter i', s); is.forEach(i => i.classList.remove('f')); $('.meter', s).classList.remove('hot', 'over'); is.forEach((i, k) => setTimeout(() => { i.classList.add('f'); if (k === 16) $('.meter', s).classList.add('hot'); if (k % 4 === 0) snd('tick'); }, k * 90)); },
  wipe: s => { const w = $('.x-wipe', s); w.classList.remove('go'); void w.offsetWidth; w.classList.add('go'); snd('start'); setTimeout(() => w.classList.remove('go'), 1400); },
  crt: s => { $('.x-crt', s).classList.toggle('off'); snd('tick'); },
  frame: s => { const im = $('img', s); const m = ['idle', 'work', 'wait', 'happy', 'sad']; const i = (m.indexOf(im.dataset.mood) + 1) % m.length; im.dataset.mood = m[i]; $('.x-fl', s).textContent = m[i]; snd('tick'); },
  hop: s => { const im = $('img', s); im.dataset.mood = im.dataset.mood === 'happy' ? 'idle' : 'happy'; snd(im.dataset.mood === 'happy' ? 'done' : 'tick'); }
};
$$('[data-fx]').forEach(c => { const s = $('.x-stage', c), k = c.dataset.fx; if (k === 'walk') { const sp = $('.sprite', s); sp.dataset.k = 0; sp.style.left = '12.5%'; } });
document.addEventListener('click', e => { const p = e.target.closest('[data-play]'); if (!p) return; const c = p.closest('[data-fx]'); FX[c.dataset.fx]?.($('.x-stage', c)); });

/* ---------- gate demo: approve with A, reject with B ---------- */
const gd = $('#gateDemo');
if (gd) {
  const log = $('#gateLog'), host = $('#gateHost'), tpl = host.innerHTML;
  const add = (txt, cls) => { const li = document.createElement('li'); li.className = cls; li.innerHTML = `<time>${new Date().toTimeString().slice(0, 5)}</time><span>${txt}</span><span class="amt"></span>`; log.prepend(li); };
  const answer = yes => {
    const p = $('.gatepn', host); if (!p) return;
    if (yes) burst(p); else shake(p);
    snd(yes ? 'yes' : 'no');
    add(`You ${yes ? 'approved' : 'rejected'}: dev-1 wants to install the package “decimal-tools”. Recorded as #0042-118.`, yes ? 'g' : 'x');
    setTimeout(() => { host.innerHTML = `<div class="pn"><span class="lab">${yes ? 'Approved' : 'Rejected'} · run 0042</span><p style="font:500 19px/1.4 var(--f);color:var(--ink);margin:10px 0 6px">${yes ? 'dev-1 installs “decimal-tools” and the run carries on.' : 'The run carries on without that change.'}</p><p style="margin:0 0 14px;color:var(--mu);font-size:14.5px">Your answer is in the record under #0042-118.</p><button class="btn sm" id="gateAgain">Ask again</button></div>`; $('#gateAgain').onclick = () => { host.innerHTML = tpl; paintBots(host); snd('gate'); }; }, yes ? 420 : 430);
  };
  gd.addEventListener('click', e => { const a = e.target.closest('[data-ans]'); if (a) answer(a.dataset.ans === 'yes'); });
  document.addEventListener('keydown', e => { if (e.target.matches('input,textarea,select') || e.ctrlKey || e.metaKey || e.altKey) return; const r = gd.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; if (e.key === 'a' || e.key === 'A') answer(true); if (e.key === 'b' || e.key === 'B') answer(false); });
}

/* ---------- delete with undo ---------- */
const dd = $('#delDemo');
if (dd) {
  const R0 = [['0043', 'Tests for src/billing.py', 'writing tests · 1 of 4 stages · Tests only', 'run', 'running', '$0.17', 'r'], ['0041', 'Lint fixes for web-app', 'stopped · 2 of 6 stages · Standard build', 'stop', 'stopped', '$0.88', 'x'], ['0040', 'Changelog for v1.4', 'verified · 3 of 3 stages · Docs', 'done', 'clear', '$1.12', 'd'], ['0039', 'Retry logic for webhooks', 'verified · 6 of 6 stages · Standard build', 'done', 'clear', '$2.04', 'd']];
  let rows = R0.slice(); const list = $('.runs', dd);
  const blocks = r => { const n = r[1].includes('webhooks') || r[1].includes('Lint') ? 6 : r[1].includes('Tests') ? 4 : 3; const p = +r[2].match(/(\d) of/)[1]; return `<div class="blocks">${Array.from({ length: n }, (_, k) => `<i class="${k < p ? 'd' : k === p ? (r[6] === 'd' ? '' : r[6]) : ''}"></i>`).join('')}</div>`; };
  const draw = () => { list.innerHTML = rows.map(r => `<div class="rrow ${r[3]}" data-id="${r[0]}"><span class="id">#${r[0]}</span><div style="min-width:0"><b>${r[1]}</b><div class="t">${r[2]}</div></div><div class="row" style="gap:14px">${blocks(r)}<span class="cost">${r[5]}</span></div><span class="tag ${r[3]}">${r[4]}</span>${r[3] === 'run' ? '<span class="del-sp"></span>' : `<button class="del" data-del="${r[0]}" title="Delete this run" aria-label="Delete run ${r[0]}">${A.icon('trash')}</button>`}</div>`).join('') || '<div class="pn"><p style="margin:0;color:var(--mu)">Nothing here right now.</p></div>'; };
  list.addEventListener('click', e => {
    const d = e.target.closest('[data-del]'); if (!d) return; const id = d.dataset.del, i = rows.findIndex(r => r[0] === id), r = rows[i], row = d.closest('.rrow');
    if (!calm()) row.classList.add('gone');
    setTimeout(() => { rows.splice(i, 1); draw(); snd('no'); toast(`Run ${id} deleted`, 'Undo', () => { rows.splice(Math.min(i, rows.length), 0, r); draw(); snd('yes'); const back = $(`[data-id="${id}"]`, list); back && burst(back, '#35EFC0', 10); }, 6000); }, calm() ? 0 : 260);
  });
  $('#delRunning')?.addEventListener('click', () => { const row = $('[data-id="0043"]', list); shake(row); snd('err'); toast('Stop the run before you delete it'); });
  $('#delReset').onclick = () => { rows = R0.slice(); draw(); snd('yes'); };
  draw();
}

/* ---------- stop demo: a run that moves on its own until you stop it ---------- */
const sd = $('#stopDemo');
if (sd) {
  const ST = [['Build', 'dev-1', .30], ['Test', 'dev-2', .20], ['Deploy', 'deploy', .08]];
  let s;
  const reset = () => { s = { i: 0, p: 20, spent: .06, status: 'run', log: [['Run started from the Hotfix workflow.', '']] }; };
  const money = v => '$' + v.toFixed(2);
  const draw = () => {
    const tag = { run: ['run', 'running'], stop: ['stop', 'stopped'], done: ['done', 'clear'] }[s.status];
    const sent = s.status === 'stop' ? `Run 0044 stopped: you stopped it. It spent ${money(s.spent)} of $5.00.` : s.status === 'done' ? `Run 0044 is <span class="u">verified</span>. It spent <span class="u">${money(s.spent)}</span> of $5.00, cleared all 3 stages, and nothing needs you.` : `Run 0044 is <span class="u">${['building', 'testing', 'deploying'][s.i]}</span>. It has spent <span class="u">${money(s.spent)}</span> of $5.00 and cleared <span class="u">${s.i} of 3 stages</span>. Nothing needs you right now.`;
    const f = Math.round(Math.min(1, s.spent / 5) * 20);
    $('#stopBody', sd).innerHTML = `<div class="row"><span class="lab">Run 0044 · Hotfix</span><span class="sp"></span><span class="tag ${tag[0]}">${tag[1]}</span></div>
      <p style="font:500 19px/1.45 var(--f);color:var(--ink);margin:12px 0 14px">${sent}</p>
      <div class="row" style="gap:16px;margin-bottom:14px"><div class="blocks">${ST.map((x, k) => `<i class="${k < s.i || s.status === 'done' ? 'd' : k === s.i ? (s.status === 'stop' ? 'x' : 'r') : ''}"></i>`).join('')}</div><div style="flex:1;min-width:140px"><div class="meter">${Array.from({ length: 20 }, (_, k) => `<i class="${k < Math.max(1, f) ? 'f' : ''}"></i>`).join('')}</div></div></div>
      <ul class="log">${s.log.slice(0, 4).map(([t, c]) => `<li class="${c}"><time>${new Date().toTimeString().slice(0, 5)}</time><span>${t}</span><span class="amt"></span></li>`).join('')}</ul>
      <div class="row" style="margin-top:14px">${s.status === 'run' ? '<button class="btn sm bad" data-x="stop">Stop the run</button>' : ''}${s.status === 'stop' ? '<button class="btn sm hi" data-x="retry">Retry on the strong model</button>' : ''}${s.status !== 'run' ? '<button class="btn sm" data-x="again">Start it again</button>' : ''}</div>`;
  };
  reset(); draw();
  setInterval(() => { if (s.status !== 'run') return; s.p += 20; s.spent += ST[s.i][2] / 5; if (s.p >= 100) { s.log.unshift([`${ST[s.i][1]} finished ${ST[s.i][0]}.`, '']); if (s.i < 2) { s.i++; s.p = 0; } else { s.status = 'done'; s.log.unshift(['Run finished. ' + money(s.spent) + ' of $5.00 spent.', 'g']); } } draw(); }, 1300);
  sd.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (!b) return; const x = b.dataset.x;
    if (x === 'stop') { shake($('#stopBody', sd)); s.status = 'stop'; s.log.unshift(['You stopped the run. Nothing else will happen.', 'x']); snd('no'); }
    if (x === 'retry') { s.status = 'run'; s.p = 0; s.log.unshift([`Retrying ${ST[s.i][0]} on the strong model.`, 'g']); snd('start'); }
    if (x === 'again') { reset(); snd('start'); }
    draw(); });
}

/* ---------- refusals ---------- */
document.addEventListener('click', e => { const r = e.target.closest('[data-refuse]'); if (!r) return; shake(r.closest('[data-shake]') || r); snd('err'); toast(esc(r.dataset.refuse)); });

/* ---------- request box ---------- */
$$('[data-req]').forEach(c => {
  const ta = $('textarea', c), go = $('[data-start]', c);
  const fit = () => { ta.style.height = 'auto'; ta.style.height = Math.min(220, ta.scrollHeight) + 'px'; go.disabled = !ta.value.trim(); };
  const send = () => { if (!ta.value.trim()) return; snd('start'); toast(`In the app this opens a chat with a plan for “${esc(ta.value.trim().slice(0, 60))}”`); ta.value = ''; fit(); };
  ta.addEventListener('input', fit); ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }); go.onclick = send; fit();
});

/* ---------- command palette ---------- */
$$('[data-pal]').forEach(p => {
  const inp = $('input', p), ul = $('ul', p);
  const ALL = [['Approve the gate on run 0042', 'A'], ['Reject the gate on run 0042', 'B'], ['New request', 'N'], ['Go to Home', 'page'], ['Go to Runs', 'page'], ['Go to Agents', 'page'], ['Go to Workflows', 'page'], ['Go to Scoreboard', 'page'], ['Go to Settings', 'page'], ['Run 0043 · Tests for src/billing.py', 'running'], ['Run 0041 · Lint fixes for web-app', 'stopped'], ['Run the Hotfix workflow', 'workflow'], ['Turn sound off', 'M'], ['Take the tour', 'guide'], ['Choose a template', 'P'], ['Template: Workspace · No game', 'template']];
  let ix = 0, items = [];
  const draw = () => { const q = inp.value.toLowerCase().trim(); items = ALL.filter(([l]) => !q || q.split(/\s+/).every(w => l.toLowerCase().includes(w))).slice(0, 8); if (ix >= items.length) ix = 0;
    ul.innerHTML = items.map(([l, k], i) => `<li class="${i === ix ? 'on' : ''}" data-i="${i}"><span>${esc(l)}</span><span class="lab">${esc(k)}</span></li>`).join('') || '<li><span class="mu">No match. Press Enter to ask AlterX instead.</span></li>'; };
  inp.addEventListener('input', () => { ix = 0; draw(); });
  inp.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { ix = Math.min(items.length - 1, ix + 1); draw(); e.preventDefault(); } else if (e.key === 'ArrowUp') { ix = Math.max(0, ix - 1); draw(); e.preventDefault(); } else if (e.key === 'Enter') { e.preventDefault(); const it = items[ix]; snd('nav'); toast(it ? `In the app this would: ${esc(it[0])}` : `In the app this asks AlterX: “${esc(inp.value)}”`); } });
  ul.addEventListener('click', e => { const li = e.target.closest('[data-i]'); if (li) { ix = +li.dataset.i; draw(); snd('nav'); toast(`In the app this would: ${esc(items[ix][0])}`); } });
  draw();
});

/* ---------- toast demo buttons ---------- */
document.addEventListener('click', e => { const b = e.target.closest('[data-toast]'); if (!b) return; const u = b.dataset.undo; snd(u ? 'no' : 'tick'); toast(esc(b.dataset.toast), u || null, () => { snd('yes'); toast('Back where it was'); }, u ? 6000 : 0); });

/* ---------- runs filter demo ---------- */
$$('[data-filter]').forEach(f => f.addEventListener('click', e => { const o = e.target.closest('.opt'); if (!o) return; const k = o.dataset.t; $$('.rrow', f).forEach(r => r.hidden = !(k === 'all' || r.classList.contains(k))); }));

/* ---------- bots page: mood switcher and the drawing grid ---------- */
const ms = $('#moodSw');
if (ms) {
  const NOTE = { idle: 'Idle: each bot plays its own four-frame loop and blinks on the twelfth frame.', work: 'Working: eyes turn white and look left, centre, right, centre.', wait: 'Needs you: a mint “!” flashes beside the bot every other frame. Shown at gates.', happy: 'Done: eyes become happy arcs, two mint sparkles twinkle and the bot hops.', sad: 'Stopped: eyes go grey and close by one row. The detail loop stops.', blink: 'Blink: a single frame, the top row of each eye closes. Part of the idle loop.' };
  ms.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; const m = b.dataset.m;
    $$('.opt', ms).forEach(x => x.classList.toggle('on', x === b)); $$('#botGridList img[data-bot]').forEach(im => { im.dataset.mood = m; }); paintBots($('#botGridList'));
    $$('#botGridList [data-gif]').forEach(a => { a.href = `/bots/sprites/${a.dataset.gif}-${m}.gif`; a.textContent = `GIF · ${m === 'wait' ? 'needs you' : m}`; });
    $('#moodNote').textContent = NOTE[m]; snd(m === 'happy' ? 'clear' : m === 'sad' ? 'no' : m === 'wait' ? 'gate' : 'tick'); });
}
const gc = $('#botGrid');
if (gc) {
  const names = Object.keys(TEAM); let who = 0; const x = gc.getContext('2d'), u = 24, W = 16 * u;
  const draw = () => { const n = names[who], im = new Image(); im.onload = () => {
    x.fillStyle = '#1F1F1F'; x.fillRect(0, 0, W, W); x.imageSmoothingEnabled = false; x.drawImage(im, 0, 0, W, W);
    x.strokeStyle = 'rgba(255,255,255,.08)'; x.lineWidth = 1; for (let i = 1; i < 16; i++) { x.beginPath(); x.moveTo(i * u + .5, 0); x.lineTo(i * u + .5, W); x.stroke(); x.beginPath(); x.moveTo(0, i * u + .5); x.lineTo(W, i * u + .5); x.stroke(); }
    x.strokeStyle = '#35EFC0'; x.setLineDash([6, 6]); x.lineWidth = 2; x.beginPath(); x.moveTo(W / 2, 0); x.lineTo(W / 2, W); x.stroke(); x.setLineDash([]);
    $('#botGridCap').textContent = `${n}, the ${A.BOTS[n].kind.toLowerCase()}: the left 8 columns are drawn, the right 8 are the mirror. Click the grid for the next bot.`;
    const c = TEAM[n][0], P = [['#121212', 'Outline', 'o'], [c, 'Body', 'b'], [A.mixC(c, '#FFFFFF', .38), 'Highlight', 'h'], [A.mixC(c, '#000000', .32), 'Shade', 's'], ['#0D1714', 'Visor', 'g'], ['#C9C9C6', 'Metal', 'z'], ['#5E5E5A', 'Grey', 'y'], ['#F4F4F2', 'Paper', 'w'], ['#35EFC0', 'Glow', 'm']];
    $('#botPal').innerHTML = P.map(([h, l, k]) => `<div><i style="background:${h}"></i><span><b>${l} · ${k}</b>${h.startsWith('rgb') ? h.replace(/rgb\((\d+),(\d+),(\d+)\)/, (_, r, g, b) => '#' + [r, g, b].map(v => (+v).toString(16).padStart(2, '0')).join('').toUpperCase()) : h}</span></div>`).join('');
    $('#botRows').textContent = A.BOTS[n].px.map((r, i) => String(i + 1).padStart(2, '0') + '  ' + r + '|' + [...r].reverse().join('')).join('\n');
  }; im.src = A.botURL(n, TEAM[n][0], 'idle', 0); };
  gc.addEventListener('click', () => { who = (who + 1) % names.length; draw(); snd('tick'); }); draw();
}

/* ---------- templates page: switch the live preview ---------- */
const tp = $('#tplLive');
if (tp) tp.addEventListener('click', e => { const b = e.target.closest('[data-tpl]'); if (!b) return; const k = b.dataset.tpl; $$('[data-tpl]', tp).forEach(x => x.classList.toggle('on', x === b)); const box = $('#tplBox'); box.className = 'kit t-' + k + ' x-tplbox'; $$('[data-w]', box).forEach(el => el.textContent = el.dataset[k === 'arcade' ? 'g' : 'p']); $$('.x-ini', box).forEach(el => el.hidden = k !== 'work'); $$('.x-sprt', box).forEach(el => el.hidden = k === 'work'); snd('tick'); });
/* ---------- the pixel mark and badge icons, drawn the way the app draws them ---------- */
function bmURL(n, color) { const c = document.createElement('canvas'); c.width = c.height = 9; const x = c.getContext('2d'); x.fillStyle = color; (A.BM[n] || []).forEach((row, y) => [...row].forEach((ch, i) => { if (ch === '#') x.fillRect(i + 1, y + 1, 1, 1); })); return c.toDataURL(); }
$$('img[data-icon]').forEach(im => { im.src = bmURL(im.dataset.icon, im.closest('.lock') ? '#5A5A5A' : '#35EFC0'); });
function pixelMark(size, bg) {
  return new Promise(res => { const im = new Image(); im.onload = () => {
    const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d');
    const s = Math.min(size / im.width, size / im.height) * .86, w = im.width * s, h = im.height * s; x.drawImage(im, (size - w) / 2, (size - h) / 2, w, h);
    try { const d = x.getImageData(0, 0, size, size); for (let i = 0; i < d.data.length; i += 4) { const a = d.data[i + 3], lum = d.data[i] + d.data[i + 1] + d.data[i + 2]; if (a > 110 && lum > 120) { d.data[i] = 0x35; d.data[i + 1] = 0xEF; d.data[i + 2] = 0xC0; d.data[i + 3] = 255; } else d.data[i + 3] = 0; } x.putImageData(d, 0, 0); } catch (e) {}
    if (bg) { const c2 = document.createElement('canvas'); c2.width = c2.height = size + 4; const y = c2.getContext('2d'); y.fillStyle = bg; y.fillRect(0, 0, size + 4, size + 4); y.drawImage(c, 2, 2); return res(c2); }
    res(c); }; im.onerror = () => res(null); im.src = '/assets/img/app-mark.png'; });
}
if ($('canvas[data-mark]')) pixelMark(16).then(mk => mk && $$('canvas[data-mark]').forEach(c => c.getContext('2d').drawImage(mk, 0, 0)));
if ($('img[data-axmark]')) pixelMark(20, '#141414').then(mk => mk && $$('img[data-axmark]').forEach(im => { im.src = mk.toDataURL(); }));
})();
