(() => {
'use strict';
/* =========================================================
   AlterX Arcade. One working app: home, chat, level map,
   runs, agents, workflows, scoreboard, settings.
   ========================================================= */
const $ = s => document.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = v => '$' + Number(v || 0).toFixed(2);
const pad = (n, k = 4) => String(n).padStart(k, '0');
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const words = n => ['no', 'one', 'two', 'three', 'four', 'five', 'six'][n] || String(n);
const hhmm = (d = new Date()) => d.toTimeString().slice(0, 5);
const wait = ms => new Promise(r => setTimeout(r, ms));
const MARK = '__MARK__';
const store = { get(k, d) { try { const v = localStorage.getItem('axa-' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('axa-' + k, JSON.stringify(v)); } catch (e) {} } };
function setHTML(el, h) { if (el && el._h !== h) { el.innerHTML = h; el._h = h; } }

/* ---------- settings ---------- */
const DEF = { tpl: 'arcade', toured: false, sound: true, vol: 0.6, accent: '#35EFC0', font: 'Silkscreen', crt: false, still: false, compact: false, cap: 5, ask: 2, tries: 3, notify: 'right away', model: 'core', pace: 1, intro: true };
const S = Object.assign({}, DEF, store.get('set', {}));
const saveS = () => store.set('set', S);
/* ---------- templates: same app, four levels of 'game' ---------- */
const TPL = {
  arcade: { name: 'Arcade', tag: 'Full game', game: 3, acc: '#35EFC0', sprite: true, coins: true, badges: true, intro: true, ini: false, sound: true,
    desc: 'Runs are levels and approvals are gates. Agents are pixel characters with levels; stages pay out coins; finished runs get a score; you unlock badges. 8-bit sounds on.' },
  studio: { name: 'Studio', tag: 'A little game', game: 2, acc: '#35EFC0', sprite: false, coins: false, badges: false, intro: false, ini: false, sound: false,
    desc: 'Keeps the pixel labels and pixel avatars, drops the game: plain words (runs, approvals, insights), no walking sprite, coins, scores or badges. Quiet by default.' },
  clay: { name: 'Clay', tag: 'Soft', game: 1, acc: '#B9A7FF', sprite: false, coins: false, badges: false, intro: false, ini: false, sound: false,
    desc: 'Round, soft and friendly. Chillax for everything, big rounded panels, pixel avatars kept as small mascots. No game words.' },
  work: { name: 'Workspace', tag: 'No game', game: 0, acc: '#7CC7FF', sprite: false, coins: false, badges: false, intro: false, ini: true, sound: false,
    desc: 'A calm, serious product. Chillax only, flat panels with thin lines, initials instead of characters, no sounds. Best for showing to a buyer.' }
};
if (!TPL[S.tpl]) S.tpl = 'arcade';
if (!S.mintOnly) { S.accent = '#35EFC0'; S.mintOnly = true; saveS(); }
const tpl = () => TPL[S.tpl];
const GAMEW = { Level: 'Level', level: 'level', map: 'level map', gate: 'gate', Gate: 'Gate', gates: 'gates', Gates: 'Gates', clear: 'clear', Score: 'Scoreboard', kRuns: 'Level select', kAgents: 'Character select', hAgents: 'Choose your team', kFlows: 'Playbooks', kScore: 'High scores', kSet: 'Options', open1: 'open one gate', allclear: 'All clear' };
const PLAINW = { Level: 'Run', level: 'run', map: 'run map', gate: 'approval', Gate: 'Approval', gates: 'approvals', Gates: 'Approvals', clear: 'done', Score: 'Insights', kRuns: 'All runs', kAgents: 'Team', hAgents: 'Your agents', kFlows: 'How work is ordered', kScore: 'This week', kSet: 'Preferences', open1: 'approve one change', allclear: 'Nothing waiting' };
const w = k => (tpl().game >= 3 ? GAMEW : PLAINW)[k] ?? k;
const stLbl = s => ({ wait: 'needs you', run: 'running', stop: 'stopped', done: w('clear') })[s];
function applyS() {
  const r = document.documentElement.style;
  r.setProperty('--hi', S.accent);
  r.setProperty('--pxuser', `'${S.font}',monospace`); r.setProperty('--px', `'${S.font}',monospace`);
  Object.keys(TPL).forEach(k => document.body.classList.toggle('t-' + k, S.tpl === k));
  const tn = document.getElementById('tplName'); if (tn) tn.textContent = tpl().name;
  document.body.classList.toggle('crt', S.crt);
  document.body.classList.toggle('still', S.still);
  document.body.classList.toggle('compact', S.compact);
  $('#sndBtn').innerHTML = icon(S.sound ? 'snd' : 'mute');
}

/* ---------- pixel icons (bitmaps drawn as crisp SVG) ---------- */
const BM = {
  home: ['...#...', '..###..', '.#####.', '#######', '.#...#.', '.#.#.#.', '.#####.'],
  runs: ['#......', '###....', '#####..', '#######', '#####..', '###....', '#......'],
  agents: ['.#####.', '#.....#', '#.#.#.#', '#.....#', '#.###.#', '#.....#', '.#####.'],
  flows: ['##.....', '##.....', '.#.....', '.####..', '....#..', '....##.', '....##.'],
  score: ['#######', '#.###.#', '.#####.', '..###..', '...#...', '..###..', '.#####.'],
  settings: ['..#.#..', '.#####.', '##...##', '.#...#.', '##...##', '.#####.', '..#.#..'],
  snd: ['...#...', '..##.#.', '####..#', '####..#', '####..#', '..##.#.', '...#...'],
  mute: ['...#...', '..##...', '####.#.', '####..#', '####.#.', '..##...', '...#...'],
  star: ['...#...', '...#...', '#######', '.#####.', '..###..', '.##.##.', '#.....#'],
  bolt: ['....##.', '...##..', '..##...', '.#####.', '...##..', '..##...', '.##....'],
  coin: ['..###..', '.#...#.', '#..#..#', '#..#..#', '#..#..#', '.#...#.', '..###..'],
  key: ['.###...', '#...#..', '#...#..', '.###...', '..#....', '..###..', '..#.#..'],
  moon: ['..###..', '.##....', '##.....', '##.....', '##.....', '.##....', '..###..'],
  trash: ['..###..', '#######', '.#####.', '.#.#.#.', '.#.#.#.', '.#.#.#.', '.#####.'],
  guide: ['.##.##.', '#..#..#', '#..#..#', '#..#..#', '#..#..#', '#.###.#', '.#...#.'],
  shield: ['#######', '#.....#', '#..#..#', '#.###.#', '.#.#.#.', '..#.#..', '...#...']
};
function icon(n, cls = 'ic') { const b = BM[n]; let d = ''; b.forEach((row, y) => [...row].forEach((c, x) => { if (c === '#') d += `M${x} ${y}h1v1h-1z`; })); return `<svg class="${cls}" viewBox="0 0 7 7" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="${d}"/></svg>`; }
function bmURL(n, color, scale = 1) { const c = document.createElement('canvas'); c.width = c.height = 9; const x = c.getContext('2d'); x.fillStyle = color; BM[n].forEach((row, y) => [...row].forEach((ch, i) => { if (ch === '#') x.fillRect(i + 1, y + 1, 1, 1); })); return c.toDataURL(); }

/* ---------- pixel avatars: every agent gets its own sprite ---------- */
const avCache = {};
function avatarRandom(name, color) {
  const k = name + color; if (avCache[k]) return avCache[k];
  let h = 2166136261; for (const ch of name) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  const rnd = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
  const W = 11, c = document.createElement('canvas'); c.width = c.height = W; const x = c.getContext('2d');
  const g = []; for (let y = 0; y < W; y++) { g[y] = []; for (let i = 0; i < 6; i++) { const cx = Math.abs(i - 5), cy = Math.abs(y - 5.5); g[y][i] = (y > 0 && y < 10 && i > 0) && rnd() < (0.95 - cx * 0.13 - cy * 0.07); } }
  for (let y = 3; y <= 7; y++) for (let i = 2; i <= 5; i++) g[y][i] = true;           // solid face
  const dark = '#141414', shade = 'rgba(0,0,0,.28)';
  for (let y = 0; y < W; y++) for (let i = 0; i < W; i++) { const j = i < 6 ? i : 10 - i; if (g[y][j]) { x.fillStyle = color; x.fillRect(i, y, 1, 1); } }
  x.fillStyle = shade; for (let i = 0; i < W; i++) for (let y = 8; y < W; y++) { const j = i < 6 ? i : 10 - i; if (g[y][j]) x.fillRect(i, y, 1, 1); }
  x.fillStyle = dark; x.fillRect(3, 4, 2, 2); x.fillRect(6, 4, 2, 2);                  // eyes
  x.fillStyle = '#fff'; x.fillRect(3, 4, 1, 1); x.fillRect(6, 4, 1, 1);
  x.fillStyle = dark; if (rnd() < .5) x.fillRect(4, 7, 3, 1); else { x.fillRect(4, 7, 1, 1); x.fillRect(6, 7, 1, 1); x.fillRect(5, 8, 1, 1); }
  if (rnd() < .6) { x.fillStyle = color; x.fillRect(5, 0, 1, 2); x.fillStyle = '#fff'; x.fillRect(5, 0, 1, 1); } // antenna
  return (avCache[k] = c.toDataURL());
}
/* ---------- pixel bots: one hand-drawn 16x16 character per agent ----------
   Each sprite is written as its left half (8 columns) and mirrored.
   o outline · b body · h highlight · s shade · g visor · E eyes
   z light metal · y grey · w paper white · m mint glow                     */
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
/* one clock animates every bot on screen; each image gets its own phase so they never move in sync */
let botTick = 0;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
setInterval(() => {
  if (S.still || reduceMotion.matches || document.hidden) return; botTick++;
  $$('img[data-bot]').forEach(im => {
    if (!im.offsetParent) return; const n = im.dataset.bot, c = (AG[n] || {}).c; if (!BOTS[n] || !c) return;
    if (!im.dataset.ph) im.dataset.ph = String(Math.floor(Math.random() * 12));
    const src = botURL(n, c, im.dataset.mood || 'idle', botTick + +im.dataset.ph); if (im.getAttribute('src') !== src) im.src = src;
  });
}, 230);

const avatar = (name, color, mood) => BOTS[name] ? botURL(name, color, mood) : avatarRandom(name, color);
const ini = n => (n.match(/[a-z]+|\d+/gi) || [n]).map(x => x[0]).join('').slice(0, 2).toUpperCase();
const av = (name, cls = 'av', mood = 'idle') => tpl().ini ? `<span class="${cls} ini" style="--c:${(AG[name] || { c: '#C9C9C6' }).c}">${esc(ini(name))}</span>` : `<img class="${cls}" data-bot="${esc(name)}" data-mood="${mood}" src="${avatar(name, (AG[name] || { c: '#C9C9C6' }).c, mood)}" alt="">`;

/* ---------- the pixel mark ---------- */
let MARKPX = MARK;
function pixelMark(size, bg) {
  return new Promise(res => {
    const im = new Image(); im.onload = () => {
      const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d');
      const s = Math.min(size / im.width, size / im.height) * .86; const w = im.width * s, h = im.height * s;
      x.drawImage(im, (size - w) / 2, (size - h) / 2, w, h);
      try { const d = x.getImageData(0, 0, size, size); for (let i = 0; i < d.data.length; i += 4) { const a = d.data[i + 3], lum = d.data[i] + d.data[i + 1] + d.data[i + 2]; if (a > 110 && lum > 120) { d.data[i] = 0x35; d.data[i + 1] = 0xEF; d.data[i + 2] = 0xC0; d.data[i + 3] = 255; } else d.data[i + 3] = 0; } x.putImageData(d, 0, 0); } catch (e) {}
      if (bg) { const c2 = document.createElement('canvas'); c2.width = c2.height = size + 4; const y = c2.getContext('2d'); y.fillStyle = bg; y.fillRect(0, 0, size + 4, size + 4); y.drawImage(c, 2, 2); return res(c2); }
      res(c);
    }; im.onerror = () => res(null); im.src = MARK;
  });
}

/* ---------- 8-bit sound ---------- */
let AC = null, gest = false;
['pointerdown', 'keydown'].forEach(n => window.addEventListener(n, () => { gest = true; }, { capture: true, once: false }));
function tone(f, t, d, type = 'square', v = 1) { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07 * S.vol * v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + 0.02); }
const SEQ = { start: [[523, .07], [659, .07], [784, .07], [1047, .16]], clear: [[784, .06], [1175, .1]], coin: [[988, .05], [1319, .12]], gate: [[880, .09], [660, .09], [880, .09], [660, .14]], yes: [[523, .05], [659, .05], [784, .05], [1047, .05], [1319, .14]], no: [[392, .09], [330, .09], [262, .18]], done: [[523, .08], [659, .08], [784, .08], [1047, .14], [784, .08], [1047, .24]], err: [[196, .12], [147, .2]], tick: [[1400, .02]], nav: [[660, .03]] };
function snd(n) { if (!S.sound || !gest) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); let t = AC.currentTime + 0.01; for (const [f, d] of SEQ[n] || []) { tone(f, t, d, n === 'err' ? 'sawtooth' : 'square', n === 'tick' || n === 'nav' ? .4 : 1); t += d; } } catch (e) {} }

/* ---------- toast ---------- */
function toast(msg, act, fn, ms) { const t = $('#toast'), dur = ms || (act ? 5000 : 2200); t.innerHTML = `<span>${msg}</span>${act ? `<button>${esc(act)}</button><i class="tbar" style="animation-duration:${dur}ms"></i>` : ''}`; if (act) t.querySelector('button').onclick = () => { t.classList.remove('on'); fn(); }; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), dur); }

/* ---------- agents ---------- */
const AG = store.get('agents', {
  'dev-1': { role: 'Builder. Writes the code.', c: '#7CC7FF', speed: 4, care: 3, thrift: 3, model: 'core', on: true, runs: 41 },
  'dev-2': { role: 'Second builder. Takes tasks in parallel.', c: '#B9A7FF', speed: 4, care: 3, thrift: 4, model: 'core', on: true, runs: 17 },
  'verifier': { role: 'Checks every stage against the spec.', c: '#35EFC0', speed: 2, care: 5, thrift: 4, model: 'strong', on: true, runs: 58 },
  'docs': { role: 'Writes changelogs, readmes and notes.', c: '#FFD6A5', speed: 4, care: 4, thrift: 5, model: 'core', on: true, runs: 12 },
  'deploy': { role: 'Ships to production, only with your approval.', c: '#FF9BD2', speed: 3, care: 5, thrift: 4, model: 'core', on: true, runs: 9 },
  'security': { role: 'Scans for secrets and risky changes.', c: '#FFB547', speed: 2, care: 5, thrift: 3, model: 'strong', on: false, runs: 3 }
});
const RECRUITS = {
  'tester': { role: 'Writes and runs extra tests. Catches bugs early.', c: '#C6F432', speed: 3, care: 4, thrift: 4, model: 'core', on: false, runs: 0 },
  'designer': { role: 'Draws screens and checks they match the brand.', c: '#FF8A6B', speed: 3, care: 4, thrift: 3, model: 'core', on: false, runs: 0 },
  'data': { role: 'Writes database changes and checks migrations.', c: '#E8E8E4', speed: 2, care: 5, thrift: 4, model: 'strong', on: false, runs: 0 },
  'ops': { role: 'Watches servers, logs and costs after a deploy.', c: '#C9A27E', speed: 4, care: 3, thrift: 5, model: 'core', on: false, runs: 0 }
};
Object.entries(RECRUITS).forEach(([n, a]) => { if (!AG[n]) AG[n] = a; });
const saveAG = () => store.set('agents', AG);
const agLevel = a => Math.floor(a.runs / 6) + 1;

