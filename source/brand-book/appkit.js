/* ===== Chapter 10 · App kit: live demos of the app's buttons, effects and bots ===== */
(function () {
  const root = document.getElementById('p-appkit'); if (!root) return;
  const $ = (s, el = root) => el.querySelector(s), $$ = (s, el = root) => [...el.querySelectorAll(s)];
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function avatarRandom() { return ''; }
  const BOTS = {
  'dev-1': { kind: 'Antenna bot', px: [
    '......oo', '......oh', '......oo', '.......o', '...ooooo', '..ohhhhh', '..obgggg', '..obgEEg',
    '..obgEEg', '..obgggg', '..osbbbb', '...ooooo', '....obbs', '...ozobb', '...oo.ob', '......oo'] },
  'dev-2': { kind: 'Headphone bot', px: [
    '........', '........', '....oooo', '...ozzzz', '..ozoooo', '.oozohhh', '.oyyobgg', '.oyyobEg',
    '.oyyobEg', '.oyyobgg', '.oo.osbb', '....oooo', '.....obb', '....obhb', '....obbb', '....oooo'] },
  'verifier': { kind: 'Monocle drone', px: [
    '........', '........', '.....ooo', '....ohhh', '...ohbbb', '..ohbzzz', '..obzggg', '..obzgEE',
    '..obzgEE', '..obzggg', '..osbzzz', '...osbbb', '....oooo', '......oo', '.....omm', '......mm'] },
  'docs': { kind: 'Bookworm', px: [
    '........', '........', '........', '...ooooo', '..ohhhhh', '..obbbbb', '..obzzzz', '..obzEzb',
    '..obzzzb', '..obbbbb', '..osssss', '..oooooo', '...owwww', '...owyyy', '...owwww', '...ooooo'] },
  'deploy': { kind: 'Rocket', px: [
    '.......o', '......oh', '.....ohb', '.....obb', '....ohbb', '....obzz', '....obzE', '....obzE',
    '....obzz', '....obbb', '....osbb', '...obsbb', '..oobsbb', '.ossosss', '.ooo.omm', '.......m'] },
  'security': { kind: 'Knight', px: [
    '......oo', '......oh', '...ooooo', '..ohhhhh', '.ohbbbbb', '.obbbbbb', '.obooooo', '.obgEggg',
    '.obooooo', '.obbsbbb', '.osbbsbb', '..ossbbb', '...ossss', '....osss', '.....oss', '......oo'] },
  'tester': { kind: 'Bug catcher', px: [
    '...o....', '....o...', '.....ooo', '....ohhh', '...ohbbb', '...obEEb', '...obEEb', 'oo.obbbb',
    '..oobsss', 'oo.obbbb', '..oobsss', 'oo.obbbb', '...osbbb', '....osss', '.....ooo', '........'] },
  'designer': { kind: 'Artist', px: [
    '........', '.......o', '....oooo', '..oyyyyy', '.oyyyyyy', '..oooooo', '..ohhhhh', '.ohbbbbb',
    '.obbEbbb', '.obbEbbb', '.obhbbbb', '.osbbbbb', '..osssss', '...ooooo', '....omm.', '........'] },
  'data': { kind: 'Database', px: [
    '........', '....oooo', '..oohhhh', '.ohhhhhh', '.osshhhh', '.obsssss', '.obbbbbb', '.obbgggg',
    '.obbgEgg', '.obbgggg', '.obsssss', '.obbbbbb', '.obbbbbb', '.ossssss', '..oossss', '....oooo'] },
  'ops': { kind: 'Gearhead', px: [
    '........', '......oo', '...oo.oh', '...ohoob', '....obbb', '..oobbbb', '.ohbbggg', '.obbgEEg',
    '.obbgEEg', '.ohbbggg', '..oobbbb', '....obbb', '...osoob', '...oo.os', '......oo', '........'] }
};
const mixC = (hex, to, t) => { const a = parseInt(hex.slice(1), 16), b = parseInt(to.slice(1), 16); const ch = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t); return `rgb(${ch(16)},${ch(8)},${ch(0)})`; };
const botCache = {};
/* moods: idle, blink, work, wait (!), happy (^ ^), sad (grey eyes, droop) */
/* each bot's own idle loop: 4 detail frames, drawn on the mirrored 16x16 grid */
const BOTANIM = {
  'dev-1': (g, f) => { if (f % 2) { g[1][7] = g[1][8] = 'm'; } },                                        // antenna light pulses
  'dev-2': (g, f) => { const n = [[[14, 2], [14, 3], [13, 4], [14, 4]], [[14, 1], [14, 2], [13, 3], [14, 3]], [[14, 0], [14, 1], [13, 2], [14, 2]], []][f]; n.forEach(([x, y]) => g[y][x] = 'm'); }, // a note floats up
  'verifier': (g, f) => { if (f % 2) { g[15][6] = g[15][9] = '.'; g[15][7] = g[15][8] = 'w'; } if (f === 2) g[15][6] = g[15][7] = g[15][8] = g[15][9] = '.'; }, // hover flame flickers
  'docs': (g, f) => { const n = [2, 4, 6, 6][f]; for (let x = 5; x <= 10; x++) g[13][x] = x < 5 + n ? 'y' : 'w'; if (f === 3) { g[14][5] = g[14][6] = 'y'; } },   // types a line
  'deploy': (g, f) => { if (f === 1) g[15][7] = g[15][8] = 'w'; if (f === 2) g[15][7] = g[15][8] = '.'; if (f === 3) { g[15][8] = '.'; g[14][6] = g[14][9] = 'w'; } }, // flame burns
  'security': (g, f) => { const x = [4, 7, 10, -1][f]; if (x > 0) { g[3][x] = 'w'; g[4][x - 1] = 'h'; } },  // shine runs across the helmet
  'tester': (g, f) => { const short = f % 2 ? [7, 11] : [9]; short.forEach(y => { g[y][0] = '.'; g[y][15] = '.'; }); if (f === 2) { g[0][3] = '.'; g[0][2] = 'o'; g[0][12] = '.'; g[0][13] = 'o'; } }, // legs wiggle
  'designer': (g, f) => { if (f === 1) { g[14][5] = g[14][6] = '.'; g[13][5] = g[13][6] = 'm'; } if (f === 3) { g[14][9] = g[14][10] = '.'; g[13][9] = g[13][10] = 'm'; } }, // taps its feet
  'data': (g, f) => { const x = [4, 6, 9, 11][f]; g[9][x] = 'm'; if (f % 2 === 0) g[11][2] = 'm'; },        // scan light + LED
  'ops': (g, f) => { const p = [[4, 6], [11, 6], [11, 9], [4, 9]][f]; g[p[1]][p[0]] = 'm'; }                // lights chase round the gear
};
const FRAMES = { idle: 12, work: 4, wait: 4, happy: 4, sad: 12, blink: 1 };
function botURL(name, color, mood = 'idle', frame = 0) {
  const n = FRAMES[mood] || 1; frame = ((frame % n) + n) % n;
  const k = name + color + mood + frame; if (botCache[k]) return botCache[k];
  const B = BOTS[name]; if (!B) return avatarRandom(name, color);
  const g = B.px.map(h => [...(h + [...h].reverse().join(''))]);
  const glow = g.some(r => r.includes('g'));
  if (BOTANIM[name] && mood !== 'sad' && mood !== 'blink') BOTANIM[name](g, frame % 4, mood);
  const blink = mood === 'blink' || ((mood === 'idle' || mood === 'sad') && frame === n - 1);
  const P = { o: '#121212', b: color, h: mixC(color, '#FFFFFF', .38), s: mixC(color, '#000000', .32), g: '#0D1714', z: '#C9C9C6', y: '#5E5E5A', w: '#F4F4F2', m: '#35EFC0' };
  const eyeBg = glow ? P.g : P.b, bgCh = glow ? 'g' : 'b';
  let eyes = []; g.forEach((r, y) => r.forEach((ch, x) => { if (ch === 'E') eyes.push([x, y]); }));
  if (mood === 'work') { const d = [0, 1, 0, -1][frame % 4]; if (d && eyes.every(([x, y]) => g[y][x + d] === 'E' || g[y][x + d] === bgCh)) { eyes.forEach(([x, y]) => g[y][x] = bgCh); eyes = eyes.map(([x, y]) => [x + d, y]); } }
  const ys = eyes.map(e => e[1]), top = Math.min(...ys), bot = Math.max(...ys);
  const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d');
  g.forEach((r, y) => r.forEach((ch, i) => { if (ch === '.' || ch === 'E') return; x.fillStyle = P[ch]; x.fillRect(i, y, 1, 1); }));
  const eyeC = mood === 'sad' ? P.y : mood === 'work' ? P.w : glow ? P.m : P.o;
  const isEye = (i, y) => eyes.some(e => e[0] === i && e[1] === y);
  eyes.forEach(([i, y]) => {
    let on = true;
    if (blink && bot > top) on = y === bot;
    if (mood === 'happy' && bot > top) on = y === top;
    if (mood === 'sad' && bot > top) on = y === bot;
    x.fillStyle = on ? (blink && bot === top ? (glow ? P.y : P.s) : eyeC) : eyeBg; x.fillRect(i, y, 1, 1);
    if (!glow && on && !blink && mood !== 'sad' && y === top && bot > top && !isEye(i - 1, y)) { x.fillStyle = P.w; x.fillRect(i, y, 1, 1); } // eye shine
  });
  x.fillStyle = P.m;
  if (mood === 'wait' && frame % 2 === 0) [[15, 0], [15, 1], [15, 2], [15, 4]].forEach(([i, y]) => x.fillRect(i, y, 1, 1));
  if (mood === 'happy') (frame % 2 ? [[0, 3], [1, 2], [14, 2], [15, 3]] : [[0, 1], [1, 0], [14, 0], [15, 1]]).forEach(([i, y]) => x.fillRect(i, y, 1, 1));
  return (botCache[k] = c.toDataURL());
}

  const TEAM = [
    ['dev-1', '#7CC7FF', 'Builder. Writes the code.', 'Antenna light pulses mint.'],
    ['dev-2', '#B9A7FF', 'Second builder, works in parallel.', 'A music note floats up from its headphones.'],
    ['verifier', '#35EFC0', 'Checks every stage against the spec.', 'Its hover flame flickers under it.'],
    ['docs', '#FFD6A5', 'Writes changelogs, readmes and notes.', 'Types a line, letter by letter.'],
    ['deploy', '#FF9BD2', 'Ships to production, only with your yes.', 'Rocket flame burns and flares.'],
    ['security', '#FFB547', 'Scans for secrets and risky changes.', 'A shine runs across the helmet.'],
    ['tester', '#C6F432', 'Writes and runs the tests.', 'Its six legs wiggle.'],
    ['designer', '#FF8A6B', 'Checks screens, spacing and words.', 'Taps its feet, one then the other.'],
    ['data', '#E8E8E4', 'Looks after databases and migrations.', 'A scan light sweeps its front.'],
    ['ops', '#C9A27E', 'Watches servers, costs and alerts.', 'Lights chase round its gear.']
  ];
  const img = (n, c, mood = 'idle', cls = '') => `<img class="${cls}" src="${botURL(n, c, mood, 0)}" data-bot="${n}" data-c="${c}" data-mood="${mood}" data-ph="${Math.floor(Math.random() * 12)}" alt="${n}" width="16" height="16">`;

  /* hero parade */
  $('#akParade').innerHTML = TEAM.map(([n, c]) => `<figure>${img(n, c)}<figcaption>${n}</figcaption></figure>`).join('');

  /* one clock for every bot on the page: 230ms a frame, each bot at its own phase */
  let tick = 0;
  setInterval(() => {
    if (still() || document.hidden || !root.offsetParent) return; tick++;
    $$('img[data-bot]').forEach(im => { const r = im.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; im.src = botURL(im.dataset.bot, im.dataset.c, im.dataset.mood, tick + (+im.dataset.ph || 0)); });
  }, 230);

  /* ---------- sound (the app's own notes) ---------- */
  let AC = null; const S = { vol: .9 };
  function tone(f, t, d, type = 'square', v = 1) { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07 * S.vol * v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + 0.02); }
