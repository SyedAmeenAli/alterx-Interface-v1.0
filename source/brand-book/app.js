{
// All markup below is built from fixed brand data in this file; nothing typed by a visitor is inserted as markup.
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const put = (sel, html) => { const el = typeof sel === 'string' ? $(sel) : sel; const r = document.createRange(); r.selectNodeContents(el); el.replaceChildren(r.createContextualFragment(html)); };
const P = n => `assets/photo/${n}.jpg`, T = n => `assets/photo/${n}-t.jpg`;

const pages = [
  { id: 'overview', t: 'Introduction', ph: 'sea', s: [['idea', 'The idea'], ['manifesto', 'Why now'], ['values', 'What we stand for'], ['contents', 'In this book']] },
  { id: 'strategy', t: 'Strategy', ph: 'curve', s: [['purpose', 'What we are for'], ['problem', 'The problem'], ['positioning', 'Where we sit'], ['promises', 'Four promises'], ['personality', 'Personality']] },
  { id: 'system', t: 'System', ph: 'grade-ink', s: [['architecture', 'Architecture'], ['loop', 'The harness loop'], ['ladder', 'Ladder of trust'], ['routing', 'Routing and policy']] },
  { id: 'console', t: 'Dashboard', ph: 'hero-ice', s: [['console', 'Run console'], ['cli', 'Command line'], ['estimates', 'Cost you can read'], ['surfaces2', 'Three surfaces']] },
  { id: 'people', t: 'Audiences', ph: 'grade-mist', s: [['personas', 'Personas'], ['jobs', 'Jobs to be done'], ['needs', 'Needs by persona'], ['research', 'Research plan']] },
  { id: 'logo', t: 'Logo', ph: 'logo-cube', s: [['construction', 'Construction'], ['living', 'The living mark'], ['lockups', 'Lockups'], ['playground', 'Playground'], ['clearspace', 'Clearspace and size'], ['inuse', 'In use'], ['misuse', 'Misuse']] },
  { id: 'colour', t: 'Colour', ph: 'colour-shadow', s: [['palette', 'Palette'], ['proportion', 'Proportion'], ['tokens', 'Tokens'], ['contrast', 'Contrast']] },
  { id: 'type', t: 'Typography', ph: 'type-vase', s: [['typefaces', 'Typefaces'], ['tester', 'Tester'], ['scale', 'Scale']] },
  { id: 'imagery', t: 'Imagery', ph: 'imagery-marbles', s: [['principles', 'Principles'], ['grades', 'Photo grades'], ['field', 'Transmission field']] },
  { id: 'product', t: 'Interface', ph: 'product-edge', s: [['speaks', 'How it speaks'], ['components', 'Components'], ['screens', 'Example screens'], ['record', 'Run record'], ['surfaces', 'Surfaces']] },
  { id: 'appkit', t: 'App kit', ph: 'appkit', s: [['akwhat', 'The app'], ['akbuttons', 'Buttons'], ['akdelete', 'Delete and danger'], ['akeffects', 'Effects and motion'], ['akbots', 'Pixel bots'], ['aktemplates', 'Templates'], ['aktokens', 'Tokens and sound']] },
  { id: 'voice', t: 'Voice', ph: 'voice-face', s: [['keylines', 'Key lines'], ['saythis', 'Say this, not that'], ['words', 'Our words']] },
  { id: 'apps', t: 'Applications', ph: 'apps-tower', s: [['ooh', 'Out of home'], ['social', 'Social'], ['reel', 'Brand reel'], ['stationery', 'Cards and signature']] },
  { id: 'roadmap', t: 'Roadmap', ph: 'grade-mint', s: [['phases', 'Phases'], ['mvp', 'The smallest loop'], ['metrics', 'Metrics'], ['risks', 'Risks'], ['decisions', 'Open decisions'], ['first', 'Do first']] },
  { id: 'downloads', t: 'Downloads', ph: 'dl-wave', s: [['kit', 'Brand kit'], ['files', 'Logo files'], ['photography', 'Photography'], ['code', 'Tokens'], ['credits', 'Credits']] }
];
let cur = null;

/* ---------- nav ---------- */
const chev = '<svg class="ch" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>';
const drawNav = q => {
  q = (q || '').trim().toLowerCase();
  const list = pages.map(p => ({ p, s: q ? p.s.filter(s => s[1].toLowerCase().includes(q)) : p.s })).filter(x => !q || x.p.t.toLowerCase().includes(q) || x.s.length);
  $('#nav').classList.toggle('q', !!q);
  put('#nav', list.length ? list.map(({ p, s }) => `<a class="it" href="#${p.id}" data-p="${p.id}"><img src="${T(p.ph)}" alt="">${p.t}${chev}</a><div class="sub"><div>${(q && s.length ? s : p.s).map(x => `<a href="#${x[0]}" data-s="${x[0]}">${x[1]}</a>`).join('')}</div></div>`).join('') : '<div class="none">Nothing matches. Try “mint” or “logo”.</div>');
  markNav();
};
const markNav = () => { $$('#nav .it').forEach(a => a.classList.toggle('on', a.dataset.p === cur)); };
const markSub = id => $$('#nav .sub a').forEach(a => a.classList.toggle('on', a.dataset.s === id));

const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 1700); };
const copy = (txt, m) => { try { navigator.clipboard.writeText(txt).then(() => toast(m || 'Copied'), () => toast('Copy blocked by the browser')); } catch (e) { toast('Copy blocked by the browser'); } };