/* ---------- workflows ---------- */
const FLOWS = store.get('flows', [
  { id: 'standard', name: 'Standard build', desc: 'For new features. Reads the spec, designs, builds, tests, reviews and ships.', stages: [{ name: 'Spec review', agent: 'verifier', est: .05 }, { name: 'Design', agent: 'dev-1', est: .25 }, { name: 'Build', agent: 'dev-1', est: .45, asks: true }, { name: 'Test', agent: 'dev-2', est: .25 }, { name: 'Review', agent: 'verifier', est: .12 }, { name: 'Deploy', agent: 'deploy', est: .08, asks: true }] },
  { id: 'hotfix', name: 'Hotfix', desc: 'For urgent fixes. Skips design; you approve the deploy.', stages: [{ name: 'Build', agent: 'dev-1', est: .30 }, { name: 'Test', agent: 'dev-2', est: .20 }, { name: 'Deploy', agent: 'deploy', est: .08, asks: true }] },
  { id: 'tests', name: 'Tests only', desc: 'Reads the code and writes tests for it. Changes nothing else.', stages: [{ name: 'Read the code', agent: 'verifier', est: .05 }, { name: 'Write tests', agent: 'dev-1', est: .30 }, { name: 'Run tests', agent: 'dev-2', est: .20, asks: true }, { name: 'Review', agent: 'verifier', est: .10 }] },
  { id: 'docs', name: 'Docs', desc: 'Reads what changed and writes it down.', stages: [{ name: 'Read changes', agent: 'docs', est: .08 }, { name: 'Write', agent: 'docs', est: .22 }, { name: 'Review', agent: 'verifier', est: .06 }] }
]);
const saveFlows = () => store.set('flows', FLOWS);
const flowCost = f => f.stages.reduce((a, s) => a + (+s.est || 0), 0);
const agentsIn = st => [...new Set(st.map(s => s.agent))];

/* ---------- the run engine ---------- */
const RUNS = []; let nextRun = 44;
const spentOf = r => r.st.reduce((a, s) => a + s.act, 0);
const passedOf = r => r.st.filter(s => s.p >= 100).length;
const isTest = n => /^(run )?tests?$|^test\b|^run tests/i.test(n);
function verbOf(r) {
  if (r.status === 'done') return r.rejected ? 'verified, without that change' : 'verified';
  if (r.status === 'stop') return 'stopped';
  const n = r.st[r.i].name.toLowerCase();
  const v = /^write/.test(n) ? 'writing ' + n.replace(/^write\s*/, '') : isTest(n) ? 'testing' : /lint/.test(n) ? 'linting' : /review|check/.test(n) ? 'in review' : /deploy|release|ship/.test(n) ? 'deploying' : /design|plan/.test(n) ? 'designing' : /spec|read/.test(n) ? 'reading' : /doc/.test(n) ? 'writing docs' : 'building';
  return v + (r.st[r.i].retried && r.st[r.i].p < 100 ? ', on a retry' : '');
}
function mkRun(o) {
  const r = Object.assign({ id: o.id || pad(nextRun++), title: 'Untitled', flow: 'chat', i: 0, status: 'run', events: [], retries: 0, approvals: 0, gate: null, pace: 1, cap: S.cap, t0: Date.now() }, o);
  r.st = o.st.map(s => Object.assign({ p: 0, act: 0, ok: false }, s, { est: +s.est || .1 }));
  RUNS.unshift(r); RUNS.sort((a, b) => b.id.localeCompare(a.id)); return r;
}
const ev = (r, txt, cls = '', amt = '', t = hhmm()) => r.events.unshift({ t, txt, cls, amt });
function gateFor(r) {
  const s = r.st[r.i]; if (r.nextGate) { const g = r.nextGate; r.nextGate = null; return g; }
  const dep = /deploy|ship|release/i.test(s.name);
  return { level: dep ? 3 : Math.max(2, S.ask), action: dep ? `${s.agent} wants to deploy to production` : `${s.agent} wants to install one new package`, reason: dep ? 'Every check passed. A deploy can be rolled back in one step.' : 'It adds one dependency and can be undone. Cost: none.', rec: `#${r.id}-${100 + r.i * 7}` };
}
function tickRun(r) {
  if (r.status !== 'run') return;
  r._k = (r._k || 0) + r.pace * S.pace;
  while (r._k >= 1 && r.status === 'run') { r._k -= 1; stepRun(r); }
}
function stepRun(r) {
  const s = r.st[r.i];
  if (s.asks && !s.ok && s.p >= 40) {
    r.status = 'wait'; r.gate = gateFor(r); ev(r, `Waiting for you: ${r.gate.action}.`, 'g'); snd('gate');
    toast(`Run ${r.id} needs you`, 'Open', () => go('run', r.id)); return;
  }
  s.p = Math.min(100, s.p + 20); s.act = s.est * s.p / 100 * (s.mult || 1) + (s.extra || 0);
  if (s.retry && !s.retried && s.p >= 60) { s.retried = true; r.retries++; s.p = 20; s.extra = s.est * .3; ev(r, `${s.name} failed on try 1 of ${S.tries}. ${s.agent} is retrying.`, 'x'); snd('err'); return; }
  if (s.p >= 100) {
    ev(r, `${s.agent} ${tpl().game >= 3 ? 'cleared' : 'finished'} ${s.name}.`, '', '+' + money(s.act)); if (tpl().coins) r.coin = r.i; snd('clear');
    if (r.i < r.st.length - 1) r.i++;
    else { r.status = 'done'; r.t1 = Date.now(); if (view === 'run' && curRun === r.id) setTimeout(() => burst($('#track'), '#35EFC0', 28), 60); ev(r, `${tpl().game >= 3 ? 'Run clear' : 'Run finished'}. ${money(spentOf(r))} of ${money(r.cap)} spent.`, 'g'); snd('done'); toast(`Run ${r.id} is ${w('clear')}`, 'See it', () => go('run', r.id)); AG[s.agent] && AG[s.agent].runs++; if (r.chat) finishMsg(r); }
  }
  if (spentOf(r) > r.cap && r.status === 'run') { r.status = 'wait'; r.gate = { level: 3, action: `Run ${r.id} would go over its ${money(r.cap)} limit`, reason: 'Approve to let it finish this stage, or reject to stop here.', rec: `#${r.id}-cap` }; ev(r, 'Paused at the spending limit.', 'x'); snd('gate'); }
}
/* ---------- effects: pixel burst, shake, flash ---------- */
const calm = () => S.still || matchMedia('(prefers-reduced-motion: reduce)').matches;
function burst(el, color = '#35EFC0', n = 16) {
  if (!el || calm()) return; const b = el.getBoundingClientRect(); if (!b.width) return;
  const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
  for (let k = 0; k < n; k++) { const p = document.createElement('i'); p.className = 'px-bit'; const a = (k / n) * Math.PI * 2 + Math.random() * .4, d = 40 + Math.random() * 46;
    p.style.cssText = `left:${cx}px;top:${cy}px;background:${k % 4 === 3 ? '#F4F4F2' : color};--dx:${Math.round(Math.cos(a) * d / 4) * 4}px;--dy:${Math.round(Math.sin(a) * d / 4) * 4}px`;
    document.body.appendChild(p); setTimeout(() => p.remove(), 720); }
}
function shake(el) { if (!el || calm()) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 420); }
const gateEl = () => $('#vRun:not([hidden]) #lvMain .pn') || $('.view:not([hidden]) .gatepn') || $('.view:not([hidden]) .card');
function answer(r, yes) {
  if (!r || r.status !== 'wait') return;
  const s = r.st[r.i]; s.ok = true; r.approvals++; const g = r.gate; r.gate = null; r.status = 'run';
  if (g && /limit/.test(g.action)) { if (!yes) { r.status = 'stop'; r.why = 'it reached its spending limit and you stopped it'; ev(r, 'You stopped the run at its limit.', 'x'); snd('no'); refresh(); return; } r.cap = r.cap * 1.5; }
  if (!yes) { r.rejected = true; s.name += ' (without it)'; }
  const fxEl = gateEl(); yes ? burst(fxEl) : shake(fxEl);
  ev(r, `You ${yes ? 'approved' : 'rejected'}: ${g ? g.action : 'the change'}. Recorded as ${g ? g.rec : '#' + r.id}.`, yes ? 'g' : 'x');
  snd(yes ? 'yes' : 'no'); refresh();
}
function stopRun(r) { if (r.status === 'run' || r.status === 'wait') { shake($('#vRun:not([hidden]) #lvMain .pn') || $('#vRun:not([hidden]) .track')); r.status = 'stop'; r.why = 'you stopped it'; r.gate = null; ev(r, 'You stopped the run. Nothing else will happen.', 'x'); snd('no'); refresh(); } }
function retryRun(r) {
  if (r.status !== 'stop') return; const s = r.st[r.i]; s.p = 0; s.act = s.act || 0; s.extra = s.act; s.mult = 1.4; s.retry = false; s.retried = false; s.model = 'strong';
  r.status = 'run'; r.why = null; ev(r, `Retrying ${s.name} on the strong model.`, 'g'); snd('start'); refresh();
}
const firstWaiting = () => RUNS.find(r => r.status === 'wait');

/* seed the workspace */
(function seed() {
  const std = FLOWS.find(f => f.id === 'standard') || FLOWS[0];
  const a = mkRun({ id: '0042', title: 'Add invoice rounding to billing-service', flow: 'Standard build', st: std.stages.map(s => ({ ...s })), i: 2 });
  a.st[0].p = 100; a.st[0].act = .05; a.st[1].p = 100; a.st[1].act = .29; a.st[2].p = 40; a.st[2].act = .17; a.status = 'wait';
  a.gate = { level: 2, action: 'dev-1 wants to install the package “decimal-tools”', reason: 'It adds one dependency and can be undone. Cost: none.', rec: '#0042-118' };
  a.events = [{ t: '13:02', txt: 'Waiting for you: dev-1 wants to install the package “decimal-tools”.', cls: 'g' }, { t: '12:58', txt: 'dev-1 cleared Design.', amt: '+$0.29' }, { t: '12:51', txt: 'verifier cleared Spec review.', amt: '+$0.05' }, { t: '12:50', txt: 'Run started from the Standard build workflow.' }];
  const tf = FLOWS.find(f => f.id === 'tests') || FLOWS[0];
  const b = mkRun({ id: '0043', title: 'Tests for src/billing.py', flow: 'Tests only', st: tf.stages.map(s => ({ ...s })), i: 1, pace: .5 });
  b.st[0].p = 100; b.st[0].act = .05; b.st[1].p = 40; b.st[1].act = .12;
  b.nextGate = { level: 2, action: 'dev-2 wants to install the package “pytest-cov”', reason: 'It adds one test dependency and can be undone. Cost: none.', rec: '#0043-121' };
  b.events = [{ t: '13:05', txt: 'verifier cleared Read the code.', amt: '+$0.05' }, { t: '13:04', txt: 'Run started from the Tests only workflow.' }];
  const c = mkRun({ id: '0041', title: 'Lint fixes for web-app', flow: 'Standard build', st: [{ name: 'Spec review', agent: 'verifier', est: .05 }, { name: 'Build', agent: 'dev-1', est: .45 }, { name: 'Lint', agent: 'dev-2', est: .15 }, { name: 'Test', agent: 'dev-2', est: .25 }, { name: 'Review', agent: 'verifier', est: .12 }, { name: 'Deploy', agent: 'deploy', est: .08, asks: true }], i: 2 });
  c.st[0].p = 100; c.st[0].act = .05; c.st[1].p = 100; c.st[1].act = .42; c.st[2].p = 60; c.st[2].act = .41; c.status = 'stop'; c.retries = 3; c.why = 'lint failed after 3 tries, so AlterX asked a person instead of guessing';
  c.events = [{ t: '09:24', txt: 'Stopped and asked a person instead of guessing.', cls: 'x' }, { t: '09:24', txt: 'Lint failed on the strong model, try 3 of 3.', cls: 'x' }, { t: '09:21', txt: 'Lint failed, try 2 of 3.', cls: 'x' }, { t: '09:19', txt: 'Lint failed, try 1 of 3.', cls: 'x' }, { t: '09:14', txt: 'dev-1 cleared Build.', amt: '+$0.42' }, { t: '09:12', txt: 'verifier cleared Spec review.', amt: '+$0.05' }];
  const done = (id, title, flow, cost, retries = 0, approvals = 1, day = 0) => { const f = FLOWS.find(x => x.name === flow) || std; const r = mkRun({ id, title, flow, st: f.stages.map(s => ({ ...s })) }); const tot = flowCost(f); r.st.forEach(s => { s.p = 100; s.ok = true; s.act = s.est / tot * cost; }); r.i = r.st.length - 1; r.status = 'done'; r.retries = retries; r.approvals = approvals; r.day = day; r.events = [{ t: '11:40', txt: `Run clear. ${money(cost)} of $5.00 spent.`, cls: 'g' }]; };
  done('0040', 'Changelog for v1.4', 'Docs', 1.12, 0, 0, 0); done('0039', 'Retry logic for webhooks', 'Standard build', 2.04, 1, 2, 1);
  done('0038', 'Rate limiter for the public API', 'Standard build', 1.47, 0, 2, 2); done('0037', 'Fix currency rounding', 'Hotfix', 0.62, 1, 1, 3);
  done('0036', 'Docs for the refunds API', 'Docs', 0.41, 0, 0, 4); done('0035', 'Tests for invoices.py', 'Tests only', 0.77, 0, 1, 5);
})();

/* ---------- navigation ---------- */
const NAV = () => [['home', 'Home', 'home', 'H'], ['runs', 'Runs', 'runs', 'R'], ['agents', 'Agents', 'agents', 'T'], ['flows', 'Workflows', 'flows', 'W'], ['score', w('Score'), 'score', 'S'], ['settings', 'Settings', 'settings', ','], ['guide', 'Guide', 'guide', 'G']];
function drawNav() { $('#nav').innerHTML = NAV().map(([k, l, ic]) => `<button data-go="${k}">${icon(ic)}${l}${k === 'runs' ? '<em id="badge"></em>' : ''}</button>`).join(''); $$('#nav button').forEach(b => b.classList.toggle('on', b.dataset.go === view || (view === 'run' && b.dataset.go === 'runs'))); badge(); }
const VIEWS = { guide: '#vGuide', home: '#vHome', chat: '#vChat', run: '#vRun', runs: '#vRuns', agents: '#vAgents', flows: '#vFlows', score: '#vScore', settings: '#vSettings' };
let view = 'home', curRun = null, cur = null;
drawNav();
function go(v, arg) {
  if (v === 'run' && !RUNS.find(r => r.id === arg)) return;
  if (v !== 'chat') cur = null;
  view = v; curRun = v === 'run' ? arg : null;
  for (const k in VIEWS) $(VIEWS[k]).hidden = k !== v;
  $('#dock').hidden = v !== 'chat';
  $$('#nav button').forEach(b => b.classList.toggle('on', b.dataset.go === v || (v === 'run' && b.dataset.go === 'runs')));
  document.body.classList.remove('open');
  const T = { home: ['Home', 'billing-service'], runs: ['Runs', plural(RUNS.length, 'run')], agents: ['Agents', w('hAgents').toLowerCase()], flows: ['Workflows', plural(FLOWS.length, 'workflow')], score: [w('Score'), 'this week'], guide: ['Guide', 'how everything works'], settings: ['Settings', 'saved on this device'] }[v];
  if (T) { $('#topT').textContent = T[0]; $('#topS').textContent = T[1]; }
  if (v === 'run') { const r = RUNS.find(x => x.id === arg); $('#topT').textContent = w('Level') + ' ' + r.id; $('#topS').textContent = r.title; }
  ({ guide: drawGuide, home: drawHome, run: drawRun, runs: drawRuns, agents: drawAgents, flows: drawFlows, score: drawScore, settings: drawSettings })[v]?.(arg);
  if (v !== 'chat') $(VIEWS[v]).scrollTop = 0;
  drawHist(); badge(); snd('nav');
}
function badge() { const n = RUNS.filter(r => r.status === 'wait').length; const b = $('#badge'); if (b) { b.textContent = n ? String(n) : ''; b.hidden = !n; } }
function refresh() {
  badge();
  if (view === 'home') homeLive(); else if (view === 'run') runLive(); else if (view === 'runs') runsLive();
  runCards.forEach(rc => rc.draw());
}