const SEQ = { start: [[523, .07], [659, .07], [784, .07], [1047, .16]], clear: [[784, .06], [1175, .1]], coin: [[988, .05], [1319, .12]], gate: [[880, .09], [660, .09], [880, .09], [660, .14]], yes: [[523, .05], [659, .05], [784, .05], [1047, .05], [1319, .14]], no: [[392, .09], [330, .09], [262, .18]], done: [[523, .08], [659, .08], [784, .08], [1047, .14], [784, .08], [1047, .24]], err: [[196, .12], [147, .2]], tick: [[1400, .02]], nav: [[660, .03]] };
  function snd(n) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); let t = AC.currentTime + .01; for (const [f, d] of SEQ[n] || []) { tone(f, t, d, n === 'err' ? 'sawtooth' : 'square', n === 'tick' ? .4 : 1); t += d; } } catch (e) {} }
  let heard = false; root.addEventListener('pointerdown', () => heard = true, { once: true });
  const play = n => heard && snd(n);

  /* ---------- effects ---------- */
  function burst(el, color = '#35EFC0', n = 16) {
    if (still()) return; const host = el.closest('.ak-stage') || el.parentElement; const hr = host.getBoundingClientRect(), r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2 - hr.left, cy = r.top + r.height / 2 - hr.top; const cols = [color, '#F4F4F2', color];
    for (let i = 0; i < n; i++) { const b = document.createElement('i'); b.className = 'akbit'; const a = (i / n) * Math.PI * 2 + Math.random() * .4, d = 34 + Math.random() * 46;
      b.style.cssText = `left:${cx}px;top:${cy}px;background:${cols[i % 3]};--dx:${Math.round(Math.cos(a) * d / 4) * 4}px;--dy:${Math.round(Math.sin(a) * d / 4) * 4}px`; host.appendChild(b); setTimeout(() => b.remove(), 720); }
  }
  function shake(el) { if (still()) return; el.classList.remove('akshake'); void el.offsetWidth; el.classList.add('akshake'); setTimeout(() => el.classList.remove('akshake'), 420); }

  /* ---------- buttons: hold to confirm, switches, options ---------- */
  function holdBtn(b, ms, done, note) {
    let t = 0, timer = null;
    const start = e => { if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return; if (e.type === 'keydown') { if (e.repeat) return; e.preventDefault(); } if (b.classList.contains('held')) return; t = Date.now(); b.classList.add('holding'); timer = setTimeout(() => { b.classList.remove('holding'); b.classList.add('held'); burst(b, '#FF7A6B', 18); play('clear'); done(); }, ms); };
    const stop = () => { if (!b.classList.contains('holding')) return; clearTimeout(timer); b.classList.remove('holding'); if (Date.now() - t < ms) { shake(b); play('no'); note && note('Keep holding to confirm'); } };
    b.addEventListener('pointerdown', start); b.addEventListener('keydown', start);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, stop)); b.addEventListener('keyup', e => (e.key === 'Enter' || e.key === ' ') && stop());
    b.addEventListener('contextmenu', e => e.preventDefault());
  }
  $$('[data-hold]').forEach(b => holdBtn(b, 1200, () => { $('.lbl', b).textContent = 'Reset. Again?'; setTimeout(() => { b.classList.remove('held'); $('.lbl', b).textContent = 'Hold to reset'; }, 1800); }));
  root.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('[data-tgl]')) { t.closest('[data-tgl]').classList.toggle('on'); play('tick'); }
    if (t.closest('.xopt')) { const o = t.closest('.xopt'); $$('.xopt', o.parentElement).forEach(x => x.classList.toggle('on', x === o)); play('tick'); }
    if (t.closest('.ak-bgrid .xb:not([data-hold]), .ak-parts .xb, .xchip')) play('tick');
  });

  /* ---------- delete with undo ---------- */
  const trash = '<svg viewBox="0 0 7 7" aria-hidden="true">' + ['..###..', '#######', '.#####.', '.#.#.#.', '.#.#.#.', '.#.#.#.', '.#####.'].map((r, y) => [...r].map((c, x) => c === '#' ? `<rect x="${x}" y="${y}" width="1" height="1" fill="currentColor"/>` : '').join('')).join('') + '</svg>';
  const RUNS0 = [['0043', 'Tests for src/billing.py', 'writing tests · 1 of 4 stages', 'run', 'Running'], ['0041', 'Lint fixes for web-app', 'stopped · 2 of 6 stages', 'stop', 'Stopped'], ['0040', 'Changelog for v1.4', 'verified · 3 of 3 stages', 'done', 'Clear'], ['0039', 'Retry logic for webhooks', 'verified · 6 of 6 stages', 'done', 'Clear']];
  let runs = RUNS0.slice(); const list = $('#akDelList'), tst = $('#akToast'); let tt = null, undoFn = null;
  function toast(msg, act, fn) { $('span', tst).textContent = msg; const btn = $('button', tst); btn.hidden = !act; undoFn = fn; tst.classList.remove('on'); void tst.offsetWidth; tst.classList.add('on'); $('i', tst).style.display = act ? '' : 'none'; clearTimeout(tt); tt = setTimeout(() => tst.classList.remove('on'), act ? 6000 : 2200); }
  $('button', tst).onclick = () => { tst.classList.remove('on'); undoFn && undoFn(); };
  function draw() {
    list.innerHTML = runs.map(r => `<div class="ak-dr" data-id="${r[0]}"><span class="id">#${r[0]}</span><div><b>${r[1]}</b><small>${r[2]}</small></div><span class="tag ${r[3]}">${r[4]}</span><span></span><button class="xdel" data-del="${r[0]}" title="Delete run" aria-label="Delete run ${r[0]}">${trash}</button></div>`).join('') || '<p class="ak-note" style="margin:0">No runs left. Press Undo, or put them all back.</p>';
  }
  list.addEventListener('click', e => {
    const d = e.target.closest('[data-del]'); if (!d) return; const id = d.dataset.del, i = runs.findIndex(r => r[0] === id), r = runs[i], row = d.closest('.ak-dr');
    if (r[3] === 'run') { shake(row); play('err'); toast('Stop the run before you delete it'); return; }
    row.classList.add('gone'); play('no');
    setTimeout(() => { runs.splice(i, 1); draw(); toast(`Run ${id} deleted`, 'Undo', () => { runs.splice(i, 0, r); draw(); const back = list.querySelector(`[data-id="${id}"]`); back && burst(back.querySelector('.xdel') || back, '#35EFC0', 10); play('yes'); }); }, still() ? 0 : 260);
  });
  $('#akDelReset').onclick = () => { runs = RUNS0.slice(); draw(); tst.classList.remove('on'); };
  draw();

  /* ---------- effects gallery ---------- */
  const FX = [
    { n: 'Press', t: '80ms', d: 'Every button drops 4px and loses its shadow while held down, like a key. <em>All buttons.</em>', h: '<button class="xb mint">Press me</button>', p: s => { const b = $('.xb', s); b.classList.add('st-press'); setTimeout(() => b.classList.remove('st-press'), 160); play('tick'); } },
    { n: 'Pixel burst', t: '700ms · 7 steps', d: 'Square bits fly out from what you pressed and fade. Mint for approve and finish, the agent’s colour when you add one, red when a reset completes. <em>Approve, run done, add to team, reset.</em>', h: '<button class="xb mint">Approve <span class="xk">A</span></button>', p: s => { burst($('.xb', s), '#35EFC0', 20); play('yes'); } },
    { n: 'Shake', t: '400ms · 6 steps', d: 'A hard left-right shake that says “no”. Never used for errors you caused by accident without also saying why in words. <em>Reject, stop, refusing to delete.</em>', h: '<div class="ak-gate" style="width:100%;max-width:280px"><span class="ak-px ak-lab">Gate</span><p style="font-size:13.5px;margin:6px 0 0">Install “decimal-tools”?</p></div>', p: s => { shake($('.ak-gate', s)); play('no'); } },
    { n: 'Fold away', t: '260ms · 4 steps', d: 'A deleted row slides 24px right, squashes and fades, then the list closes up. <em>Delete run, chat, workflow.</em>', h: '<div class="ak-dr" style="width:100%;max-width:300px;grid-template-columns:1fr auto"><div><b>Changelog for v1.4</b><small>verified</small></div><span class="tag done">Clear</span></div>', p: s => { const r = $('.ak-dr', s); r.classList.add('gone'); play('no'); setTimeout(() => r.classList.remove('gone'), 900); } },
    { n: 'Undo bar', t: '6000ms · smooth', d: 'The toast after a delete has a mint bar that empties over six seconds. When it is gone, the delete is final. <em>Every delete.</em>', h: '<div class="ak-mini-toast"><span>Run 0040 deleted</span> <b class="ak-px" style="font-size:10px;margin-left:8px;border-bottom:2px solid">Undo</b><i class="tbarx" style="position:absolute;left:0;bottom:0;height:3px;width:100%;background:#35EFC0;transform-origin:left"></i></div>', p: s => { const m = $('.ak-mini-toast', s), b = $('.tbarx', s); m.classList.add('on'); b.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: 6000, fill: 'forwards' }); } },
    { n: 'Hold fill', t: '1200ms · 12 steps', d: 'Red fills the button while you hold. Twelve steps, so you can count it filling. Let go early and it drains in 3 steps and shakes. <em>Reset everything.</em>', h: '<button class="xb red hold" data-hold2><span class="fill"></span><span class="lbl">Hold to reset</span></button>', p: s => { const b = $('.xb', s); b.classList.add('holding'); setTimeout(() => { b.classList.remove('holding'); b.classList.add('held'); burst(b, '#FF7A6B', 16); setTimeout(() => b.classList.remove('held'), 900); }, 1200); } },
    { n: 'Tile flash', t: '600ms · 3 steps', d: 'When a stage clears, its tile flashes mint and a “+” coin floats up. <em>Run map, every stage.</em>', h: '<div style="display:flex;gap:8px"><div class="ak-tile d"><span>Stage 02</span>Design</div><div class="ak-tile"><span>Stage 03</span>Build</div></div>', p: s => { const t = $$('.ak-tile', s)[1]; t.classList.remove('flash'); void t.offsetWidth; t.classList.add('flash', 'd'); const c = document.createElement('b'); c.className = 'ak-coin'; c.textContent = '+12'; t.appendChild(c); setTimeout(() => { c.remove(); t.classList.remove('d', 'flash'); }, 1600); play('coin'); } },
    { n: 'Walk', t: '450ms · 6 steps', d: 'The run’s bot walks to the next stage in six hops and bobs while it works. Its mood changes with the run. <em>Run map.</em>', h: '<div class="ak-walk"><div class="tiles"><i class="d"></i><i></i><i></i><i></i></div>' + img('dev-1', '#7CC7FF', 'work') + '</div>', p: s => { const w = $('img', s), ts = $$('.tiles i', s); let k = +(w.dataset.k || 0); k = (k + 1) % 4; w.dataset.k = k; ts.forEach((t, i) => t.classList.toggle('d', i <= k)); w.style.left = (11 + k * 26) + '%'; play('clear'); }, init: s => { $('img', s).style.left = '11%'; } },
    { n: 'Blink', t: '1000ms · 2 steps', d: 'Anything waiting for you blinks on and off, never fades. Also the cursor and “press start”. <em>Needs-you tags, the Runs badge.</em>', h: '<span class="ak-blinkmark">Needs you</span>', p: s => play('gate') },
    { n: 'Typing', t: '900ms · 2 steps', d: 'Three white squares hop while AlterX is writing a reply. <em>Chat.</em>', h: '<span class="ak-dots"><i></i><i></i><i></i></span>', p: () => play('tick') },
    { n: 'Budget blocks', t: '650ms a beat', d: 'Money is shown as blocks, one per 5% of the limit. They fill one at a time as the run spends. <em>Run map, home.</em>', h: '<span class="ak-meter">' + '<i></i>'.repeat(14) + '</span>', p: s => { const is = $$('.ak-meter i', s); is.forEach(i => i.classList.remove('f')); is.forEach((i, k) => setTimeout(() => { i.classList.add('f'); if (k % 3 === 0) play('tick'); }, k * 90)); } },
    { n: 'Scanlines', t: 'still', d: 'An optional screen texture: thin dark lines every 3px, like an old monitor. Off by default; turn it on in Settings, Look. <em>Whole app.</em>', h: '<span class="ak-crt">Level clear</span>', p: s => { $('.ak-crt', s).classList.toggle('off'); play('tick'); } }
  ];
  $('#akFx').innerHTML = FX.map((f, i) => `<div class="ak-fxc" data-fx="${i}"><div class="ak-stage">${f.h}</div><div class="row"><b>${f.n}</b><button class="xb sm" data-play="${i}">Play</button></div><small>${f.t}</small><p>${f.d}</p></div>`).join('');
  FX.forEach((f, i) => f.init && f.init($(`[data-fx="${i}"] .ak-stage`)));
  $('[data-fx="4"] .ak-mini-toast').classList.add('on'); $$('[data-fx="10"] .ak-meter i').forEach((i, k) => i.classList.toggle('f', k < 6));
  $('#akFx').addEventListener('click', e => { const p = e.target.closest('[data-play]') || e.target.closest('.ak-stage'); if (!p) return; const c = p.closest('.ak-fxc'); FX[c.dataset.fx].p($('.ak-stage', c)); });

  /* ---------- the bots ---------- */
  const MOODS = [['idle', 'Idle', 'its own loop'], ['work', 'Working', 'eyes look around'], ['wait', 'Needs you', 'a mint “!”'], ['happy', 'Done', 'happy eyes, sparkles'], ['sad', 'Stopped', 'grey, drooping'], ['blink', 'Blink', 'one frame']];
  $('#akMoods').innerHTML = MOODS.map(([m, l, s], i) => `<button class="xopt${i ? '' : ' on'}" data-mood="${m}" title="${s}">${l}</button>`).join('') + '<span class="ak-note" id="akMoodNote" style="margin:0 0 0 6px;align-self:center"></span>';
  const note = $('#akMoodNote');
  const MN = { idle: 'Idle: each bot plays its own four-frame loop and blinks every twelfth frame.', work: 'Working: eyes turn white and look left, centre, right, centre.', wait: 'Needs you: a mint “!” flashes beside the bot every other frame. Shown on gates.', happy: 'Done: eyes become arcs and two mint sparkles twinkle. Shown when a run clears.', sad: 'Stopped: eyes go grey and the top row of the eye closes. The detail loop stops.', blink: 'Blink: one frame, the top row of the eye closes. Used inside the idle loop.' };
  function drawBots(m) { $('#akBots').innerHTML = TEAM.map(([n, c, role, loop]) => `<div class="ak-bot" style="--c:${c}"><div class="port">${img(n, c, m)}</div><h4>${n}</h4><div class="k">${BOTS[n].kind}</div><p>${role} <span style="color:#8A8A86">${loop}</span></p><div class="hex"><i></i>${c}</div></div>`).join(''); note.textContent = MN[m]; }
  $('#akMoods').addEventListener('click', e => { const b = e.target.closest('[data-mood]'); if (!b) return; $$('#akMoods .xopt').forEach(x => x.classList.toggle('on', x === b)); drawBots(b.dataset.mood); play(b.dataset.mood === 'happy' ? 'clear' : b.dataset.mood === 'sad' ? 'no' : b.dataset.mood === 'wait' ? 'gate' : 'tick'); });
  drawBots('idle');

  /* grid drawing: dev-1 at 22px a pixel, the mirror line dashed */
  (function grid() {
    const cv = $('#akGrid'), x = cv.getContext('2d'), u = 22, im = new Image(); let who = 0;
    function draw() {
      const [n, c] = TEAM[who]; im.onload = () => {
        x.fillStyle = '#1F1F1F'; x.fillRect(0, 0, 352, 352); x.imageSmoothingEnabled = false; x.drawImage(im, 0, 0, 352, 352);
        x.strokeStyle = 'rgba(255,255,255,.07)'; x.lineWidth = 1; for (let i = 1; i < 16; i++) { x.beginPath(); x.moveTo(i * u + .5, 0); x.lineTo(i * u + .5, 352); x.stroke(); x.beginPath(); x.moveTo(0, i * u + .5); x.lineTo(352, i * u + .5); x.stroke(); }
        x.strokeStyle = '#35EFC0'; x.setLineDash([6, 6]); x.lineWidth = 2; x.beginPath(); x.moveTo(176, 0); x.lineTo(176, 352); x.stroke(); x.setLineDash([]);
        $('#akGridCap').textContent = `${n} (${BOTS[n].kind}) on its grid. Left half drawn, right half mirrored along the dashed line. Click to see the next bot.`;
      }; im.src = botURL(n, c, 'idle', 0);
    }
    cv.style.cursor = 'pointer'; cv.addEventListener('click', () => { who = (who + 1) % TEAM.length; draw(); play('tick'); }); draw();
    const P = [['#121212', 'Outline'], ['#7CC7FF', 'Body'], [mixC('#7CC7FF', '#FFFFFF', .38), 'Highlight'], [mixC('#7CC7FF', '#000000', .32), 'Shade'], ['#0D1714', 'Visor'], ['#C9C9C6', 'Metal'], ['#5E5E5A', 'Grey'], ['#F4F4F2', 'Paper'], ['#35EFC0', 'Glow']];
    $('#akPal').innerHTML = P.map(([h, l]) => `<i style="background:${h}" title="${l} ${h}"></i>`).join('');
  })();

  /* ---------- templates ---------- */
  const TPL = [['arcade', 'Arcade', 'Full game', 'Level 0042 needs you', 'Approve', true, 'Gate'], ['studio', 'Studio', 'A little game', 'Run 0042 needs you', 'Approve', true, 'Approval'], ['clay', 'Clay', 'Soft and friendly', 'Run 0042 needs you', 'Approve', true, 'Approval'], ['work', 'Workspace', 'Plain work tool', 'Run 0042 needs you', 'Approve', false, 'Approval']];
  $('#akTpls').innerHTML = TPL.map(([id, nm, tag, h, b, bot, g]) => `<div class="ak-tpl t-${id}"><div class="tg"><div class="nm">${nm}<small>${tag}</small></div>${bot ? img('dev-1', '#7CC7FF', 'wait', 'ak-av') : '<span class="ak-av ini">D1</span>'}</div><div class="ttl"><span>${h.split(' ')[0]}</span> ${h.split(' ').slice(1).join(' ')}</div><div class="tiles"><i class="d"></i><i class="d"></i><i class="w"></i><i></i></div><div class="ak-row"><button class="xb mint sm">${b}</button><button class="xb sm">Reject</button></div><p class="ak-note" style="margin-top:12px;font-size:12.5px">${g}: “dev-1 wants to install a package.”</p></div>`).join('');

  /* ---------- tokens ---------- */
  const SW = [['#191919', 'Page', 'Main area'], ['#1F1F1F', 'Panel', 'Sidebar, cards'], ['#252525', 'Raised', 'Buttons, inputs'], ['#303030', 'Line', 'Every edge'], ['#4A4A4A', 'Line strong', 'Button edges'], ['#0C0C0C', 'Shadow', 'Hard drop shadow'], ['#8A8A86', 'Muted', 'Labels, chart bars'], ['#C9C9C6', 'Text', 'Body text'], ['#F4F4F2', 'Ink · working', 'Headings, in progress'], ['#35EFC0', 'Mint', 'Done, your turn'], ['#FF7A6B', 'Red', 'Stop, delete'], ['#FFB547', 'Amber', 'Stopped tag only'], ['#141414', 'On mint', 'Text on mint']];
  $('#akSw').innerHTML = SW.map(([h, n, u]) => `<button data-hex="${h}" title="Copy ${h}"><i style="background:${h};box-shadow:inset 0 0 0 1px rgba(255,255,255,.06)"></i><span><b>${n}</b>${h}<br>${u}</span></button>`).join('');
  $('#akSw').addEventListener('click', e => { const b = e.target.closest('[data-hex]'); if (!b) return; navigator.clipboard && navigator.clipboard.writeText(b.dataset.hex).catch(() => {}); const s = $('b', b), o = s.textContent; s.textContent = 'Copied'; play('coin'); setTimeout(() => s.textContent = o, 900); });
  const SN = [['start', 'Start', 'A run begins'], ['clear', 'Clear', 'A stage clears'], ['coin', 'Coin', 'Under budget'], ['gate', 'Gate', 'You are needed'], ['yes', 'Yes', 'Approve, undo'], ['no', 'No', 'Reject, stop, delete'], ['done', 'Done', 'A run finishes'], ['err', 'Error', 'Something refused'], ['tick', 'Tick', 'Small taps'], ['nav', 'Move', 'Changing page']];
  $('#akSnd').innerHTML = SN.map(([k, l, u]) => `<button class="xb sm" data-snd="${k}"><span class="ak-px" style="font-size:11px">${l}</span><small>${u}</small></button>`).join('');
  $('#akSnd').addEventListener('click', e => { const b = e.target.closest('[data-snd]'); if (b) { heard = true; snd(b.dataset.snd); } });
})();