/* ---------- routing ---------- */
const inits = {};
const route = () => {
  const h = location.hash.slice(1) || 'overview';
  let p = pages.find(x => x.id === h), sec = null;
  if (!p) { p = pages.find(x => x.s.some(s => s[0] === h)); sec = h; }
  if (!p) p = pages[0];
  const changed = cur !== p.id;
  cur = p.id;
  $$('section.page').forEach(s => s.classList.toggle('on', s.id === 'p-' + p.id));
  markNav(); markSub(sec);
  if (changed && inits[p.id]) { inits[p.id](); inits[p.id] = null; }
  const i = pages.indexOf(p), pv = pages[i - 1], nx = pages[i + 1];
  put('#nextNav', (pv ? `<a href="#${pv.id}"><img src="${P(pv.ph)}" alt=""><div><small>← Previous</small><b>${pv.t}</b></div></a>` : '<a class="none"></a>') + (nx ? `<a class="r" href="#${nx.id}"><img src="${P(nx.ph)}" alt=""><div><small>Next →</small><b>${nx.t}</b></div></a>` : '<a class="none"></a>'));
  if (sec) { const el = document.getElementById(sec); if (el) setTimeout(() => { el.scrollIntoView({ behavior: changed ? 'instant' : 'smooth' }); setTimeout(() => { if (Math.abs(el.getBoundingClientRect().top) > 40) el.scrollIntoView({ behavior: 'instant' }); }, 900); }, 60); }
  else if (changed) window.scrollTo(0, 0);
  $('#side').classList.remove('open');
  document.title = (p.id === 'overview' ? '' : p.t + ' · ') + 'AlterX strategy and brand book';
};
addEventListener('hashchange', route);
$('#q').addEventListener('input', e => drawNav(e.target.value));
$('#menu').onclick = () => $('#side').classList.toggle('open');
addEventListener('keydown', e => {
  if (e.target.closest('input,select,textarea,[contenteditable]')) return;
  const i = pages.findIndex(p => p.id === cur);
  if (e.key === 'ArrowRight' && i < pages.length - 1) location.hash = pages[i + 1].id;
  if (e.key === 'ArrowLeft' && i > 0) location.hash = pages[i - 1].id;
  if (e.key === '/') { e.preventDefault(); $('#q').focus(); }
});
// highlight the sub-section in view
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) markSub(e.target.id); }), { rootMargin: '-40% 0px -55% 0px' });
$$('.sec[id]').forEach(s => io.observe(s));

/* ---------- theme ---------- */
const setTheme = t => { document.documentElement.dataset.theme = t; $$('.seg button').forEach(b => b.classList.toggle('on', b.dataset.th === t)); try { localStorage.setItem('ax-theme', t); } catch (e) { } };
$$('.seg button').forEach(b => b.onclick = () => setTheme(b.dataset.th));
try { const t = localStorage.getItem('ax-theme'); if (t) setTheme(t); } catch (e) { }