/* ---------- shared bits ---------- */
const STAT = { wait: ['wait', 'needs you'], run: ['run', 'running'], stop: ['stop', 'stopped'], done: ['done', 'clear'] };
const tag = r => `<span class="tag ${STAT[r.status][0]}">${stLbl(r.status)}</span>`;
const blocks = r => `<div class="blocks">${r.st.map((s, k) => `<i class="${s.p >= 100 ? 'd' : k === r.i ? (r.status === 'wait' ? 'w' : r.status === 'run' ? 'r' : r.status === 'stop' ? 'x' : '') : ''}"></i>`).join('')}</div>`;
const meter = (v, max, n = 20) => { const f = Math.round(Math.min(1, v / max) * n); return `<div class="meter ${v > max ? 'over' : v / max > .8 ? 'hot' : ''}">${Array.from({ length: n }, (_, k) => `<i class="${k < f ? 'f' : ''}"></i>`).join('')}</div>`; };
const seg = (v, c) => `<div class="seg" style="--c:${c}">${Array.from({ length: 5 }, (_, k) => `<i class="${k < v ? 'f' : ''}"></i>`).join('')}</div>`;
function sentence(r) {
  const sp = money(spentOf(r)), p = passedOf(r), n = r.st.length;
  if (r.status === 'stop') return `Run ${r.id} stopped: ${esc(r.why || 'you stopped it')}. It spent ${sp} of ${money(r.cap)}.`;
  if (r.status === 'done') return `Run ${r.id} is <span class="u">${esc(verbOf(r))}</span>. It spent <span class="u">${sp}</span> of ${money(r.cap)}, cleared all ${n} stages${r.retries ? ` with ${plural(r.retries, 'retry').replace('retrys', 'retries')}` : ''}, and nothing needs you.`;
  return `Run ${r.id} is <span class="u">${esc(verbOf(r))}</span>. It has spent <span class="u">${sp}</span> of ${money(r.cap)} and ${tpl().game >= 3 ? "cleared" : "finished"} <span class="u">${p} of ${n} stages</span>. ${r.status === 'wait' ? `It needs you to <span class="hl">${w('open1')}</span>.` : 'Nothing needs you right now.'}`;
}
const runRow = r => `<div class="rrow ${r.status}" data-open="${r.id}"><span class="id">#${r.id}</span><div style="min-width:0"><b>${esc(r.title)}</b><div class="t">${esc(verbOf(r))} · ${passedOf(r)} of ${r.st.length} stages · ${esc(r.flow)}</div></div><div class="row" style="gap:14px">${blocks(r)}<span class="cost">${money(spentOf(r))}</span></div>${tag(r)}${r.status === 'done' || r.status === 'stop' ? `<button class="del" data-delrun="${r.id}" title="Delete this run" aria-label="Delete run ${r.id}">${icon('trash')}</button>` : '<span class="del-sp"></span>'}</div>`;
function delRun(id) {
  const k = RUNS.findIndex(r => r.id === id); if (k < 0) return; const r = RUNS[k];
  if (r.status === 'run' || r.status === 'wait') return toast('Stop the run before you delete it');
  const row = $(`.view:not([hidden]) .rrow[data-open="${id}"]`); if (row && !calm()) { row.classList.add('gone'); }
  setTimeout(() => { RUNS.splice(k, 1); snd('no'); if (view === 'run' && curRun === id) go('runs'); else refresh(); toast(`Run ${id} deleted`, 'Undo', () => { RUNS.splice(Math.min(k, RUNS.length), 0, r); snd('yes'); refresh(); }, 6000); }, row && !calm() ? 260 : 0);
}
function gatePanel(r, compact) {
  const g = r.gate; if (!g) return '';
  return `<div class="pn gatecard gatepn"><div class="row"><span class="lab">${w('Gate')} · ${tpl().game >= 3 ? 'Level' : 'risk level'} ${g.level} · run ${r.id}</span><span class="sp"></span>${av(r.st[r.i].agent, 'av', 'wait')}</div>
    <p class="q">${esc(g.action)}.</p><p style="margin:0;font-size:14.5px">${esc(g.reason)} Your answer is recorded as ${esc(g.rec)}.</p>
    <div class="row" style="margin-top:16px"><button class="btn go" data-act="yes" data-run="${r.id}">Approve <kbd>A</kbd></button><button class="btn" data-act="no" data-run="${r.id}">Reject <kbd>B</kbd></button>${compact ? `<span class="sp"></span><button class="link" data-open="${r.id}">Open the ${w('level')}</button>` : ''}</div></div>`;
}

/* ---------- home ---------- */
const hello = (h => h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening')(new Date().getHours());
let pickFlow = '';
const CHIPS = ['Add Stripe refunds to billing-service', 'Write tests for src/billing.py', 'Why did run 0041 stop?', 'What did this week cost?', 'Ship the hotfix for currency rounding'];
function drawHome() {
  const v = $('#vHome'); v._h = null;
  v.innerHTML = `<div class="wrap"><h1 class="big" id="greet"></h1>
    <div class="comp"><textarea id="inH" rows="2" placeholder="Describe what you want built. AlterX plans it, prices it and asks before anything risky."></textarea>
      <div class="crow"><div class="fsel" id="fsel"></div><span class="sp"></span><span class="lab" id="limH"></span><button class="btn hi" id="sendH" disabled>Start <kbd>↵</kbd></button></div></div>
    <div class="chips">${CHIPS.map(c => `<button class="chip" data-chip>${esc(c)}</button>`).join('')}</div>
    <div class="grid2" style="margin-top:36px"><div id="hGate"></div><div id="hToday"></div></div>
    <div class="secth"><span class="lab">Your runs</span><button class="link" data-go="runs">All runs</button></div><div class="runs" id="hRuns"></div>
    <div class="secth"><span class="lab">Your team</span><button class="link" data-go="agents">Agents</button></div><div class="team" id="hTeam"></div></div>`;
  const fs = $('#fsel'); const drawF = () => { fs.innerHTML = [['', 'Auto']].concat(FLOWS.map(f => [f.id, f.name])).map(([id, n]) => `<button class="${pickFlow === id ? 'on' : ''}" data-f="${esc(id)}">${esc(n)}</button>`).join(''); };
  drawF(); fs.onclick = e => { const b = e.target.closest('[data-f]'); if (b) { pickFlow = b.dataset.f; drawF(); snd('tick'); } };
  $('#limH').textContent = `Limit ${money(S.cap)}`;
  wire($('#inH'), $('#sendH'), t => { const f = FLOWS.find(x => x.id === pickFlow); f ? runFlow(f, t) : startChat(t); });
  $$('[data-chip]', v).forEach(b => b.onclick = () => startChat(b.textContent));
  homeLive(); setTimeout(() => $('#inH') && $('#inH').focus(), 30);
}
function homeLive() {
  const live = RUNS.filter(r => r.status === 'run' || r.status === 'wait'), need = RUNS.filter(r => r.status === 'wait');
  setHTML($('#greet'), `${hello}. You have ${words(live.length)} ${live.length === 1 ? 'run' : 'runs'} going${need.length ? ` and <button class="hl" data-open="${need[0].id}">${need.length === 1 ? 'one needs you' : words(need.length) + ' need you'}</button>` : ', and nothing needs you'}.`);
  setHTML($('#hGate'), need.length ? gatePanel(need[0], true) : `<div class="pn" style="height:100%"><span class="lab">${w('Gates')}</span><p class="px" style="font-size:18px;color:var(--go);margin:12px 0 8px">${w('allclear')}</p><p style="margin:0;color:var(--mu)">Nothing is waiting for you. When an agent wants to install, deploy or spend more, it stops here and asks.</p></div>`);
  const todayRuns = RUNS.filter(r => r.day === undefined || r.day === 0), todaySpent = todayRuns.reduce((a, r) => a + spentOf(r), 0), week = RUNS.reduce((a, r) => a + spentOf(r), 0);
  setHTML($('#hToday'), `<div class="pn" style="height:100%"><span class="lab">Today</span><div class="today" style="margin-top:10px"><div><span class="lab">Spent</span><div class="k">${money(todaySpent)}</div></div><div><span class="lab">Cleared</span><div class="k">${todayRuns.filter(r => r.status === 'done').length}</div></div></div>
    <div style="margin-top:18px"><div class="row" style="justify-content:space-between;margin-bottom:8px"><span class="lab">Week budget</span><span style="font-size:13px">${money(week)} of $40.00</span></div>${meter(week, 40)}</div></div>`);
  setHTML($('#hRuns'), RUNS.slice(0, 5).map(runRow).join(''));
  setHTML($('#hTeam'), Object.entries(AG).filter(([, a]) => a.on).map(([n, a]) => `<div class="avw ${a.on ? '' : 'off'}" style="--c:${a.c}" title="${esc(n)} · ${esc(a.role)}" data-go="agents">${av(n)}</div>`).join('') + `<span style="font-size:13.5px;color:var(--mu);margin-left:6px">${Object.values(AG).filter(a => a.on).length} of ${Object.keys(AG).length} agents on the team</span>`);
}

/* ---------- level map (one run) ---------- */
function drawRun(id) {
  const r = RUNS.find(x => x.id === id), v = $('#vRun');
  v.innerHTML = `<div class="wrap"><div class="lvhead"><button class="link" data-go="runs">All runs</button><span class="sp"></span><span id="lvTag"></span></div>
    <span class="lab">${w('Level')} ${r.id} · ${esc(r.flow)}</span><h1 class="big" style="margin:8px 0 14px">${esc(r.title)}</h1><p class="lvsent" id="lvSent"></p>
    <div class="pn"><div class="trackwrap"><div class="track" id="track">${tpl().sprite ? '<div class="sprite" id="sprite"><span class="say"></span><img alt=""></div>' : ''}${r.st.map((s, k) => `<div class="tile" data-k="${k}"><div class="box"></div></div>`).join('')}</div></div>
      <div class="row" style="margin-top:16px"><span class="lab">Budget</span><div style="flex:1;min-width:160px" id="lvMeter"></div><span id="lvMoney" style="font-size:14px"></span></div></div>
    <div class="lvgrid"><div><div id="lvMain"></div><div class="pn" style="margin-top:20px"><div class="row"><span class="lab">Record</span><span class="sp"></span><span class="lab" id="lvCount"></span></div><ul class="log" id="lvLog" style="margin-top:8px"></ul></div></div>
      <div><div class="pn"><span class="lab">Stats</span><div class="kv" id="lvKv"></div><div class="lab" style="margin-top:20px">Team on this run</div><div class="team" style="margin-top:10px" id="lvTeam"></div>
        <div class="row" style="margin-top:20px" id="lvBtns"></div></div></div></div></div>`;
  runLive();
}
function runLive() {
  const r = RUNS.find(x => x.id === curRun); if (!r) return;
  setHTML($('#lvTag'), tag(r)); setHTML($('#lvSent'), sentence(r));
  $$('#track .tile').forEach(t => {
    const k = +t.dataset.k, s = r.st[k], cl = s.p >= 100 ? 'd' : k === r.i ? ({ run: 'r', wait: 'w', stop: 's', done: 'd' })[r.status] : 't';
    t.className = 'tile ' + cl;
    setHTML(t.querySelector('.box'), `<span class="no">Stage ${pad(k + 1, 2)}</span><b>${esc(s.name)}</b>${cl === 'r' || cl === 'w' ? `<div class="pbar"><u style="width:${s.p}%"></u></div>` : ''}<span class="ag">${av(s.agent)}${esc(s.agent)}<span class="c">${s.act ? money(s.act) : ''}</span></span>${s.asks && !s.ok ? `<span class="gate">${tpl().game >= 3 ? 'gate' : 'asks you'}</span>` : ''}`);
  });
  if (r.coin !== undefined) { const t = $(`#track .tile[data-k="${r.coin}"]`); if (t) { t.classList.remove('flash'); void t.offsetWidth; t.classList.add('flash'); const c = document.createElement('span'); c.className = 'coin'; c.textContent = '+' + money(r.st[r.coin].act); t.appendChild(c); setTimeout(() => c.remove(), 1000); } r.coin = undefined; }
  const sp = $('#sprite'), tile = $(`#track .tile[data-k="${r.i}"]`);
  if (tile) { const tw = $('.trackwrap'); if (tw && tw._i !== r.i) { tw._i = r.i; tw.scrollTo({ left: Math.max(0, tile.offsetLeft - tw.clientWidth / 2 + tile.offsetWidth / 2), behavior: S.still ? 'auto' : 'smooth' }); } }
  if (sp && tile) {
    sp.style.left = (tile.offsetLeft + tile.offsetWidth / 2) + 'px'; sp.style.top = (tile.offsetTop - 80) + 'px';
    sp.className = 'sprite' + (r.status === 'wait' ? ' w' : '');
    const img = sp.querySelector('img'), bn = r.st[Math.min(r.i, r.st.length - 1)].agent, md = r.status === 'done' ? 'happy' : r.status === 'wait' ? 'wait' : r.status === 'stop' ? 'sad' : 'work';
    if (img.dataset.bot !== bn || img.dataset.mood !== md) { img.dataset.bot = bn; img.dataset.mood = md; img.src = avatar(bn, AG[bn]?.c || '#ccc', md); }
    sp.querySelector('.say').textContent = r.status === 'wait' ? 'your turn' : r.status === 'done' ? 'clear' : r.status === 'stop' ? 'stopped' : 'working';
    if (r.status === 'done') { const last = $$('#track .tile').pop(); sp.style.left = (last.offsetLeft + last.offsetWidth / 2) + 'px'; }
  }
  setHTML($('#lvMeter'), meter(spentOf(r), r.cap)); setHTML($('#lvMoney'), `${money(spentOf(r))} of ${money(r.cap)}`);
  let main;
  if (r.status === 'wait') main = gatePanel(r);
  else if (r.status === 'done' && tpl().game < 3) { const saved = Math.max(0, r.cap - spentOf(r)); main = `<div class="pn"><span class="lab">Finished</span><p style="font:500 20px/1.4 var(--f);color:var(--ink);margin:10px 0 6px">All ${r.st.length} stages are done for ${money(spentOf(r))}, ${money(saved)} under the limit.</p><p style="margin:0;color:var(--mu)">${plural(r.approvals, 'approval')} and ${r.retries} ${r.retries === 1 ? 'retry' : 'retries'}. Every step is in the record below.</p></div>`; }
  else if (r.status === 'done') { const saved = Math.max(0, r.cap - spentOf(r)); main = `<div class="pn clear"><p class="px">Level clear</p><p style="margin:0 0 14px;color:var(--mu)">${r.st.length} stages, ${plural(r.approvals, 'approval')}, ${r.retries} ${r.retries === 1 ? 'retry' : 'retries'}.</p><span class="lab">Score · cents under budget</span><div class="score">${String(Math.round(saved * 100) * 10).padStart(6, '0')}</div></div>`; }
  else if (r.status === 'stop') main = `<div class="pn" style="border-color:var(--warn)"><span class="lab" style="color:var(--warn)">Stopped</span><p class="q" style="font:500 20px/1.35 var(--f);color:var(--ink);margin:10px 0">${esc(r.st[r.i].name)} did not pass.</p><p style="margin:0;font-size:14.5px">AlterX stopped ${esc(r.why || '')}. You can retry this stage on the strong model; it should cost about ${money(r.st[r.i].est * 1.4)} more.</p><div class="row" style="margin-top:16px"><button class="btn hi" data-act="retry" data-run="${r.id}">Retry on the strong model</button><button class="btn" data-act="chat" data-run="${r.id}">Ask AlterX why</button></div></div>`;
  else main = `<div class="pn"><span class="lab">Now</span><p style="font:500 20px/1.35 var(--f);color:var(--ink);margin:10px 0 6px">${esc(r.st[r.i].agent)} is on ${esc(r.st[r.i].name)}.</p><p style="margin:0;color:var(--mu)">${r.st.slice(r.i + 1).some(s => s.asks && !s.ok) ? `An ${w('gate')} is coming up at ${esc(r.st.slice(r.i + 1).find(s => s.asks && !s.ok).name)}. You will hear it.` : `No ${w('gates')} left. It will finish on its own.`}</p></div>`;
  setHTML($('#lvMain'), main);
  setHTML($('#lvLog'), r.events.map(e => `<li class="${e.cls}"><time>${e.t}</time><span>${esc(e.txt)}</span><span class="amt">${esc(e.amt || '')}</span></li>`).join(''));
  setHTML($('#lvCount'), plural(r.events.length, 'entry').replace('entrys', 'entries'));
  const el = r.t1 ? Math.round((r.t1 - r.t0) / 1000) : Math.round((Date.now() - r.t0) / 1000);
  setHTML($('#lvKv'), `<span>Stages cleared</span><b>${passedOf(r)} of ${r.st.length}</b><span>Spent</span><b>${money(spentOf(r))}</b><span>Estimate</span><b>${money(r.st.reduce((a, s) => a + s.est, 0))}</b><span>Retries</span><b>${r.retries}</b><span>Approvals</span><b>${r.approvals}</b><span>Workflow</span><b>${esc(r.flow)}</b>${r.id >= '0044' ? `<span>Time</span><b>${Math.floor(el / 60)}m ${el % 60}s</b>` : ''}`);
  setHTML($('#lvTeam'), agentsIn(r.st).map(n => `<div class="avw" style="--c:${AG[n]?.c}" title="${esc(n)}" data-go="agents">${av(n)}</div>`).join(''));
  setHTML($('#lvBtns'), `<button class="btn sm" data-act="chat" data-run="${r.id}">Chat about it</button>${r.status === 'done' || r.status === 'stop' ? `<button class="btn sm bad" data-delrun="${r.id}">${icon('trash')}Delete run</button>` : ''}${r.status === 'run' || r.status === 'wait' ? `<button class="btn sm bad" data-act="stop" data-run="${r.id}">Stop the run</button>` : ''}`);
}

/* ---------- runs ---------- */
let runTab = 'all';
function drawRuns() {
  $('#vRuns').innerHTML = `<div class="wrap"><span class="lab">${w('kRuns')}</span><h1 class="big" style="margin:8px 0 6px">Runs</h1><p class="sub" id="rSub"></p><div class="opts" id="rTabs" style="margin-bottom:18px"></div><div class="runs" id="rList"></div></div>`;
  $('#rTabs').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { runTab = b.dataset.t; snd('tick'); runsLive(); } };
  runsLive();
}
function runsLive() {
  const T = [['all', 'All'], ['wait', 'Needs you'], ['run', 'Running'], ['done', tpl().game >= 3 ? 'Clear' : 'Done'], ['stop', 'Stopped']];
  setHTML($('#rSub'), `${RUNS.length} runs, ${money(RUNS.reduce((a, r) => a + spentOf(r), 0))} spent in total. Open one to see its ${w('map')}, answer an ${w('gate')} or retry it.`);
  setHTML($('#rTabs'), T.map(([k, l]) => `<button class="opt ${k === runTab ? 'on' : ''}" data-t="${k}">${l} · ${k === 'all' ? RUNS.length : RUNS.filter(r => r.status === k).length}</button>`).join(''));
  const list = RUNS.filter(r => runTab === 'all' || r.status === runTab);
  setHTML($('#rList'), list.map(runRow).join('') || `<div class="pn"><p style="margin:0;color:var(--mu)">Nothing here right now.</p></div>`);
}

/* ---------- agents ---------- */
let selAgent = null;
function drawAgents() {
  const v = $('#vAgents');
  v.innerHTML = `<div class="wrap"><span class="lab">${w('kAgents')}</span><h1 class="big" style="margin:8px 0 6px">${w('hAgents')}</h1><p class="sub">Each agent does one kind of work. Turn one off and AlterX plans without it. A stronger model costs more and makes fewer mistakes.</p>
    ${[['On the team', true], [tpl().game >= 3 ? 'Recruit more' : 'More agents you can add', false]].map(([h, on]) => { const L = Object.entries(AG).filter(([, a]) => !!a.on === on); return L.length ? `<div class="secth" style="margin:${on ? 0 : 30}px 0 12px"><span class="lab">${h} · ${L.length}</span></div><div class="agrid">${L.map(([n, a]) => `<div class="pn agent ${a.on ? '' : 'off'} ${selAgent === n ? 'sel' : ''}" style="--c:${a.c}" data-ag="${esc(n)}">
      ${tpl().game >= 3 ? `<span class="lv">Lv ${agLevel(a)}</span>` : ''}<div class="port">${av(n)}</div><h3>${esc(n)}</h3><p class="kind">${esc(BOTS[n]?.kind || 'Agent')}</p><p class="role">${esc(a.role)}</p>
      <div class="stat"><span>Speed</span>${seg(a.speed, a.c)}</div><div class="stat"><span>Care</span>${seg(a.care + (a.model === 'strong' ? 0 : 0), a.c)}</div><div class="stat"><span>Thrift</span>${seg(a.model === 'strong' ? Math.max(1, a.thrift - 2) : a.thrift, a.c)}</div>
      <div class="onoff"><div class="opts">${['core', 'strong'].map(m => `<button class="opt ${a.model === m ? 'on' : ''}" data-model="${m}" style="padding:4px 10px;font-size:13px">${m}</button>`).join('')}</div>${a.on ? `<button class="tg on" data-on aria-label="On the team"></button>` : `<button class="btn sm go" data-on>Add to team</button>`}</div></div>`).join('')}</div>` : ''; }).join('')}
    <div id="agD" style="margin-top:22px"></div></div>`;
  v.onclick = e => {
    const card = e.target.closest('[data-ag]'); if (!card) return; const n = card.dataset.ag, a = AG[n];
    if (e.target.closest('[data-on]')) { a.on = !a.on; saveAG(); if (a.on) { const pt = card.querySelector('.port'); burst(pt, a.c, 18); } snd(a.on ? 'yes' : 'no'); toast(`${n} is ${a.on ? 'on' : 'off'} the team. ${a.on ? 'AlterX can plan with it again.' : 'New plans will not use it.'}`); return drawAgents(); }
    const m = e.target.closest('[data-model]'); if (m) { a.model = m.dataset.model; saveAG(); snd('tick'); toast(`${n} now uses the ${a.model} model`); return drawAgents(); }
    selAgent = selAgent === n ? null : n; snd('nav'); drawAgents(); if (selAgent) $('#agD').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  if (selAgent) {
    const a = AG[selAgent], jobs = []; RUNS.forEach(r => r.st.forEach(s => { if (s.agent === selAgent && s.p >= 100) jobs.push({ r, s }); }));
    const avg = jobs.length ? jobs.reduce((x, j) => x + j.s.act, 0) / jobs.length : 0;
    $('#agD').innerHTML = `<div class="pn" style="--c:${a.c};border-color:${a.c}"><div class="grid2" style="grid-template-columns:auto 1fr;align-items:center"><div class="avw" style="width:96px;height:96px">${av(selAgent).replace('class="av"', 'class="av" style="width:72px;height:72px"')}</div>
      <div><h2 class="h">${esc(selAgent)}${tpl().game >= 3 ? ' · level ' + agLevel(a) : ''}</h2><p style="margin:6px 0 0;color:var(--mu)">${esc(a.role)} ${a.runs} runs so far. Uses the ${a.model} model. Average stage cost ${money(avg)}.</p></div></div>
      ${!tpl().ini && BOTS[selAgent] ? `<div class="lab" style="margin-top:20px">Moods · how ${esc(selAgent)} shows what it is doing</div><div class="moods">${[['idle', 'Ready'], ['work', 'Working'], ['wait', 'Needs you'], ['happy', 'Done'], ['sad', 'Stopped'], ['blink', 'Blink']].map(([m, l]) => `<div><img data-bot="${esc(selAgent)}" data-mood="${m}" src="${avatar(selAgent, a.c, m)}" alt=""><span>${l}</span></div>`).join('')}</div>` : ''}<div class="lab" style="margin-top:20px">Recent stages</div><ul class="log" style="margin-top:8px">${jobs.slice(0, 6).map(j => `<li><time>#${j.r.id}</time><span>${esc(j.s.name)} · ${esc(j.r.title)}</span><span class="amt">${money(j.s.act)}</span></li>`).join('') || '<li><span class="mu">No cleared stages yet.</span></li>'}</ul></div>`;
  }
}

/* ---------- workflows ---------- */
let editing = null;
const pipe = f => `<div class="pipe">${f.stages.map((s, i) => `${i ? '<span class="arrow">▸</span>' : ''}<div class="node ${s.asks ? 'ask' : ''}"><b>${esc(s.name)}</b><span>${av(s.agent)}${esc(s.agent)} · ${money(s.est)}</span></div>`).join('')}</div>`;
function drawFlows() {
  const v = $('#vFlows');
  if (editing) return drawEditor();
  v.innerHTML = `<div class="wrap"><span class="lab">${w('kFlows')}</span><h1 class="big" style="margin:8px 0 6px">Workflows</h1><p class="sub">A workflow is the order AlterX works in. Pick one when you ask for something, or let AlterX choose. Stages outlined in mint are ${w('gates')}: they ask you before they act.</p>
    <div class="row" style="margin-bottom:22px"><button class="btn hi" id="wfNew">New workflow</button></div>
    <div class="wfg">${FLOWS.map(f => `<div class="pn wf"><div class="wfh"><h2 class="h">${esc(f.name)}</h2><span class="lab">${plural(f.stages.length, 'stage')} · ${plural(agentsIn(f.stages).length, 'agent')} · about ${money(flowCost(f))}</span></div><p>${esc(f.desc)}</p>${pipe(f)}
      <div class="wff"><span style="font-size:13.5px;color:var(--mu)">${plural(f.stages.filter(s => s.asks).length, w('gate'))}</span><div class="row"><button class="btn sm" data-ed="${esc(f.id)}">Edit</button><button class="btn sm ink" data-runflow="${esc(f.id)}">Run it</button><button class="btn sm bad ic-only" data-delflow="${esc(f.id)}" title="Delete this workflow" aria-label="Delete ${esc(f.name)}">${icon('trash')}</button></div></div></div>`).join('')}</div></div>`;
  $('#wfNew').onclick = () => { editing = { id: 'new-' + Date.now(), name: 'My workflow', desc: 'When to use it.', stages: [{ name: 'Build', agent: 'dev-1', est: .3 }, { name: 'Test', agent: 'dev-2', est: .2 }, { name: 'Review', agent: 'verifier', est: .1, asks: true }], isNew: true }; drawEditor(); };
  $$('[data-ed]', v).forEach(b => b.onclick = () => { editing = JSON.parse(JSON.stringify(FLOWS.find(f => f.id === b.dataset.ed))); drawEditor(); });
  $$('[data-runflow]', v).forEach(b => b.onclick = () => runFlow(FLOWS.find(f => f.id === b.dataset.runflow)));
  $$('[data-delflow]', v).forEach(b => b.onclick = () => {
    if (FLOWS.length < 2) { shake(b.closest('.wf')); return toast('Keep at least one workflow'); }
    const k = FLOWS.findIndex(f => f.id === b.dataset.delflow), f = FLOWS[k], card = b.closest('.wf'); if (card && !calm()) card.classList.add('gone');
    setTimeout(() => { FLOWS.splice(k, 1); saveFlows(); snd('no'); drawFlows(); toast(`“${esc(f.name)}” deleted`, 'Undo', () => { FLOWS.splice(k, 0, f); saveFlows(); snd('yes'); drawFlows(); }, 6000); }, card && !calm() ? 260 : 0);
  });
}
function drawEditor() {
  const f = editing, cost = flowCost(f), over = cost > S.cap, names = Object.keys(AG);
  $('#vFlows').innerHTML = `<div class="wrap narrow"><span class="lab">Workflow editor</span><h1 class="big" style="margin:8px 0 22px">${f.isNew ? 'New workflow' : 'Edit workflow'}</h1>
    <div class="pn"><div class="fld"><span class="lab">Name</span><input class="inp" id="fN" value="${esc(f.name)}"></div><div class="fld"><span class="lab">When to use it</span><input class="inp" id="fD" value="${esc(f.desc)}"></div>
    <span class="lab">Stages</span><div id="sts" style="margin-top:6px">${f.stages.map((s, i) => `<div class="st" data-i="${i}"><span class="n">${pad(i + 1, 2)}</span><input data-k="name" value="${esc(s.name)}" aria-label="Stage name"><select data-k="agent" aria-label="Agent">${names.concat(names.includes(s.agent) ? [] : [s.agent]).map(a => `<option ${a === s.agent ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select><input data-k="est" type="number" min="0" step="0.05" value="${(+s.est).toFixed(2)}" aria-label="Estimated cost"><label><button class="tg ${s.asks ? 'on' : ''}" data-k="asks" aria-label="Asks first"></button>${w('gate')}</label><span class="ic"><button data-m="-1" title="Move up">▲</button><button data-m="1" title="Move down">▼</button><button data-x title="Remove">✕</button></span></div>`).join('')}</div>
    <div class="row" style="margin-top:12px"><button class="btn sm" id="addSt">Add a stage</button></div>
    <div class="tot"><p style="margin:0;font:500 18px/1.4 var(--f);color:var(--ink)">${plural(f.stages.length, 'stage')}, ${plural(agentsIn(f.stages).length, 'agent')}, about <span class="${over ? 'hl' : 'u'}">${money(cost)}</span>${over ? `, over your ${money(S.cap)} limit` : ''}.</p>
    <div class="row"><button class="btn sm" id="cancelEd">Cancel</button>${f.isNew ? '' : '<button class="btn sm bad" id="delEd">Delete</button>'}<button class="btn sm hi" id="saveEd">Save workflow</button></div></div></div>
    <div class="secth"><span class="lab">Preview</span></div><div class="pn">${pipe(f)}</div></div>`;
  $('#fN').oninput = e => f.name = e.target.value; $('#fD').oninput = e => f.desc = e.target.value;
  $$('#sts .st').forEach(row => {
    const s = f.stages[+row.dataset.i];
    $$('[data-k]', row).forEach(inp => { const k = inp.dataset.k; if (k === 'asks') inp.onclick = () => { s.asks = !s.asks; snd('tick'); drawEditor(); }; else inp.onchange = () => { s[k] = k === 'est' ? Math.max(0, +inp.value || 0) : inp.value; drawEditor(); }; });
    $$('[data-m]', row).forEach(b => b.onclick = () => { const i = +row.dataset.i, j = i + +b.dataset.m; if (j < 0 || j >= f.stages.length) return; [f.stages[i], f.stages[j]] = [f.stages[j], f.stages[i]]; snd('tick'); drawEditor(); });
    row.querySelector('[data-x]').onclick = () => { if (f.stages.length > 1) { f.stages.splice(+row.dataset.i, 1); drawEditor(); } else toast('A workflow needs at least one stage'); };
  });
  $('#addSt').onclick = () => { f.stages.push({ name: 'New stage', agent: 'dev-1', est: .1 }); snd('tick'); drawEditor(); };
  $('#cancelEd').onclick = () => { editing = null; drawFlows(); };
  if ($('#delEd')) $('#delEd').onclick = () => { FLOWS.splice(FLOWS.findIndex(x => x.id === f.id), 1); saveFlows(); editing = null; drawFlows(); toast('Workflow deleted'); };
  $('#saveEd').onclick = () => { const clean = { id: f.isNew ? (f.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'flow') + '-' + Date.now().toString(36) : f.id, name: f.name.trim() || 'Untitled', desc: f.desc, stages: f.stages }; const i = FLOWS.findIndex(x => x.id === f.id); if (i >= 0) FLOWS[i] = clean; else FLOWS.push(clean); saveFlows(); editing = null; drawFlows(); snd('yes'); toast('Workflow saved'); };
}

/* ---------- scoreboard ---------- */
function drawScore() {
  const done = RUNS.filter(r => r.status === 'done'), spent = RUNS.reduce((a, r) => a + spentOf(r), 0), saved = done.reduce((a, r) => a + Math.max(0, r.cap - spentOf(r)), 0), appr = RUNS.reduce((a, r) => a + r.approvals, 0), retries = RUNS.reduce((a, r) => a + r.retries, 0);
  const D = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], today = (new Date().getDay() + 6) % 7;
  const per = Array(7).fill(0); RUNS.forEach(r => { const d = (today - (r.day || 0) + 7) % 7; per[d] += spentOf(r); }); per[(today + 1) % 7] += 1.9; per[(today + 3) % 7] += 2.4;
  const B = 22, unit = Math.max(.25, Math.ceil(Math.max(...per) / B * 4) / 4);
  const high = done.slice().sort((a, b) => (b.cap - spentOf(b)) - (a.cap - spentOf(a))).slice(0, 6);
  let streak = 0; for (const r of done) { if (r.retries) break; streak++; }
  const BADGES = [['star', '#35EFC0', 'First clear', 'Finish a run', done.length > 0], ['bolt', '#7CC7FF', 'Clean streak', `${streak} runs in a row without a retry`, streak >= 2], ['coin', '#35EFC0', 'Penny wise', 'A run under $0.50', done.some(r => spentOf(r) < .5)], ['key', '#FF9BD2', 'Gatekeeper', `${appr} of 10 gates answered`, appr >= 10], ['shield', '#FFB547', 'Locked down', 'Put security on the team', AG.security.on], ['moon', '#B9A7FF', 'Night shift', 'A run clears after 22:00', false]];
  $('#vScore').innerHTML = `<div class="wrap"><span class="lab">${w('kScore')}</span><h1 class="big" style="margin:8px 0 6px">${w('Score')}</h1><p class="sub">${tpl().game >= 3 ? 'Your week in numbers. A run scores the cents it saved under its limit, times ten.' : 'Your week in numbers: what was spent, what finished, and which runs came in furthest under their limits.'}</p>
    <div class="stats4"><div class="pn"><span class="lab">Spent</span><div class="k">${money(spent)}</div><small>across ${RUNS.length} runs</small></div><div class="pn"><span class="lab">${tpl().game >= 3 ? 'Cleared' : 'Finished'}</span><div class="k">${done.length}</div><small>${RUNS.filter(r => r.status === 'stop').length} stopped</small></div><div class="pn"><span class="lab">${w('Gates')}</span><div class="k">${appr}</div><small>answered by you</small></div><div class="pn"><span class="lab">Saved</span><div class="k">${money(saved)}</div><small>under limits</small></div></div>
    <div class="grid2" style="margin-top:20px"><div class="pn"><div class="row"><span class="lab">Spend by day</span><span class="sp"></span><span class="lab">1 block = ${money(unit)}</span></div>
      <div class="chart" role="img" aria-label="Spend for each day this week">${per.map((v, d) => { const f = Math.round(v / unit); return `<div class="col ${d === today ? 'today' : ''}" title="${D[d]}: ${money(v)}"><span class="v">${money(v)}</span>${Array.from({ length: B }, (_, k) => `<i class="${k < f ? 'f' : ''}"></i>`).join('')}</div>`; }).join('')}</div>
      <div class="days">${D.map((d, k) => `<span style="${k === today ? 'color:var(--go)' : ''}">${d}</span>`).join('')}</div></div>
      <div class="pn"><span class="lab">Best runs</span><table class="hs" style="margin-top:10px"><thead><tr><th>#</th><th>Run</th><th style="text-align:right">${tpl().game >= 3 ? 'Score' : 'Saved'}</th></tr></thead><tbody>${high.map((r, k) => `<tr data-open="${r.id}"><td>${k + 1}</td><td>${esc(r.title)}<div style="font-size:12.5px;color:var(--mu)">#${r.id} · ${money(spentOf(r))}${r.retries ? ' · 1 retry' : ''}</div></td><td class="r px" style="font-size:13px;color:var(--ink)">${tpl().game >= 3 ? String(Math.round((r.cap - spentOf(r)) * 100) * 10).padStart(6, '0') : money(r.cap - spentOf(r))}</td></tr>`).join('')}</tbody></table></div></div>
    ${tpl().badges ? `<div class="secth"><span class="lab">Badges · ${BADGES.filter(b => b[4]).length} of ${BADGES.length}</span></div>
    <div class="badges">${BADGES.map(([ic, c, n, d, ok]) => `<div class="bdg ${ok ? '' : 'lock'}"><img class="av" src="${bmURL(ic, ok ? c : '#5A5A5A')}" style="width:36px;height:36px" alt=""><div><b>${n}</b><span>${d}</span></div></div>`).join('')}</div>` : ''}</div>`;
}

/* ---------- settings ---------- */
const ACC = [['#35EFC0', 'Mint'], ['#FF9BD2', 'Pink'], ['#C6F432', 'Lime'], ['#FFB547', 'Orange'], ['#B9A7FF', 'Lilac'], ['#7CC7FF', 'Sky']];
const FONTS = ['Silkscreen', 'Pixelify Sans', 'Tiny5', 'Jersey 10'];
const KEYS = () => [['N', 'New request'], ['H', 'Home'], ['R', 'Runs'], ['T', 'Agents'], ['W', 'Workflows'], ['S', w('Score')], [',', 'Settings'], ['G', 'Guide'], ['P', 'Templates'], ['A', `Approve the open ${w('gate')}`], ['B', `Reject the open ${w('gate')}`], ['M', 'Sound on or off'], ['Ctrl K', 'Search and commands'], ['?', 'This list'], ['Esc', 'Close']];
/* hold to confirm: for the one thing that cannot be undone */
function holdBtn(b, ms, done) {
  if (!b) return; let tm = null;
  const start = e => { if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return; if (e.repeat) return; e.preventDefault(); b.classList.add('holding'); b.style.setProperty('--hold', ms + 'ms'); snd('tick');
    tm = setTimeout(() => { b.classList.remove('holding'); b.classList.add('held'); burst(b, '#FF7A6B', 18); done(); }, ms); };
  const stop = () => { if (tm) { clearTimeout(tm); tm = null; } if (b.classList.contains('holding')) { b.classList.remove('holding'); shake(b); toast('Keep holding to confirm'); } };
  b.addEventListener('pointerdown', start); b.addEventListener('keydown', start);
  ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur'].forEach(n => b.addEventListener(n, stop));
}
function drawSettings() {
  const opt = (k, vals, fmt = v => v) => `<div class="opts">${vals.map(v => `<button class="opt ${S[k] === v ? 'on' : ''}" data-s="${k}" data-v='${JSON.stringify(v)}'>${esc(fmt(v))}</button>`).join('')}</div>`;
  const tg = k => `<button class="tg ${S[k] ? 'on' : ''}" data-tg="${k}" aria-label="${k}"></button>`;
  const lvl = { 1: 'any change to code', 2: 'installs, config or paid APIs', 3: 'deploys, deletes or secrets' }[S.ask];
  $('#vSettings').innerHTML = `<div class="wrap"><span class="lab">${w('kSet')}</span><h1 class="big" style="margin:8px 0 26px">Settings</h1><div class="set">
    <nav class="setnav">${[['tpl', 'Template'], ['look', 'Look'], ['sound', 'Sound'], ['limits', 'Limits'], ['team', 'Team'], ['keys', 'Controls'], ['data', 'Data']].map(([k, l], i) => `<button data-sec="${k}" class="${i ? '' : 'on'}">${l}</button>`).join('')}</nav><div>
    <section class="pn sgroup" id="sec-tpl"><span class="lab">Template</span><p style="margin:8px 0 14px;color:var(--mu)">The same app in four moods, from a full game to a plain work tool. Colours never change: only the fonts, shapes and words do. Pick your accent colour under Look.</p><div class="tpgrid">${tplCards()}</div></section>
    <section class="pn sgroup" id="sec-look"><span class="lab">Look</span>
      <div class="srow"><div><b>Accent</b><small>Used for highlights, the nav and progress.</small></div><div class="row">${ACC.map(([c, n]) => `<button class="sw ${S.accent === c ? 'on' : ''}" style="background:${c}" data-acc="${c}" title="${n}" aria-label="${n}"></button>`).join('')}</div></div>
      ${tpl().game >= 2 ? `<div class="srow stack"><div><b>Pixel font</b><small>For headings and labels. Everything else stays in Chillax.</small></div>${opt('font', FONTS)}<div class="fontprev">${w('Level')} 0042 · your turn</div></div>` : `<div class="srow"><div><b>Fonts</b><small>${tpl().name} uses Chillax for everything. Switch to Arcade or Studio for pixel headings.</small></div></div>`}
      <div class="srow"><div><b>CRT scanlines</b><small>Faint lines like an old screen.</small></div>${tg('crt')}</div>
      <div class="srow"><div><b>Reduce motion</b><small>Stops bobbing sprites and blinking.</small></div>${tg('still')}</div>
      <div class="srow"><div><b>Compact</b><small>Smaller text and spacing.</small></div>${tg('compact')}</div></section>
    <section class="pn sgroup" id="sec-sound"><span class="lab">Sound</span>
      <div class="srow"><div><b>8-bit sounds</b><small>A blip when a stage clears, a two-tone call at a gate, a jingle at the end.</small></div>${tg('sound')}</div>
      <div class="srow"><div><b>Volume</b></div><div class="row"><input type="range" min="0" max="1" step="0.1" value="${S.vol}" id="vol"><button class="btn sm" id="testSnd">Test</button></div></div></section>
    <section class="pn sgroup" id="sec-limits"><span class="lab">Limits</span>
      <p style="font:500 20px/1.45 var(--f);color:var(--ink);margin:6px 0 10px">Every run stops at <span class="u">${money(S.cap)}</span>, asks you before <span class="hl">${lvl}</span>, tries <span class="u">${plural(S.tries, 'time')}</span> before asking a person, and tells you <span class="u">${esc(S.notify)}</span>.</p>
      <div class="srow"><div><b>Stop each run at</b></div>${opt('cap', [2, 5, 10, 25], money)}</div>
      <div class="srow"><div><b>Ask me before</b></div>${opt('ask', [1, 2, 3], v => ({ 1: 'Any change', 2: 'Installs', 3: 'Deploys only' })[v])}</div>
      <div class="srow"><div><b>Tries before a person</b></div>${opt('tries', [1, 2, 3, 5])}</div>
      <div class="srow"><div><b>Tell me</b></div>${opt('notify', ['right away', 'once an hour', 'in a daily summary'])}</div>
      <div class="srow"><div><b>Game speed</b><small>How fast the demo runs play.</small></div>${opt('pace', [.5, 1, 2], v => v + '×')}</div></section>
    <section class="pn sgroup" id="sec-team"><span class="lab">Team</span>
      <div class="srow"><div><b>Default model for new agents</b><small>Strong costs about 40% more and retries less.</small></div>${opt('model', ['core', 'strong'])}</div>
      <div class="srow"><div><b>Agents on the team</b><small>${Object.values(AG).filter(a => a.on).length} of ${Object.keys(AG).length}</small></div><button class="btn sm" data-go="agents">Open Agents</button></div></section>
    <section class="pn sgroup" id="sec-keys"><span class="lab">Controls</span><div class="keys" style="margin-top:8px">${KEYS().map(([k, l]) => `<div><span>${l}</span><span>${k.split(' ').map(x => `<kbd>${esc(x)}</kbd>`).join(' ')}</span></div>`).join('')}</div></section>
    <section class="pn sgroup" id="sec-data"><span class="lab">Data</span>
      <div class="srow"><div><b>Intro screen</b><small>Show “press start” when the app opens.</small></div>${tg('intro')}</div>
      <div class="srow"><div><b>Play the intro now</b></div><button class="btn sm" id="replay">Play</button></div>
      <div class="srow"><div><b>Reset everything</b><small>Settings, team and workflows go back to the defaults.</small></div><button class="btn sm bad hold" id="reset"><span class="fill"></span><span class="lbl">Hold to reset</span></button></div></section>
    </div></div></div>`;
  const v = $('#vSettings');
  v.onclick = e => {
    const t = e.target;
    const sec = t.closest('[data-sec]'); if (sec) { $$('.setnav button').forEach(b => b.classList.toggle('on', b === sec)); $('#sec-' + sec.dataset.sec).scrollIntoView({ behavior: S.still ? 'auto' : 'smooth', block: 'start' }); snd('tick'); return; }
    const o = t.closest('[data-s]'); if (o) { S[o.dataset.s] = JSON.parse(o.dataset.v); return commit(); }
    const g = t.closest('[data-tg]'); if (g) { S[g.dataset.tg] = !S[g.dataset.tg]; return commit(); }
    const a = t.closest('[data-acc]'); if (a) { S.accent = a.dataset.acc; return commit(); }
    const tp = t.closest('[data-tpl]'); if (tp) { setTpl(tp.dataset.tpl); return; }
    if (t.id === 'testSnd') { const s = S.sound; S.sound = true; snd('done'); S.sound = s; }
    if (t.id === 'replay') boot(true);
    if (t.closest('#reset')) return;
  };
  $('#vol').oninput = e => { S.vol = +e.target.value; saveS(); }; $('#vol').onchange = () => snd('coin');
  function commit() { saveS(); applyS(); snd('tick'); const y = v.scrollTop; drawSettings(); v.scrollTop = y; $('#limH') && ($('#limH').textContent = `Limit ${money(S.cap)}`); }
  holdBtn($('#reset'), 1200, () => { try { ['set', 'agents', 'flows'].forEach(k => localStorage.removeItem('axa-' + k)); } catch (e) {} toast('Everything is back to the start'); setTimeout(() => location.reload(), 700); });
}

/* ---------- chats ---------- */
const chats = []; const runCards = [];
function drawHist() {
  setHTML($('#hist'), chats.slice().reverse().map(c => `<div class="hrow ${cur === c ? 'on' : ''}"><button data-c="${c.id}">${esc(c.title)}</button><button class="del" data-delchat="${c.id}" title="Delete this chat" aria-label="Delete chat">${icon('trash')}</button></div>`).join('') || '<p>Your chats will appear here.</p>');
}
function delChat(id) {
  const k = chats.findIndex(c => c.id === id); if (k < 0) return; const c = chats[k]; chats.splice(k, 1); snd('no');
  const wasOpen = cur === c; if (wasOpen) { cur = null; go('home'); } drawHist();
  toast('Chat deleted', 'Undo', () => { chats.splice(k, 0, c); snd('yes'); if (wasOpen) openChat(c); else drawHist(); }, 6000);
}
$('#hist').onclick = e => { if (e.target.closest('[data-delchat]')) return; const b = e.target.closest('[data-c]'); if (b) openChat(chats.find(c => c.id === b.dataset.c)); };
function newChat(t) { const c = { id: 'c' + Date.now() + Math.floor(Math.random() * 1e4), title: t.length > 46 ? t.slice(0, 44) + '…' : t, msgs: [], nodes: [] }; chats.push(c); return c; }
function openChat(c) { go('chat'); cur = c; $('#topT').textContent = 'Chat'; $('#topS').textContent = c.title; $('#chat').replaceChildren(...c.nodes); drawHist(); scrollEnd(); setTimeout(() => $('#inC').focus(), 20); }
function startChat(t) { const c = newChat(t); openChat(c); send(t); }
function scrollEnd() { const v = $('#vChat'); requestAnimationFrame(() => v.scrollTop = v.scrollHeight); }
function addNode(n, c = cur) { c.nodes.push(n); if (cur === c && view === 'chat') { $('#chat').appendChild(n); scrollEnd(); } return n; }
function userMsg(t, c = cur) { const m = document.createElement('div'); m.className = 'msg me'; const b = document.createElement('div'); b.className = 'bub'; b.textContent = t; m.appendChild(b); return addNode(m, c); }
function aiMsg(c = cur) { const m = document.createElement('div'); m.className = 'msg ai'; m.innerHTML = `<img class="av" src="${MARKPX}" alt="" style="width:34px;height:34px"><div><div class="txt"><span class="think"><i></i><i></i><i></i></span></div><div class="extra"></div></div>`; addNode(m, c); return { el: m, txt: m.querySelector('.txt'), extra: m.querySelector('.extra') }; }
function md(s) {
  const inline = t => t.replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  let out = '', list = null;
  for (const l of esc(s).split('\n')) {
    const ul = l.match(/^\s*[-*•]\s+(.*)/), ol = l.match(/^\s*\d+[.)]\s+(.*)/);
    if (ul || ol) { const t = ul ? 'ul' : 'ol'; if (list !== t) { if (list) out += `</${list}>`; out += `<${t}>`; list = t; } out += `<li>${inline((ul || ol)[1])}</li>`; continue; }
    if (list) { out += `</${list}>`; list = null; }
    if (l.trim()) out += `<p>${inline(l.replace(/^#+\s*/, ''))}</p>`;
  }
  return out + (list ? `</${list}>` : '');
}
function planCard(host, plan, chat) {
  const st = (plan.stages || []).slice(0, 8).map(s => ({ name: String(s.name || 'Stage').slice(0, 28), agent: AG[s.agent] ? s.agent : (s.agent && /deploy/i.test(s.agent) ? 'deploy' : /verif|review|check/i.test(s.agent || '') ? 'verifier' : /doc/i.test(s.agent || '') ? 'docs' : 'dev-1'), est: +s.est || .1, asks: !!s.asks }));
  const sum = st.reduce((a, s) => a + s.est, 0), lo = +plan.cost_low || sum * .85, hi = Math.max(+plan.cost_high || sum * 1.3, lo);
  const c = document.createElement('div'); c.className = 'pn card';
  c.innerHTML = `<div class="meta"><span class="lab">Plan · ${esc(plan.title)}</span><span class="lab">not started</span></div>
    <p class="cs">${plural(st.length, 'stage')} and ${plural(agentsIn(st).length, 'agent')}. It should cost <span class="u">${money(lo)} to ${money(hi)}</span>, ${hi > S.cap ? `<span class="hl">over your ${money(S.cap)} limit</span>` : `inside your ${money(S.cap)} limit`}.${st.some(s => s.asks) ? ` ${plural(st.filter(s => s.asks).length, 'gate')} will ask you first.` : ''}</p>
    <div class="mini">${st.map((s, i) => `<div class="mt ${s.asks ? 'ask' : ''}"><b>${esc(s.name)}</b><span>${esc(s.agent)} · ${money(s.est)}</span></div>`).join('')}</div>
    <div class="row" style="margin-top:14px"><button class="btn hi go1">Start the run <kbd>▶</kbd></button><button class="btn ch">Change the plan</button></div>`;
  host.appendChild(c); scrollEnd();
  c.querySelector('.go1').onclick = () => {
    const r = mkRun({ title: plan.title, flow: plan.flow || 'Planned in chat', st, chat: chat.id });
    if (plan.approval && plan.approval.action) r.nextGate = { level: Math.max(2, S.ask), action: plan.approval.action, reason: plan.approval.reason || 'It can be undone.', rec: `#${r.id}-1${String(Math.floor(Math.random() * 90) + 10)}` };
    ev(r, `Run started from ${plan.flow ? 'the ' + plan.flow + ' workflow' : 'a plan made in chat'}.`); snd('start');
    c.querySelector('.row').innerHTML = `<p style="margin:0;font-size:13.5px;color:var(--mu)">Started as run ${r.id}.</p>`; c.querySelector('.meta .lab:last-child').textContent = 'started';
    runMsg(r, chat);
  };
  c.querySelector('.ch').onclick = () => { const t = $('#inC'); t.value = 'Change the plan: '; t.focus(); t.dispatchEvent(new Event('input')); };
}
function runMsg(r, chat) {
  const m = aiMsg(chat); m.txt.innerHTML = md(`Run ${r.id} has started. I will keep this card true while it runs, and the ${w('map')} has the full picture.`);
  const el = document.createElement('div'); el.className = 'pn card'; m.extra.appendChild(el);
  const rc = { el, draw: () => setHTML(el, `<div class="meta"><span class="lab">Run ${r.id} · ${esc(r.title)}</span>${tag(r)}</div><p class="cs">${sentence(r)}</p>
    <div class="mini">${r.st.map((s, k) => `<div class="mt ${s.p >= 100 ? 'd' : k === r.i ? (r.status === 'wait' ? 'w' : r.status === 'run' ? 'r' : '') : ''}"><b>${esc(s.name)}</b><span>${k === r.i && r.status === 'wait' ? 'your turn' : s.act ? money(s.act) : esc(s.agent)}</span></div>`).join('')}</div>
    ${r.status === 'wait' && r.gate ? `<div style="border-top:2px solid var(--ln);margin-top:12px;padding-top:14px"><span class="lab">${w('Gate')} · ${tpl().game >= 3 ? 'Level' : 'risk level'} ${r.gate.level}</span><p style="font:500 18px/1.4 var(--f);color:var(--ink);margin:8px 0 4px">${esc(r.gate.action)}.</p><p style="margin:0;font-size:14px">${esc(r.gate.reason)}</p></div>` : ''}
    <div class="row" style="margin-top:14px">${r.status === 'wait' ? `<button class="btn go" data-act="yes" data-run="${r.id}">Approve <kbd>A</kbd></button><button class="btn" data-act="no" data-run="${r.id}">Reject <kbd>B</kbd></button>` : ''}<button class="btn ${r.status === 'wait' ? '' : 'ink'}" data-open="${r.id}">Open the ${w('map')}</button></div>`) };
  runCards.push(rc); rc.draw();
}
function finishMsg(r) { const chat = chats.find(c => c.id === r.chat); if (!chat) return; const f = aiMsg(chat); f.txt.innerHTML = md(`Run ${r.id} is ${verbOf(r)}. It spent ${money(spentOf(r))} of ${money(r.cap)}${r.retries ? ', with one retry' : ''}. The full record is saved.`); }
function runFlow(f, ask) {
  const c = newChat(ask || 'Run the ' + f.name + ' workflow'); openChat(c); userMsg(ask || `Run the ${f.name} workflow.`);
  const m = aiMsg(); m.txt.innerHTML = md(`Here is ${f.name} as a plan. Nothing runs until you start it.`); const cost = flowCost(f);
  planCard(m.extra, { title: ask ? ask.slice(0, 48) : f.name, stages: f.stages, cost_low: cost * .85, cost_high: cost * 1.3, flow: f.name }, c);
  c.msgs.push({ role: 'user', content: ask || 'Run the ' + f.name + ' workflow' }, { role: 'assistant', content: 'I proposed the ' + f.name + ' workflow as a plan.' });
}
function chatAbout(r) {
  const c = newChat('About run ' + r.id); openChat(c); userMsg(`Tell me about run ${r.id}.`);
  const m = aiMsg(); const s = sentence(r).replace(/<[^>]+>/g, '');
  const extra = r.status === 'stop' ? ` The last record says: ${r.events[0]?.txt || ''} Retry it on the strong model from the ${w('map')}, or ask me to change the plan.` : r.status === 'wait' ? ` The ${w('gate')}: ${r.gate.action}. ${r.gate.reason}` : '';
  m.txt.innerHTML = md(s + extra); c.msgs.push({ role: 'user', content: 'Tell me about run ' + r.id }, { role: 'assistant', content: s + extra });
}

/* ---------- AI ---------- */
let sample = null, busy = false, pending = [];
const brief = () => `You are AlterX, the governed layer between what a person wants built and the AI agents that build it. You talk to the person in a chat, like a calm, senior engineering lead. ${tpl().game >= 3 ? 'The app looks like an arcade game (runs are "levels", approvals are "gates"), but your voice stays plain.' : 'Call approvals "approvals" and runs "runs".'}

Voice: plain words, short sentences, exact numbers ("7 tasks, 3 agents", never "a few"). Calm when things fail. No emoji, no exclamation marks, never say you are "thinking" or "magic". Never pitch yourself as replacing people. Keep replies short: usually 2 to 5 sentences.

What you can do:
- When the person asks for something to be built, changed, fixed or tested, call propose_plan with a concrete plan (3 to 6 stages; agents from: ${Object.keys(AG).filter(n => AG[n].on).join(', ')}; a cost in dollars per stage; total usually $0.40 to $3.00). You may base it on one of their workflows. Mark asks:true on a stage that would install a package, change config, call a paid API or deploy. Then reply in one or two sentences; do not repeat the stages in text.
- When they ask about runs, costs, agents, workflows, limits or a failure, call get_workspace first and answer from it.
- If the request is unclear, ask one short question instead of guessing.

Limits: each run stops at ${money(S.cap)}, asks first at Level ${S.ask} and above, retries ${S.tries} times before asking a person.`;
const tools = () => [
  { name: 'get_workspace', description: 'Returns runs (state, spend, gates, failures), agents, workflows and limits.', inputSchema: { type: 'object', properties: {} },
    execute: () => ({ workspace: 'billing-service', limits: { cap_usd: S.cap, asks_at_level: S.ask, tries: S.tries }, runs: RUNS.map(r => ({ id: r.id, title: r.title, state: r.status, doing: verbOf(r), spent_usd: +spentOf(r).toFixed(2), limit_usd: r.cap, stages_cleared: passedOf(r) + ' of ' + r.st.length, retries: r.retries, gate: r.gate ? r.gate.action : undefined, stop_reason: r.why || undefined })), agents: Object.entries(AG).map(([n, a]) => ({ name: n, role: a.role, on_team: a.on, model: a.model })), workflows: FLOWS.map(f => ({ name: f.name, use: f.desc, stages: f.stages.map(s => s.name + (s.asks ? ' (gate)' : '')).join(' → ') })) }) },
  { name: 'propose_plan', description: 'Shows the person a plan card with stages, agents and cost before anything runs. They press Start to run it.',
    inputSchema: { type: 'object', required: ['title', 'stages', 'cost_low', 'cost_high'], properties: { title: { type: 'string', description: 'Short name of the job, under 50 characters' }, stages: { type: 'array', minItems: 2, maxItems: 7, items: { type: 'object', required: ['name', 'agent', 'est'], properties: { name: { type: 'string', description: 'One to three words' }, agent: { type: 'string' }, est: { type: 'number', description: 'USD' }, asks: { type: 'boolean' } } } }, cost_low: { type: 'number' }, cost_high: { type: 'number' }, approval: { type: 'object', properties: { action: { type: 'string', description: 'Plain words, e.g. dev-1 wants to install the package “stripe”' }, reason: { type: 'string', description: 'What it changes, whether it can be undone, its cost' } } } } },
    execute: p => { if (!Array.isArray(p.stages) || !p.stages.length) throw new Error('A plan needs stages'); pending.push(p); return { shown: true }; } }
];
async function send(text) {
  if (busy) return toast('One moment, AlterX is still answering');
  const c = cur; busy = true; userMsg(text, c); c.msgs.push({ role: 'user', content: text });
  const m = aiMsg(c); pending = []; $('#sendC').disabled = true;
  try {
    if (!sample) throw { code: 'offline' };
    const input = c.msgs.map((x, k) => k === 0 ? { role: 'user', content: brief() + '\n\n---\nThe person says:\n' + x.content } : x);
    const r = await sample(input, { tools: tools(), cache: false, modelTier: 'default', onText: ({ text }) => { if (text) { m.txt.innerHTML = md(text); if (cur === c) scrollEnd(); } } });
    const out = (r && r.text || '').trim() || (pending.length ? 'Here is the plan. Nothing runs until you start it.' : 'Done.');
    m.txt.innerHTML = md(out); c.msgs.push({ role: 'assistant', content: out });
  } catch (e) {
    if (e && e.code === 'rate_limited') m.txt.innerHTML = md('I am being asked too often right now. Try again in a minute.');
    else { if (e && e.code === 'not_granted') { sample = null; setMode(); } const out = offline(text); m.txt.innerHTML = md(out); c.msgs.push({ role: 'assistant', content: out }); }
  }
  pending.forEach(p => planCard(m.extra, p, c)); snd('tick');
  busy = false; drawHist(); if (cur === c) scrollEnd();
}
function offline(t) {
  const s = t.toLowerCase();
  if (/0041|stop|fail|lint/.test(s)) return 'Run 0041 stopped because lint failed after 3 tries: twice on the core model, once on the strong one. AlterX asked a person instead of guessing. It spent $0.88 of $5.00. Open it from Runs to retry that stage on the strong model.';
  if (/cost|spend|week|budget|money|score/.test(s)) { const sp = RUNS.reduce((a, r) => a + spentOf(r), 0); return `This week AlterX spent ${money(sp)} across ${RUNS.length} runs. Run 0039 cost the most at $2.04. Nothing went over its limit. The Scoreboard has it by day.`; }
  if (/limit/.test(s)) return `Runs stop at ${money(S.cap)}, ask you at Level ${S.ask} and above, and try ${S.tries} times before asking a person. Change these in Settings.`;
  if (/agent|team|who/.test(s)) return 'Your team:\n' + Object.entries(AG).map(([n, a]) => `- ${n}: ${a.role} ${a.on ? '' : '(off the team)'}`).join('\n');
  if (/workflow|template/.test(s)) return 'You have ' + FLOWS.length + ' workflows:\n' + FLOWS.map(f => `- ${f.name}: ${f.stages.map(x => x.name).join(', ')}`).join('\n');
  if (/run|status|going/.test(s) && !/build|add|write|make|fix|create|ship/.test(s)) return RUNS.filter(r => r.status !== 'done').map(r => sentence(r).replace(/<[^>]+>/g, '')).join('\n');
  if (/build|add|write|make|fix|create|test|refactor|change|implement|ship|update|hotfix/.test(s)) {
    const f = FLOWS.find(x => x.id === (/test/.test(s) ? 'tests' : /hotfix|urgent|bug|ship/.test(s) ? 'hotfix' : /doc|changelog|readme/.test(s) ? 'docs' : 'standard')) || FLOWS[0]; const cost = flowCost(f);
    pending.push({ title: t.replace(/^(please|can you|could you)\s+/i, '').slice(0, 48), stages: f.stages, cost_low: cost * .85, cost_high: cost * 1.3, flow: f.name, approval: /stripe/.test(s) ? { action: 'dev-1 wants to install the package “stripe”', reason: 'It adds one dependency and can be undone. Cost: none.' } : undefined });
    return `Here is a plan based on your ${f.name} workflow. Nothing runs until you start it, and every gate will ask you first.`;
  }
  return 'Tell me what you want built, changed or checked, and I will show you a plan and its cost before anything runs.';
}
function setMode() { $('#mode').textContent = sample ? 'Live answers' : 'Demo answers · open on claude.ai for live answers'; }

/* ---------- composer ---------- */
function wire(ta, btn, fn) {
  const fit = () => { ta.style.height = 'auto'; ta.style.height = Math.min(220, ta.scrollHeight) + 'px'; btn.disabled = !ta.value.trim(); };
  const goSend = () => { if (!ta.value.trim()) return; const v = ta.value.trim(); ta.value = ''; fit(); fn(v); };
  ta.addEventListener('input', fit); ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); goSend(); } }); btn.onclick = goSend;
}
wire($('#inC'), $('#sendC'), v => send(v));