/* ---------- helpers ---------- */
const fields = {};
const heroField = (id, ph, o = {}) => { const c = document.getElementById(id); if (!c) return; fields[id] = new TField(c, P(ph), Object.assign({ cell: 11, lens: 1, mint: .78 }, o)).live(c.closest('.hero')); };
const lum = h => { const n = parseInt(h.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const rgb = h => { const n = parseInt(h.slice(1), 16); return `${n >> 16} ${n >> 8 & 255} ${n & 255}`; };

/* ---------- INTRODUCTION ---------- */
inits.overview = () => {
  try { new AlterMark($('#heroMark'), { size: .5, follow: .16 }).live($('#heroMain')); } catch (e) { }
  new TField($('#ideaField'), P('hero-ice'), { cell: 9, mint: .72, lens: 1 }).live($('#ideaField').parentElement, { dur: 2200 });
};
put('#valGrid', [['Precision', 'Exact language, exact geometry, exact numbers. "7 tasks, 3 agents", never "a few".'], ['Transparency', 'Show what an agent will do, and why, before it does it. The plan and the cost come first.'], ['Control', 'People approve what matters. Every consequential action is visible, approvable and reversible.'], ['Modularity', 'Every part can be swapped or extended: any model, any tool, any template, through one port.']]
  .map((v, i) => `<div class="card val"><span class="n">0${i + 1}</span><div><h3>${v[0]}</h3><p>${v[1]}</p></div></div>`).join(''));
put('#toc', pages.slice(1).map((p, i) => `<a href="#${p.id}"><img src="${P(p.ph)}" alt=""><small>${String(i + 1).padStart(2, '0')}</small><span>${p.t}</span></a>`).join(''));

/* ---------- LOGO ---------- */
{ const g = $('#grd'), NS = 'http://www.w3.org/2000/svg', ln = (x1, y1, x2, y2) => { const l = document.createElementNS(NS, 'line'); [['x1', x1], ['y1', y1], ['x2', x2], ['y2', y2]].forEach(([k, v]) => l.setAttribute(k, v)); g.append(l); };
  for (let i = -2; i <= 11; i++) ln(i * 34.75, -55.6, i * 34.75, 333.6); for (let j = -2; j <= 9; j++) ln(-67.8, j * 34.75, 406.8, j * 34.75); }
$$('#consT button').forEach(b => b.onclick = () => { b.classList.toggle('on'); $('#cons').dataset.l = $$('#consT button.on').map(x => x.dataset.l).join(' '); });

let lm = null;
inits.logo = () => {
  const st = $('#lstage');
  try { lm = new AlterMark($('#lmark'), { size: .52 }).live(st); } catch (e) { return; }
  const cur = $('#lcur'); let demo = 0;
  st.addEventListener('pointermove', e => { const r = st.getBoundingClientRect(); cur.style.transform = `translate(${e.clientX - r.left}px,${e.clientY - r.top}px)`; st.classList.add('over'); });
  st.addEventListener('pointerleave', () => st.classList.remove('over', 'down'));
  st.addEventListener('pointerdown', () => st.classList.add('down'));
  addEventListener('pointerup', () => st.classList.remove('down'));
  // live state tags
  let lastRip = -9;
  const tags = () => { if (lm && lm.s) { const s = lm.s, p = lm.pointer; const rip = s.time - s.rip[2] < .6; $('#tg0').classList.toggle('on', !p.over); $('#tg1').classList.toggle('on', p.over && !p.down && !rip); $('#tg2').classList.toggle('on', p.down); $('#tg3').classList.toggle('on', rip && !p.down); } requestAnimationFrame(tags); };
  tags();
  // scripted demo for touch screens and the curious
  $('#demo').onclick = () => {
    const p = lm.pointer, W = st.clientWidth, H = st.clientHeight, t0 = performance.now(); cancelAnimationFrame(demo);
    const path = t => { // 4.2 s: enter, circle, dart, press, release, leave
      if (t < .4) return [W * .9, H * .2, false, false];
      if (t < 2.2) { const a = (t - .4) / 1.8 * Math.PI * 2; return [W / 2 + Math.cos(a) * W * .26, H / 2 + Math.sin(a) * H * .28, true, false]; }
      if (t < 2.6) { const k = (t - 2.2) / .4; return [W / 2 + W * .26 - k * W * .5, H / 2 - k * H * .05, true, false]; }
      if (t < 3.3) return [W * .3 + 40, H * .45, true, t > 2.8 && t < 3.15];
      if (t < 4.2) return [W * .32, H * .45, true, false];
      return [W / 2, H / 2, false, false];
    };
    const run = now => { const t = (now - t0) / 1000, [x, y, o, d] = path(t); p.x = x; p.y = y; p.over = o; p.down = d; st.classList.toggle('over', o); st.classList.toggle('down', d); cur.style.transform = `translate(${x}px,${y}px)`; if (t < 4.3) demo = requestAnimationFrame(run); else st.classList.remove('over'); };
    demo = requestAnimationFrame(run);
  };
};
const sl = [['sReach', 'oReach', v => lm.params.reachAmt = v, v => (+v).toFixed(2)], ['sFollow', 'oFollow', v => lm.o.follow = v, v => (+v).toFixed(2)], ['sSquash', 'oSquash', v => lm.params.pressScale = v, v => (+v).toFixed(2)], ['sSpring', 'oSpring', v => lm.params.stiff = v, v => v], ['sChroma', 'oChroma', v => lm.params.chroma = v, v => (+v).toFixed(1)]];
sl.forEach(([s, o, f, fmt]) => $('#' + s).addEventListener('input', e => { if (lm) f(+e.target.value); $('#' + o).textContent = fmt(e.target.value); }));
$('#lReset').onclick = () => { [['sReach', .26], ['sFollow', .2], ['sSquash', .84], ['sSpring', 170], ['sChroma', 1]].forEach(([id, v]) => { const el = $('#' + id); el.value = v; el.dispatchEvent(new Event('input')); }); toast('Back to spec'); };

// playground
const pgPhotos = ['sea', 'hero-ice', 'dl-wave', 'apps-tower', 'logo-cube', 'colour-shadow', 'type-vase', 'grade-mint'];
const lightPh = { 'logo-cube': 1, 'colour-shadow': 1, 'type-vase': 1 };
put('#pgT', pgPhotos.map((n, i) => `<button data-n="${n}" class="${i ? '' : 'on'}" aria-label="Photo ${n}"><img src="${T(n)}" alt=""></button>`).join(''));
const pgSet = (bg, light, img) => { $('#pgs').style.background = bg || '#090B0A'; const b = $('#pgBg'); if (img) { b.src = img; b.hidden = false; } else { b.hidden = true; b.removeAttribute('src'); } $('#pgL').className = 'lock' + (light ? ' inkimg' : ''); };
$$('#pgT button').forEach(b => b.onclick = () => { $$('#pgT button,#pgS button').forEach(x => x.classList.remove('on')); b.classList.add('on'); pgSet(null, lightPh[b.dataset.n], P(b.dataset.n)); });
['#090B0A', '#171D19', '#2A302C', '#1F6B52', '#35EFC0', '#A5ADA8', '#E6E9E7', '#F5F6F3'].forEach(h => { const b = document.createElement('button'); b.style.background = h; b.title = h; b.setAttribute('aria-label', 'Background ' + h); b.onclick = () => { $$('#pgT button').forEach(x => x.classList.remove('on')); pgSet(h, lum(h) > .3); }; $('#pgS').append(b); });
$('#pgC').addEventListener('input', e => pgSet(e.target.value, lum(e.target.value) > .3));
let pgUrl = null;
const pgFile = f => { if (!f || !f.type.startsWith('image/')) return; if (pgUrl) URL.revokeObjectURL(pgUrl); pgUrl = URL.createObjectURL(f); pgSet(null, false, pgUrl); };
$('#pgF').addEventListener('change', e => pgFile(e.target.files[0]));
$('#pgs').addEventListener('dragover', e => e.preventDefault());
$('#pgs').addEventListener('drop', e => { e.preventDefault(); pgFile(e.dataTransfer.files[0]); });
pgSet(null, false, P('sea'));

// misuse
const mis = [['Do not rotate it', 'transform:rotate(38deg)'], ['Do not stretch it', 'transform:scaleX(1.5)'], ['Do not recolour the glass', 'filter:hue-rotate(160deg) saturate(2)'], ['Do not add effects', 'filter:drop-shadow(0 0 14px #ff3cac) drop-shadow(0 0 4px #fff)'], ['Do not outline it', 'filter:brightness(0) invert(1) drop-shadow(0 0 0 #000);opacity:.25;outline:2px solid #F5F6F3;outline-offset:6px'], ['Do not use glass on light', 'background:none', 'background:#F5F6F3'], ['Do not crop it', 'transform:scale(2.2) translate(18%,14%)'], ['Do not put it on busy colour', '', 'background:linear-gradient(135deg,#ff6a3d,#7c3aed,#22d3ee)']];
put('#mis', mis.map(m => `<figure><div class="b" style="${m[2] || ''}"><img src="assets/img/mark.png" alt="" style="${m[1]}"></div><figcaption>${m[0]}</figcaption></figure>`).join(''));

/* ---------- COLOUR ---------- */
const pal = [['Ink', '#090B0A', 'k1', '#F5F6F3', 'Primary dark. Backgrounds, type on light.'], ['Soft white', '#F5F6F3', 'k2', '#090B0A', 'Primary light. Page canvas.'], ['Mint / X', '#35EFC0', 'k3', '#090B0A', 'The one accent.'], ['Graphite', '#171D19', 'k3', '#F5F6F3', 'Dark surfaces.'], ['Elevated', '#2A302C', 'k3', '#F5F6F3', 'Raised dark.'], ['Mint ink', '#006747', '', '#F5F6F3', 'Mint for light.'], ['Mid', '#A5ADA8', '', '#090B0A', 'Muted on dark.'], ['Mist', '#E6E9E7', '', '#090B0A', 'Borders, fills.'], ['White', '#FFFFFF', '', '#090B0A', 'Cards.'], ['Black', '#000000', '', '#F5F6F3', 'Print only.']];
put('#pal', pal.map(p => `<button class="sw ${p[2]}" data-h="${p[1]}" style="background:${p[1]};color:${p[3]};${p[1] === '#FFFFFF' || p[1] === '#F5F6F3' ? 'box-shadow:inset 0 0 0 1px #E1E4E2' : ''}"><b>${p[0]}</b><div>${p[2] === 'k1' || p[2] === 'k2' ? `<span style="opacity:.8;font-size:12.5px">${p[4]}</span>` : ''}<code>${p[1]}</code><code>RGB ${rgb(p[1])}</code></div></button>`).join(''));
$$('.sw').forEach(b => b.onclick = () => copy(b.dataset.h, b.dataset.h + ' copied'));
put('#prop', [['#F5F6F3', 44, 'Soft white 44%', '#090B0A'], ['#090B0A', 30, 'Ink 30%', '#F5F6F3'], ['#171D19', 12, 'Graphite 12%', '#A5ADA8'], ['#E6E9E7', 9, 'Mist 9%', '#58635D'], ['#35EFC0', 5, '5%', '#090B0A']].map(p => `<div style="flex:${p[1]};background:${p[0]};color:${p[3]}">${p[2]}</div>`).join(''));
const tok = [['background/canvas', '#F5F6F3', '#090B0A'], ['surface/base', '#FFFFFF', '#171D19'], ['surface/elevated', '#FFFFFF', '#2A302C'], ['text/primary', '#090B0A', '#F5F6F3'], ['text/secondary', '#414846', '#E6E9E7'], ['text/muted', '#58635D', '#A5ADA8'], ['border/subtle', '#E6E9E7', '#39413D'], ['border/strong', '#58635D', '#747E78'], ['border/focus', '#006747', '#35EFC0'], ['border/active', '#006747', '#35EFC0'], ['surface/hover', '#E6E9E7', '#222824'], ['surface/active', '#E6E9E7', '#2A302C'], ['surface/disabled', '#E6E9E7', '#111412'], ['text/disabled', '#58635D', '#A5ADA8'], ['accent/ink', '#006747', '#35EFC0']];
const cell = h => `<span class="dot" style="background:${h}"></span><code>${h}</code>`;
put('#tokT tbody', tok.map(t => `<tr><td><code>${t[0]}</code></td><td>${cell(t[1])}</td><td>${cell(t[2])}</td></tr>`).join(''));
const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const pairs = [['#090B0A', '#F5F6F3', 'Ink on Soft white'], ['#58635D', '#F5F6F3', 'Muted on Soft white'], ['#006747', '#F5F6F3', 'Mint ink on Soft white'], ['#35EFC0', '#F5F6F3', 'Mint on Soft white'], ['#F5F6F3', '#090B0A', 'Soft white on Ink'], ['#A5ADA8', '#090B0A', 'Mid on Ink'], ['#35EFC0', '#090B0A', 'Mint on Ink'], ['#35EFC0', '#171D19', 'Mint on Graphite'], ['#090B0A', '#35EFC0', 'Ink on Mint']];
const bd = (ok, t) => `<span class="badge ${ok ? 'ok' : 'no'}">${ok ? 'Pass' : 'Fail'}${t ? ' ' + t : ''}</span>`;
put('#conT tbody', pairs.map(p => { const r = cr(p[0], p[1]); return `<tr><td>${cell(p[0])}</td><td>${cell(p[1])}</td><td><b>${r.toFixed(2)}:1</b> <span class="muted" style="font-size:12px">${p[2]}</span></td><td>${bd(r >= 4.5, r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : '')}</td><td>${bd(r >= 3, '')}</td></tr>`; }).join(''));

/* ---------- TYPE ---------- */
const sc = [['Display XL', 'Chillax', '88 / 44', 'Medium', 500], ['Display L', 'Chillax', '72 / 40', 'Medium', 500], ['Display M', 'Chillax', '60 / 36', 'Medium', 500], ['H1', 'Chillax', '52 / 32', 'Semibold', 600], ['H2', 'Chillax', '40 / 28', 'Medium', 500], ['H3', 'Chillax', '32 / 24', 'Medium', 500], ['H4', 'Chillax', '24 / 20', 'Medium', 500], ['Interface XL', 'Switzer', '22 / 20', 'Medium', 500], ['Interface L', 'Switzer', '18 / 17', 'Medium', 500], ['Body Large', 'Switzer', '16 / 16', 'Regular', 400], ['Body', 'Switzer', '14 / 14', 'Regular', 400], ['Body Small', 'Switzer', '13 / 13', 'Regular', 400], ['Label', 'Switzer', '12 / 12', 'Medium', 500], ['Caption', 'Switzer', '11 / 11', 'Regular', 400], ['Code Large', 'Azeret Mono', '15 / 14', 'Regular', 400], ['Code', 'Azeret Mono', '13 / 13', 'Regular', 400], ['Technical label', 'Azeret Mono', '11 / 11', 'Medium', 500], ['Metadata', 'Azeret Mono', '10 / 10', 'Regular', 400]];
put('#scT tbody', sc.map(s => { const px = Math.min(+s[2].split(' / ')[0], 52); return `<tr><td>${s[0]}</td><td>${s[1]}</td><td><code>${s[2]}</code></td><td>${s[3]}</td><td style="font-family:'${s[1]}';font-weight:${s[4]};font-size:${px}px;line-height:1.1;white-space:nowrap;max-width:440px;overflow:hidden;text-overflow:ellipsis;color:var(--ink);letter-spacing:${s[1] === 'Chillax' ? '-.02em' : '0'}">${s[1] === 'Azeret Mono' ? 'RUN / 0082' : 'Every run, on the record'}</td></tr>`; }).join(''));
const tUpd = () => { const o = $('#tOut'); o.style.fontFamily = `'${$('#tFace').value}'`; o.style.fontWeight = $('#tW').value; o.style.fontSize = $('#tSize').value + 'px'; $('#tSizeV').textContent = $('#tSize').value + ' px'; };
['tFace', 'tW', 'tSize'].forEach(i => $('#' + i).addEventListener('input', tUpd));

/* ---------- IMAGERY ---------- */
put('#princ', [['Real light', 'Shot in camera. Sun, a window, a single lamp. Never a render, never a gradient.'], ['Glass or water', 'Something light passes through: ice, a glass, a lens, the sea at night.'], ['One subject', 'One thing in frame and room around it for type.'], ['Dark room', 'Most of the frame falls to black or to white. Mint comes from the grade, never the set.']]
  .map((v, i) => `<div class="card val" style="min-height:170px"><span class="n">0${i + 1}</span><div><h3>${v[0]}</h3><p>${v[1]}</p></div></div>`).join(''));
let fLab = null;
const fPh = [['hero-ice', 'dark'], ['imagery-marbles', 'dark'], ['sea', 'dark'], ['voice-face', 'dark'], ['logo-cube', 'light'], ['colour-shadow', 'light'], ['type-vase', 'light'], ['apps-tower', 'dark']];
put('#fT', fPh.map((p, i) => `<button data-n="${p[0]}" data-t="${p[1]}" class="${i ? '' : 'on'}" aria-label="Use photo ${p[0]}"><img src="${T(p[0])}" alt=""></button>`).join(''));
const fBuild = (n, tone) => {
  $('#fImg').src = P(n); $('#fst').classList.toggle('lt', tone === 'light');
  if (!fLab) { fLab = new TField($('#fCan'), P(n), { cell: +$('#sCell').value, mint: +$('#sMint').value, tone, lens: 1 }).live($('#fst'), { dur: 1600 }); return; }
  fLab.o.tone = tone; fLab.setSrc(P(n)).then(() => fLab.play());
};
inits.imagery = () => { heroField('fldImg', 'imagery-marbles', { cell: 12 }); fBuild('hero-ice', 'dark'); };
$$('#fT button').forEach(b => b.onclick = () => { $$('#fT button').forEach(x => x.classList.toggle('on', x === b)); fBuild(b.dataset.n, b.dataset.t); });
$('#sCell').addEventListener('input', e => { $('#oCell').textContent = e.target.value + ' px'; if (fLab) { fLab.o.cell = +e.target.value; fLab.key = ''; fLab.redraw(); } });
$('#sMint').addEventListener('input', e => { $('#oMint').textContent = (+e.target.value).toFixed(2); if (fLab) { fLab.o.mint = +e.target.value; fLab.redraw(); } });
$('#sPh').addEventListener('input', e => { $('#oPh').textContent = Math.round(e.target.value * 100) + '%'; $('#fLay').style.opacity = 1 - e.target.value; });
$('#fRe').onclick = () => fLab && fLab.play();

/* ---------- PRODUCT ---------- */
inits.product = () => {
  heroField('fldProd', 'product-edge', { cell: 10 });
};


/* ---------- VOICE ---------- */
inits.voice = () => heroField('fldVoice', 'voice-face', { cell: 10 });
put('#say', [['Plain before clever', 'Short words, concrete nouns.', 'Run paused. Budget threshold reached. Approve to continue, or stop.', 'Oops! Something went wrong.'], ['What happened, then what next', 'Every message ends with a way forward.', 'Verification failed on task 4. Retrying once with a different model.', 'AI is working hard behind the scenes…'], ['Numbers over adjectives', 'Say how many, how much, how long.', 'Plan ready: 7 tasks, 3 agents. Review before running.', 'Your AI magic is ready!'], ['Ask before acting', 'Name the action, the target and the risk.', 'Agent needs write access to /etc/hosts. Allow once, allow always, or deny?', 'Permission required.']]
  .map(c => `<div class="card"><h3>${c[0]}</h3><p>${c[1]}</p><div class="y"><small>Write this</small>${c[2]}</div><div class="n"><small>Not that</small><span>${c[3]}</span></div></div>`).join(''));
put('#wds', ['plan', 'run', 'stage', 'verify', 'approve', 'record', 'budget', 'agent', 'spec'].map(w => `<span>${w}</span>`).join('') + ['magic', 'thinking', 'seamless', 'revolutionary', 'supercharge', 'replace your team'].map(w => `<span class="x">${w}</span>`).join(''));

/* ---------- APPLICATIONS ---------- */
inits.apps = () => { heroField('fldApps', 'apps-tower', { cell: 10, mint: .7 }); new TField($('#postField'), P('imagery-marbles'), { cell: 9, mint: .7, lens: 1 }).live($('#postField').parentElement); };
put('#shots', [['0.0', 'Dark water, the mark, and “Intent in. Proof out.”'], ['3.2', 'The idea: software that builds software, with people in charge.'], ['6.4', 'Four layers stack, then Governance wraps them all.'], ['10.0', 'A slow pan across the run console for run 0042.'], ['14.0', 'The ladder of trust, L0 to L3.'], ['17.2', 'Spend counts up to $1.70 of $5.00, stage by stage.'], ['20.0', 'Wordmark and “Every run, on the record.”']].map(s => `<tr><td style="width:44px;font-family:var(--m);font-size:11.5px;color:var(--muted)">${s[0]}s</td><td style="text-align:left;font-family:var(--b);font-size:13px;color:var(--text)">${s[1]}</td></tr>`).join(''));

/* ---------- DOWNLOADS ---------- */
inits.downloads = () => heroField('fldDl', 'dl-wave', { cell: 11 });
const files = [['Lockup · glass', 'assets/img/lockup.png', 'PNG · 974 × 278', '#090B0A', ''], ['Lockup · black', 'assets/img/lockup.png', 'Use the black filter version', '#F5F6F3', 'inkimg'], ['Lockup · white', 'assets/img/lockup.png', 'For dark print', '#171D19', 'whiteimg'], ['Mark · glass', 'assets/img/mark.png', 'PNG · 339 × 278', '#090B0A', ''], ['Wordmark · white, mint X', 'assets/img/wordmark.png', 'PNG · 527 × 87', '#090B0A', ''], ['Wordmark · ink', 'assets/img/wordmark-ink.png', 'PNG · 527 × 87', '#F5F6F3', ''], ['Brand reel', 'assets/AlterX-brand-reel.mp4', 'MP4 · 1080 × 1920 · 24 s', '#090B0A', 'reel']];
put('#dl', files.map(f => `<div class="file"><div class="pv" style="background:${f[3]}">${f[4] === 'reel' ? `<img class="ph" src="assets/img/reel-poster.jpg" alt="">` : `<img class="${f[4]}" src="${f[1]}" alt="">`}</div><b>${f[0]}</b><span>${f[2]}</span><div class="row"><a class="btn" href="${f[1]}" target="_blank" rel="noopener">Open</a><button class="btn" data-c="${f[1]}">Copy path</button></div></div>`).join(''));
const phs = ['hero-ice', 'imagery-marbles', 'sea', 'dl-wave', 'product-edge', 'voice-face', 'apps-tower', 'logo-cube', 'colour-shadow', 'type-vase', 'grade-natural', 'grade-mist', 'grade-ink', 'grade-mint', 'curve', 'ooh-billboard', 'ooh-ivy'];
put('#dlp', phs.map(n => `<div class="file"><div class="pv"><img class="ph" src="${T(n)}" alt="" loading="lazy" style="filter:blur(0)"></div><b>${n}</b><span>JPG · 1800 px</span><div class="row"><a class="btn" href="${P(n)}" target="_blank" rel="noopener">Open</a><button class="btn" data-c="${P(n)}">Copy path</button></div></div>`).join(''));
$$('[data-c]').forEach(b => b.onclick = () => copy(b.dataset.c, 'Path copied'));
// thumbnails are tiny; swap in the full photo for the download previews once visible
const big = new IntersectionObserver((es, ob) => es.forEach(e => { if (e.isIntersecting) { e.target.src = e.target.src.replace('-t.jpg', '.jpg'); ob.unobserve(e.target); } }));
$$('#dlp img').forEach(i => big.observe(i));
const cred = [['Ice cubes', 'Default Cameraman', 'three-stacked-ice-cubes-with-swirling-patterns-R9FV2_CTeJk'], ['Glass marbles', 'Default Cameraman', 'cluster-of-clear-glass-marbles-on-black-background-sR0uQhS-mPo'], ['Glass edge', 'Alexandru Ant', 'close-up-of-a-curved-glass-edge-with-colorful-light-reflections-w3GNltMdZVg'], ['Face through water', 'Aleksandra Sapozhnikova', 'woman-holding-glass-of-water--fjn-XLscvw'], ['Curved glass shadows', 'Declan Sun', 'curved-glass-reflecting-shadows-on-a-textured-surface-49XhqDbKWOc'], ['Vase and hand shadow', 'Sina Gulder', 'glass-vase-with-hand-shadow-TCKpGA8ybP4'], ['Refracted light', 'Sina Gulder', 'refracted-light-patterns-on-white-surface-lAyaGmdWfzI'], ['Glass of water shadow', 'zeliha turk', 'glass-of-water-with-light-refractions-Z31n9hsVaa8'], ['Billboard', 'personalgraphic.com', 'an-empty-billboard-in-the-middle-of-a-city-t0lLGHhnh8w'], ['Ivy wall frames', 'Jannet Serhan', 'two-empty-billboards-in-front-of-a-wall-covered-in-ivy-BynTDnLtsCM'], ['Tower at dusk', 'Elio Elio', 'modern-glass-building-illuminated-at-dusk-8YMbLoUWO_A'], ['Dark wave', 'Jack B', 'close-up-photo-of-black-water-at-daytime-o1radglopDA'], ['Night sea', 'Alexandre Nishimura', 'grayscale-photo-of-body-of-water-jNMPpSpi7mU']];
put('#cred', cred.map(c => `<li>${c[0]} · <a href="https://unsplash.com/photos/${c[2]}" target="_blank" rel="noopener">${c[1]}</a></li>`).join(''));
const slug = s => s.toLowerCase().replace(/[^a-z]+/g, '-').replace(/-$/, '');
const css = `:root {\n  /* AlterX palette */\n${pal.map(p => `  --ax-${slug(p[0])}: ${p[1]};`).join('\n')}\n  --ax-font-display: "Chillax", system-ui, sans-serif;\n  --ax-font-body: "Switzer", system-ui, sans-serif;\n  --ax-font-mono: "Azeret Mono", ui-monospace, monospace;\n  --ax-tracking-display: -0.02em;\n  --ax-space: 4px;\n  --ax-radius-sm: 8px; --ax-radius-md: 12px; --ax-radius-lg: 20px; --ax-radius-xl: 24px;\n}\n[data-mode="light"] {\n${tok.map(t => `  --${t[0].replace('/', '-')}: ${t[1]};`).join('\n')}\n}\n[data-mode="dark"] {\n${tok.map(t => `  --${t[0].replace('/', '-')}: ${t[2]};`).join('\n')}\n}`;
$('#cssOut').textContent = css;
const json = JSON.stringify({ palette: Object.fromEntries(pal.map(p => [p[0], p[1]])), light: Object.fromEntries(tok.map(t => [t[0], t[1]])), dark: Object.fromEntries(tok.map(t => [t[0], t[2]])), type: sc.map(s => ({ role: s[0], face: s[1], size: s[2], weight: s[3] })), space: 4, radius: [8, 12, 20, 24], motion: { hoverScale: 1.1, pressScale: .84, follow: .2, reach: .26, spring: { stiffness: 170, damping: 15 } } }, null, 2);
$('#cpCss').onclick = () => copy(css, 'CSS copied');
$('#cpJson').onclick = () => copy(json, 'JSON copied');

if (window.AXBook) AXBook({ $, $$, put, P, T, inits, heroField, toast, copy, lum });
drawNav();
route();
}