/* ---------- global clicks ---------- */
document.addEventListener('click', e => {
  const t = e.target;
  const a = t.closest('[data-act]'); if (a) { const r = RUNS.find(x => x.id === a.dataset.run); ({ yes: () => answer(r, true), no: () => answer(r, false), stop: () => stopRun(r), retry: () => retryRun(r), chat: () => chatAbout(r) })[a.dataset.act]?.(); return; }
  const dr = t.closest('[data-delrun]'); if (dr) { e.stopPropagation(); return delRun(dr.dataset.delrun); }
  const dc = t.closest('[data-delchat]'); if (dc) { e.stopPropagation(); return delChat(dc.dataset.delchat); }
  const o = t.closest('[data-open]'); if (o) return go('run', o.dataset.open);
  const g = t.closest('[data-go]'); if (g && !t.closest('#vAgents [data-ag]')) return go(g.dataset.go);
});
$('#newReq').onclick = () => go('home'); $('#brand').onclick = () => go('home');
$('#menu').onclick = () => document.body.classList.toggle('open');
$('#sndBtn').onclick = () => { S.sound = !S.sound; saveS(); applyS(); snd('coin'); toast(`Sound ${S.sound ? 'on' : 'off'}`); };
$('#helpBtn').onclick = () => openHelp();

/* ---------- command palette ---------- */
let palItems = [], palIx = 0;
function cmds() {
  const c = NAV().map(([k, l]) => ({ l: 'Go to ' + l, k: 'page', f: () => go(k) }));
  c.unshift({ l: 'New request', k: 'N', f: () => go('home') });
  const w = firstWaiting(); if (w) c.unshift({ l: `Approve the gate on run ${w.id}`, k: 'A', f: () => answer(w, true) }, { l: `Reject the gate on run ${w.id}`, k: 'B', f: () => answer(w, false) });
  RUNS.forEach(r => c.push({ l: `Run ${r.id} · ${r.title}`, k: stLbl(r.status), f: () => go('run', r.id) }));
  FLOWS.forEach(f => c.push({ l: `Run the ${f.name} workflow`, k: 'workflow', f: () => runFlow(f) }));
  c.push({ l: `Turn sound ${S.sound ? 'off' : 'on'}`, k: 'M', f: () => $('#sndBtn').click() }, { l: `Turn CRT scanlines ${S.crt ? 'off' : 'on'}`, k: 'look', f: () => { S.crt = !S.crt; saveS(); applyS(); } }, { l: 'Next accent colour', k: 'look', f: () => { const i = ACC.findIndex(x => x[0] === S.accent); S.accent = ACC[(i + 1) % ACC.length][0]; saveS(); applyS(); toast('Accent: ' + ACC[(i + 1) % ACC.length][1]); } }, { l: 'Next pixel font', k: 'look', f: () => { S.font = FONTS[(FONTS.indexOf(S.font) + 1) % FONTS.length]; saveS(); applyS(); toast('Pixel font: ' + S.font); } }, { l: 'Keyboard shortcuts', k: '?', f: openHelp }, { l: 'Play the intro', k: 'fun', f: () => boot(true) }, { l: 'Take the tour', k: 'guide', f: startTour }, { l: 'Open the guide', k: 'G', f: () => go('guide') }, { l: 'Choose a template', k: 'P', f: openTpl });
  Object.entries(TPL).forEach(([id, x]) => c.push({ l: `Template: ${x.name} · ${x.tag}`, k: S.tpl === id ? 'current' : 'template', f: () => setTpl(id) }));
  return c;
}
function openPal() { $('#palO').hidden = false; $('#palI').value = ''; palIx = 0; drawPal(); $('#palI').focus(); snd('nav'); }
function closePal() { $('#palO').hidden = true; }
function drawPal() {
  const q = $('#palI').value.toLowerCase().trim(); palItems = cmds().filter(c => !q || c.l.toLowerCase().includes(q) || q.split(/\s+/).every(w => c.l.toLowerCase().includes(w))).slice(0, 12);
  if (palIx >= palItems.length) palIx = 0;
  $('#palL').innerHTML = palItems.map((c, i) => `<li class="${i === palIx ? 'on' : ''}" data-i="${i}"><span>${esc(c.l)}</span><span class="lab">${esc(c.k)}</span></li>`).join('') || '<li><span class="mu">No match. Press Enter to ask AlterX instead.</span></li>';
}
$('#palI').oninput = () => { palIx = 0; drawPal(); };
$('#palL').onclick = e => { const li = e.target.closest('[data-i]'); if (li) { closePal(); palItems[+li.dataset.i].f(); } };
$('#palO').onclick = e => { if (e.target === $('#palO')) closePal(); };
$('#openPal').onclick = openPal;
function openHelp() { $('#helpP').innerHTML = `<div class="row"><h2 class="h">Controls</h2><span class="sp"></span><kbd>Esc</kbd></div><div class="keys" style="margin-top:16px">${KEYS().map(([k, l]) => `<div><span>${l}</span><span>${k.split(' ').map(x => `<kbd>${esc(x)}</kbd>`).join(' ')}</span></div>`).join('')}</div>`; $('#helpO').hidden = false; }
$('#helpO').onclick = e => { if (e.target === $('#helpO')) $('#helpO').hidden = true; };

/* ---------- keyboard ---------- */
document.addEventListener('keydown', e => {
  if (!$('#boot').hidden) return;
  if (!$('#tour').hidden) { if (e.key === 'Escape') endTour(); else if (e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); tourStep(1); } else if (e.key === 'ArrowLeft') tourStep(-1); return; }
  if (!$('#tplO').hidden) { if (e.key === 'Escape') $('#tplO').hidden = true; return; }
  const k = e.key, mod = e.ctrlKey || e.metaKey;
  if (!$('#palO').hidden) {
    if (k === 'Escape') closePal();
    else if (k === 'ArrowDown') { palIx = Math.min(palItems.length - 1, palIx + 1); drawPal(); e.preventDefault(); }
    else if (k === 'ArrowUp') { palIx = Math.max(0, palIx - 1); drawPal(); e.preventDefault(); }
    else if (k === 'Enter') { e.preventDefault(); const it = palItems[palIx]; const q = $('#palI').value.trim(); closePal(); if (it) it.f(); else if (q) startChat(q); }
    return;
  }
  if (mod && k.toLowerCase() === 'k') { e.preventDefault(); return openPal(); }
  if (k === 'Escape') { $('#helpO').hidden = true; $('#tplO').hidden = true; document.body.classList.remove('open'); if (document.activeElement) document.activeElement.blur(); return; }
  if (e.target.matches('textarea,input,select') || mod || e.altKey) return;
  const target = () => (view === 'run' && RUNS.find(r => r.id === curRun && r.status === 'wait')) || firstWaiting();
  const map = { g: () => go('guide'), p: openTpl, n: () => go('home'), h: () => go('home'), r: () => go('runs'), t: () => go('agents'), w: () => go('flows'), s: () => go('score'), ',': () => go('settings'), m: () => $('#sndBtn').click(), '?': openHelp, '/': openPal,
    a: () => { const r = target(); r ? answer(r, true) : toast('Nothing needs you'); }, b: () => { const r = target(); r ? answer(r, false) : toast('Nothing needs you'); } };
  const f = map[k.toLowerCase()]; if (f) { e.preventDefault(); f(); }
});

/* ---------- boot screen ---------- */
async function boot(force) {
  let seen = false; try { seen = sessionStorage.getItem('axa-boot') === '1'; } catch (e) {}
  if (!force && (!S.intro || seen || !tpl().intro)) { maybeTour(); return; }
  const b = $('#boot'); b.hidden = false; b.classList.remove('out');
  const cv = $('#bootMk'), x = cv.getContext('2d'); x.clearRect(0, 0, 22, 22);
  const src = await pixelMark(22); if (src) { const d = src.getContext('2d'); let px = []; try { const id = d.getImageData(0, 0, 22, 22).data; for (let i = 0; i < 22 * 22; i++) if (id[i * 4 + 3] > 0) px.push(i); } catch (e) { x.drawImage(src, 0, 0); } px.sort(() => Math.random() - .5); x.fillStyle = '#35EFC0'; const n = px.length; let k = 0; const step = () => { const m = Math.min(n, k + Math.ceil(n / 18)); for (; k < m; k++) x.fillRect(px[k] % 22, Math.floor(px[k] / 22), 1, 1); if (k < n) requestAnimationFrame(step); }; step(); }
  const done = () => { try { sessionStorage.setItem('axa-boot', '1'); } catch (e) {} snd('start'); b.classList.add('out'); setTimeout(() => { b.hidden = true; b.classList.remove('out'); maybeTour(); }, 460); window.removeEventListener('keydown', kd, true); b.onclick = null; };
  const kd = e => { e.preventDefault(); e.stopPropagation(); done(); };
  window.addEventListener('keydown', kd, true); b.onclick = done;
}

/* ---------- template switching ---------- */
function setTpl(id) {
  if (!TPL[id]) return;
  const was = S.tpl; S.tpl = id; S.sound = TPL[id].sound;
  saveS(); applyS(); drawNav(); $('#tplO').hidden = true;
  if (view !== 'chat') go(view, curRun);
  if (was !== id) toast(`Template: ${TPL[id].name}. ${TPL[id].tag}.`);
}
const GAMEDOTS = g => `<span class="gdots" title="How game-like">${[0, 1, 2].map(k => `<i class="${k < g ? 'f' : ''}"></i>`).join('')}</span>`;
function tplCards() {
  return Object.entries(TPL).map(([id, x]) => `<button class="tpc t-${id} ${S.tpl === id ? 'cur' : ''}" data-tpl="${id}">
    <div class="tpv"><div class="tpv-top"><span class="tpv-mk"></span><span class="tpv-b">AlterX</span><span class="sp"></span>${GAMEDOTS(x.game)}</div>
      <div class="tpv-h">Good evening. One run <span>needs you</span>.</div>
      <div class="tpv-tiles"><i class="d"></i><i class="d"></i><i class="w"></i><i></i><i></i></div>
      <div class="tpv-row"><span class="tpv-btn a">Approve</span><span class="tpv-btn">Reject</span></div></div>
    <div class="tpm"><div class="row"><b>${x.name}</b><span class="tag">${x.tag}</span>${S.tpl === id ? '<span class="tag wait">in use</span>' : ''}</div><p>${x.desc}</p></div></button>`).join('');
}
function openTpl() { $('#tplG').innerHTML = tplCards(); $('#tplO').hidden = false; snd('nav'); }
$('#tplBtn').onclick = openTpl;
$('#tplO').onclick = e => { const c = e.target.closest('[data-tpl]'); if (c) return setTpl(c.dataset.tpl); if (e.target === $('#tplO') || e.target.closest('#tplX')) $('#tplO').hidden = true; };

/* ---------- guide: every screen explained ---------- */
function drawGuide() {
  const g3 = tpl().game >= 3, W = w;
  const lv = { 1: 'Level 1: any change to code', 2: 'Level 2: installs, config changes, paid APIs', 3: 'Level 3: deploys, deletes, secrets, going over budget' };
  const S_ = [
    ['what', 'What AlterX is', 'home', `<p>AlterX sits between you and the AI agents that write software. You say what you want in plain words. AlterX turns it into a <b>plan</b> (stages, which agent does each one, and a price), waits for you to start it, runs it, <b>stops to ask</b> before anything risky, and keeps a <b>record</b> of every step and every cent.</p><p>This app is a working demo of that idea. The runs, agents and costs are sample data, and they move on their own so you can feel how it works. The chat uses real AI when this page is opened on claude.ai; anywhere else it uses built-in demo answers and says so under the reply box.</p>`],
    ['home', 'Home', 'home', `<p>The first screen. From top to bottom:</p><ul>
      <li><b>The greeting sentence</b> is always true: how many runs are going and whether one needs you. Click the highlighted part to jump straight to it.</li>
      <li><b>The request box.</b> Type what you want built and press Enter. Choose a workflow under it (Auto lets AlterX pick) and you get a plan in the chat.</li>
      <li><b>Suggestions</b> are one-click examples you can try.</li>
      <li><b>The ${W('gate')} card</b> shows the first run that is waiting for you, with Approve and Reject right there.</li>
      <li><b>Today</b> shows money spent today, runs finished, and the week's budget as a bar of 20 blocks.</li>
      <li><b>Your runs</b> lists the latest runs. The little squares are its stages: mint is done, accent is in progress, blinking mint is waiting for you, red is stopped.</li>
      <li><b>Your team</b> shows the agents. Faded ones are switched off.</li></ul>`],
    ['chat', 'Chat and plans', 'home', `<p>Every request opens a chat, like ChatGPT. Ask anything: "why did run 0041 stop?", "what did this week cost?", or "add Stripe refunds".</p><ul>
      <li>When you ask for work, AlterX answers with a <b>plan card</b>: how many stages and agents, a price range, whether it fits your limit, and how many ${W('gates')} will ask you first.</li>
      <li><b>Nothing runs until you press Start.</b> "Change the plan" lets you reply with what to change.</li>
      <li>Once started, a <b>live run card</b> appears in the chat and keeps itself up to date. You can approve from the chat, or open the full ${W('map')}.</li>
      <li>Past chats are listed in the sidebar under Recent chats.</li></ul>`],
    ['run', `The ${W('map')}`, 'run:0042', `<p>Open any run to see it as a ${g3 ? 'level' : 'map'}: one tile per stage, left to right.</p><ul>
      <li><b>The sentence</b> at the top says what the run is doing, what it has spent, and whether it needs you.</li>
      <li><b>Tiles</b> show each stage, the agent doing it and what it cost. A mint border means done, the accent colour means working, a dashed mint border means it is waiting for you.</li>
      ${g3 ? '<li><b>The sprite</b> above the tiles is the agent at work. Its bubble says "working", "your turn" or "clear". Coins pop out of a tile when it is cleared.</li>' : ''}
      <li><b>Budget</b> is 20 blocks; it turns orange past 80% and red if the run goes over.</li>
      <li><b>Record</b> lists every event with its time and cost. Nothing happens off the record.</li>
      <li><b>Stats</b> shows stages done, spend against the estimate, retries and approvals. "Stop the run" ends it at once; "Chat about it" opens a chat with the run's details.</li>
      ${g3 ? '<li>When a run is clear you get a <b>score</b>: the cents it saved under its limit, times ten.</li>' : ''}</ul>`],
    ['gate', `${W('Gates')}: when AlterX asks you`, 'run:0042', `<p>${g3 ? 'A gate is an approval.' : 'An approval is a stop.'} Before an agent does something consequential, the run pauses, ${tpl().sound ? 'plays a two-tone sound, ' : ''}shows a message and waits. Each one says <b>who</b> wants to do <b>what</b>, <b>why</b> it is safe or not, and the record number your answer is saved under.</p><ul><li>${lv[1]}</li><li>${lv[2]}</li><li>${lv[3]}</li></ul><p>You choose the level AlterX starts asking at in Settings. Press <kbd>A</kbd> to approve or <kbd>B</kbd> to reject from anywhere. Rejecting does not stop the run; it carries on without that change.</p>`],
    ['runs', 'Runs', 'runs', `<p>Every run, newest first, with filters for Needs you, Running, ${g3 ? 'Clear' : 'Done'} and Stopped. Each row shows the stage squares, the spend and the state. Click a row to open its ${W('map')}.</p><p>A <b>stopped</b> run (like 0041) did not pass a stage after the allowed tries, so AlterX asked a person instead of guessing. Open it and choose "Retry on the strong model".</p>`],
    ['agents', 'Agents', 'agents', `<p>Agents are the AI workers. Each does one kind of job: dev-1 and dev-2 build, verifier checks, docs writes, deploy ships, security scans. Four more (tester, designer, data and ops) wait under ${tpl().game >= 3 ? 'Recruit more' : 'More agents you can add'}: press Add to team.</p><ul>${tpl().ini ? '' : '<li><b>Every agent is its own pixel character</b>: an antenna bot, a headphone bot, a monocle drone, a bookworm, a rocket, a knight, a bug catcher, an artist, a database and a gearhead. Their eyes show their mood: glowing when ready, white when working, a mint ! when they need you, happy arcs when done, grey when stopped. Each one also has its own little loop: dev-1&#39;s antenna pulses, dev-2 hums music notes, the verifier&#39;s hover flame flickers, docs types lines onto its page, the rocket&#39;s flame burns, light glints across the knight&#39;s helmet, the bug wiggles its legs, the artist taps its feet, the database scans its visor and the gearhead&#39;s lights chase round. Working bots look side to side, waiting bots flash a !, finished bots hop and sparkle. Turn on Reduce motion in Settings to keep them still.</li>'}
      <li><b>Speed</b>: how quickly it finishes a stage. <b>Care</b>: how rarely it needs a retry. <b>Thrift</b>: how cheap it is.</li>
      <li><b>Core or strong</b>: the strong model costs about 40% more and makes fewer mistakes. Switching lowers thrift.</li>
      <li><b>The switch</b> takes an agent off the team; new plans won't use it.</li>
      ${g3 ? '<li><b>Lv</b> is the agent\'s level: it goes up every 6 runs it finishes.</li>' : ''}
      <li>Click a card to see the stages that agent did recently and what they cost.</li></ul>`],
    ['flows', 'Workflows', 'flows', `<p>A workflow is the order AlterX works in, such as Standard build (spec, design, build, test, review, deploy) or Hotfix (build, test, deploy).</p><ul>
      <li>Stages outlined in mint are ${W('gates')}: they ask you first.</li>
      <li><b>Run it</b> turns the workflow into a plan in a new chat.</li>
      <li><b>Edit</b> or <b>New workflow</b> opens the editor: rename stages, pick an agent, set a cost estimate, switch "${W('gate')}" on or off, move stages up and down, or remove them. The total updates as you go and warns you if it is over your limit.</li>
      <li>Workflows are saved on this device.</li></ul>`],
    ['score', W('Score'), 'score', `<p>Your week in numbers: total spent, runs finished and stopped, ${W('gates')} you answered, and money saved under limits.</p><ul><li><b>Spend by day</b> is a bar of blocks per day; each block is the amount shown at the top. Today blinks. Hover a bar for its exact figure.</li><li><b>Best runs</b> lists the runs that came in furthest under their limit${g3 ? ', as arcade scores' : ''}.</li>${g3 ? '<li><b>Badges</b> unlock as you use AlterX: first clear, clean streaks, cheap runs, ten gates answered, and more.</li>' : ''}</ul>`],
    ['settings', 'Settings', 'settings', `<ul><li><b>Template</b>: switch between Arcade, Studio, Clay and Workspace (see below).</li><li><b>Look</b>: accent colour${tpl().game >= 2 ? ', pixel font' : ''}, old-TV scanlines, reduced motion, compact spacing.</li><li><b>Sound</b>: on or off, volume, and a test button.</li><li><b>Limits</b>: what each run may spend, which risk level AlterX asks at, how many tries before it asks a person, how it tells you, and how fast the demo plays. The sentence at the top changes as you choose.</li><li><b>Team</b>: the default model for agents.</li><li><b>Controls</b>: every keyboard shortcut.</li><li><b>Data</b>: the intro screen, and a reset button.</li></ul>`],
    ['tpl', 'Templates', 'tpl', `<p>The same app in four moods. Every screen, button and feature works the same in each, in the same colours. Only the fonts, shapes and words change. Switch from the name at the top right, from Settings, or with <kbd>P</kbd>.</p><ul>${Object.values(TPL).map(x => `<li><b>${x.name}</b> (${x.tag}). ${x.desc}</li>`).join('')}</ul>`],
    ['keys', 'Keyboard and search', 'keys', `<p>Press <kbd>Ctrl</kbd> <kbd>K</kbd> (or <kbd>/</kbd>) to search: jump to any run or page, run a workflow, approve, switch template or change the look. Arrow keys move, Enter picks. If nothing matches, Enter asks AlterX in a new chat.</p><div class="keys">${KEYS().map(([k, l]) => `<div><span>${l}</span><span>${k.split(' ').map(x => `<kbd>${esc(x)}</kbd>`).join(' ')}</span></div>`).join('')}</div>`],
    ['sound', 'Sounds', 'settings', `<p>Short 8-bit sounds tell you what happened without looking. ${tpl().sound ? 'They are on in this template.' : 'They are off in this template; turn them on in Settings or with M.'}</p><ul><li>Two quick notes going up: a stage finished.</li><li>Two notes back and forth: something needs you.</li><li>A rising run of notes: you approved.</li><li>Three falling notes: you rejected or stopped something.</li><li>A low buzz: a try failed and the agent is retrying.</li><li>A little tune: a run finished.</li></ul>`],
    ['words', 'Words used here', 'tpl', `<table class="hs"><thead><tr><th>Arcade says</th><th>The other templates say</th><th>Meaning</th></tr></thead><tbody>${[['Level', 'Run', 'One job, from plan to finish'], ['Gate', 'Approval', 'A stop where AlterX asks you first'], ['Clear', 'Done', 'Every stage passed'], ['Scoreboard', 'Insights', 'Your week in numbers'], ['Score', 'Saved', 'How far under its limit a run finished'], ['Character select', 'Team', 'The agents and their settings'], ['Coins', 'Cost', 'Money spent on a stage']].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td style="color:var(--mu)">${r[2]}</td></tr>`).join('')}</tbody></table>`],
    ['data', 'Your data', 'settings', `<p>Settings, agents and workflows are saved in this browser only. Runs reset when you reload, because they are demo data. "Reset everything" in Settings puts it all back to the start. Nothing is sent anywhere except your chat messages, and only when live answers are on.</p>`]
  ];
  $('#vGuide').innerHTML = `<div class="wrap"><span class="lab">Help</span><h1 class="big" style="margin:8px 0 6px">Guide</h1><p class="sub">Everything in AlterX, screen by screen. You are using the <b style="color:var(--ink)">${tpl().name}</b> template, so the words here match what you see.</p>
    <div class="row" style="margin-bottom:28px"><button class="btn hi" id="gTour">Take the tour</button><button class="btn" id="gTpl">Choose a template</button><button class="btn" data-go="home">Back to Home</button></div>
    <div class="set"><nav class="setnav">${S_.map(([k, h], i) => `<button data-gsec="${k}" class="${i ? '' : 'on'}">${esc(h.replace(/<[^>]+>/g, ''))}</button>`).join('')}</nav>
    <div>${S_.map(([k, h, to, body], i) => `<section class="pn sgroup guide" id="g-${k}"><div class="row"><span class="lab">${pad(i + 1, 2)}</span><span class="sp"></span>${to === 'tpl' ? '<button class="link" data-gtpl>Templates</button>' : to === 'keys' ? '<button class="link" data-ghelp>Shortcuts</button>' : to.startsWith('run:') ? `<button class="link" data-open="${to.slice(4)}">Show me</button>` : `<button class="link" data-go="${to}">Show me</button>`}</div><h2 class="h" style="margin:8px 0 10px">${h}</h2>${body}</section>`).join('')}</div></div></div>`;
  $('#gTour').onclick = () => { go('home'); setTimeout(startTour, 200); };
  $('#gTpl').onclick = openTpl;
  const v = $('#vGuide');
  $$('[data-gsec]', v).forEach(b => b.onclick = () => { $$('[data-gsec]', v).forEach(x => x.classList.toggle('on', x === b)); $('#g-' + b.dataset.gsec).scrollIntoView({ behavior: S.still ? 'auto' : 'smooth', block: 'start' }); });
  $$('[data-gtpl]', v).forEach(b => b.onclick = openTpl); $$('[data-ghelp]', v).forEach(b => b.onclick = openHelp);
}

/* ---------- guided tour ---------- */
let tourI = 0;
const TOUR = () => [
  ['#greet', 'The one sentence', 'This line is always true. It says how many runs are going and whether one needs you. Click the highlighted part to jump to it.'],
  ['#vHome .comp', 'Ask for anything', 'Describe what you want built and press Enter. AlterX answers in a chat with a plan and a price. Nothing runs until you press Start.'],
  ['#fsel', 'Pick a workflow', 'Auto lets AlterX choose the stages. Or pick a saved workflow, such as Hotfix, to use its order of work.'],
  ['#hGate', `${w('Gates')} wait for you`, 'When an agent wants to install, deploy or spend more, the run stops here and asks. Approve with A, reject with B, from anywhere in the app.'],
  ['#hToday', 'Today at a glance', 'Money spent today, runs finished, and the week\'s budget as 20 blocks.'],
  ['#hRuns', 'Your runs', `Each row is one run. The squares are its stages. Click one to open its ${w('map')} with the full record.`],
  ['#nav', 'Every screen', `Runs, Agents, Workflows, ${w('Score')}, Settings and this Guide. The number next to Runs counts what needs you.`],
  ['#tplBtn', 'Templates', 'Switch the whole app between Arcade, Studio, Clay and Workspace: from a full game to a plain work tool. Everything keeps working.'],
  ['#openPal', 'Search and commands', 'Ctrl K jumps to any run or page, runs a workflow, approves, or changes the look. Press ? for every shortcut.'],
  ['#guideNav', 'The guide', 'Every screen and word explained in detail. Open it any time with G.']
];
function startTour() { S.toured = true; saveS(); if (view !== 'home') go('home'); tourI = 0; $('#tour').hidden = false; setTimeout(() => tourStep(0), 60); }
function endTour() { $('#tour').hidden = true; document.body.classList.remove('open'); }
function tourStep(d) {
  const steps = TOUR(); tourI = Math.max(0, tourI + d); if (tourI >= steps.length) { endTour(); toast('Tour done. The Guide has every detail', 'Open guide', () => go('guide')); return; }
  const [sel, title, text] = steps[tourI]; let el = $(sel === '#guideNav' ? '#nav [data-go="guide"]' : sel);
  if (!el) return tourStep(d || 1);
  const inSide = !!el.closest('.side'); document.body.classList.toggle('open', inSide && innerWidth <= 820);
  if (!inSide) el.scrollIntoView({ block: 'center', behavior: 'auto' });
  setTimeout(() => {
    const b = el.getBoundingClientRect(), hole = $('#tourHole'), card = $('#tourCard'), m = 8;
    Object.assign(hole.style, { left: b.left - m + 'px', top: b.top - m + 'px', width: b.width + m * 2 + 'px', height: b.height + m * 2 + 'px' });
    card.innerHTML = `<div class="row"><span class="lab">${tourI + 1} of ${steps.length}</span><span class="sp"></span><button class="link" id="tSkip">Skip</button></div><h3>${esc(title)}</h3><p>${esc(text)}</p><div class="row"><button class="btn sm" id="tBack" ${tourI ? '' : 'disabled'}>Back</button><span class="sp"></span><button class="btn sm hi" id="tNext">${tourI === steps.length - 1 ? 'Finish' : 'Next'} <kbd>→</kbd></button></div>`;
    const cw = Math.min(340, innerWidth - 24); card.style.width = cw + 'px';
    const ch = card.offsetHeight; let top = b.bottom + 16; if (top + ch > innerHeight - 12) top = Math.max(12, b.top - ch - 16);
    let left = Math.min(Math.max(12, b.left), innerWidth - cw - 12); if (inSide && innerWidth > 820) { left = b.right + 18; top = Math.min(Math.max(12, b.top), innerHeight - ch - 12); }
    card.style.top = top + 'px'; card.style.left = left + 'px';
    $('#tNext').onclick = () => tourStep(1); $('#tBack').onclick = () => tourStep(-1); $('#tSkip').onclick = endTour; snd('tick');
  }, inSide ? 260 : 80);
}
$('#tour').onclick = e => { if (e.target === $('#tour')) endTour(); };
addEventListener('resize', () => { if (!$('#tour').hidden) tourStep(0); });
let tourOffered = false;
function maybeTour() { if (S.toured || tourOffered) return; tourOffered = true; setTimeout(() => toast('New here? A one-minute tour shows you around', 'Start tour', startTour), 700); }

/* ---------- start ---------- */
applyS();
(async () => {
  const mk = await pixelMark(16); if (mk) { const c = $('#brandMk'); c.getContext('2d').drawImage(mk, 0, 0); }
  const ai = await pixelMark(20, '#141414'); if (ai) MARKPX = ai.toDataURL();
  go('home');
})();
go('home');
boot();
setInterval(() => { RUNS.forEach(tickRun); refresh(); }, 650);
(async () => { try { if (window.claude && claude.use) sample = await claude.use('sample'); } catch (e) { sample = null; } setMode(); })();
})();
