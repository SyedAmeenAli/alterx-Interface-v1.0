/* Hand-drawn rendering for AlterX diagrams, built on Rough.js (MIT). */
(function () {
  if (!window.rough) return;
  const NS = 'http://www.w3.org/2000/svg';
  const base = { stroke: 'currentColor', strokeWidth: 1.5, roughness: 1.7, bowing: 1.6 };
  let seedN = 7;

  /* SVG diagram: replace rects, lines and paths with rough strokes */
  window.sketchSvg = function (svg) {
    const rc = rough.svg(svg);
    svg.classList.add('sketched');
    svg.querySelectorAll('rect').forEach(r => {
      if (r.classList.contains('r2') || r.classList.contains('hx')) { r.remove(); return; }
      const x = +r.getAttribute('x'), y = +r.getAttribute('y'), w = +r.getAttribute('width'), h = +r.getAttribute('height');
      const g = r.closest('g');
      const dash = (g && g.classList.contains('dash')) || r.classList.contains('tg');
      const seed = seedN++;
      const opts = Object.assign({}, base, { seed, strokeLineDash: dash ? [8, 7] : undefined, roughness: dash ? 1.2 : base.roughness });
      if (g && g.classList.contains('ly') && !g.classList.contains('gov')) {
        const f = rc.rectangle(x + 3, y + 3, w - 6, h - 6, { seed, roughness: 2.2, fill: '#35EFC0', fillStyle: 'hachure', hachureGap: 7, hachureAngle: -41, fillWeight: 1.1, stroke: 'none' });
        f.setAttribute('class', 'rfill'); r.before(f);
      }
      const o = rc.rectangle(x, y, w, h, opts); o.setAttribute('class', 'rline');
      r.before(o);
      r.setAttribute('class', 'hit');
    });
    svg.querySelectorAll('line.ar,line.ax').forEach(l => {
      const [x1, y1, x2, y2] = ['x1', 'y1', 'x2', 'y2'].map(a => +l.getAttribute(a));
      const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'rarrow');
      g.appendChild(rc.line(x1, y1, x2, y2, Object.assign({}, base, { seed: seedN++, roughness: 1.3, strokeWidth: 1.4 })));
      if (l.classList.contains('ar') || l.getAttribute('marker-end')) g.appendChild(head(rc, x1, y1, x2, y2));
      if (l.classList.contains('ax')) g.classList.add('rax');
      l.replaceWith(g);
    });
    svg.querySelectorAll('path.ar').forEach(p => {
      const d = p.getAttribute('d');
      const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'rarrow');
      g.appendChild(rc.path(d, Object.assign({}, base, { seed: seedN++, roughness: 1.2, strokeWidth: 1.4 })));
      const nums = d.match(/-?\d+(\.\d+)?/g).map(Number);
      const n = nums.length;
      g.appendChild(head(rc, nums[n - 4], nums[n - 3], nums[n - 2], nums[n - 1]));
      p.replaceWith(g);
    });
  };
  function head(rc, x1, y1, x2, y2) {
    const a = Math.atan2(y2 - y1, x2 - x1), L = 11, s = .5;
    const p1 = [x2 - L * Math.cos(a - s), y2 - L * Math.sin(a - s)], p2 = [x2 - L * Math.cos(a + s), y2 - L * Math.sin(a + s)];
    return rc.linearPath([p1, [x2, y2], p2], Object.assign({}, base, { seed: seedN++, roughness: .9, strokeWidth: 1.5 }));
  }

  /* HTML boxes: a rough outline drawn in an overlay that follows the box size */
  const SEL = '.lnode,.chain .cs,.flow>div,.at-root,.at-kids>div,.nest div';
  const LINES = '.chain .cx', UPS = '.lback';
  function overlay(el, kind) {
    let svg = el.querySelector(':scope>svg.rough');
    if (!svg) { svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'rough'); svg.setAttribute('aria-hidden', 'true'); el.prepend(svg); el.dataset.seed = seedN++; }
    const w = el.offsetWidth, h = el.offsetHeight;
    if (!w || !h) return;
    if (svg.dataset.wh === w + 'x' + h) return;
    svg.dataset.wh = w + 'x' + h;
    svg.setAttribute('width', w + 12); svg.setAttribute('height', h + 12);
    svg.setAttribute('viewBox', `-6 -6 ${w + 12} ${h + 12}`);
    while (svg.firstChild) svg.firstChild.remove();
    const rc = rough.svg(svg), seed = +el.dataset.seed;
    if (kind === 'u') {
      svg.appendChild(rc.linearPath([[0, -4], [0, h], [w, h], [w, -4]], Object.assign({}, base, { seed, roughness: 1.3, strokeLineDash: [7, 6] })));
      return;
    }
    if (kind === 'line') {
      const red = el.classList.contains('f');
      svg.appendChild(rc.line(0, 0, w, 0, Object.assign({}, base, { seed, roughness: 1.4, strokeLineDash: red ? [7, 6] : undefined, stroke: red ? '#E5484D' : 'currentColor' })));
      return;
    }
    const f = rc.rectangle(4, 4, w - 8, h - 8, { seed, roughness: 2.2, fill: '#35EFC0', fillStyle: 'hachure', hachureGap: 7, hachureAngle: -41, fillWeight: 1.1, stroke: 'none' });
    f.setAttribute('class', 'rfill'); svg.appendChild(f);
    const dash = el.classList.contains('v');
    const o = rc.rectangle(1, 1, w - 2, h - 2, Object.assign({}, base, { seed, strokeLineDash: dash ? [7, 6] : undefined }));
    o.setAttribute('class', 'rline'); svg.appendChild(o);
  }
  const ro = new ResizeObserver(es => es.forEach(e => overlay(e.target, e.target.matches(LINES) ? 'line' : e.target.matches(UPS) ? 'u' : 'box')));
  function scan() {
    document.querySelectorAll(SEL).forEach((el, i) => { if (!el.dataset.sk) { el.dataset.sk = 1; el.style.setProperty('--tilt', ((i % 3) - 1) * .45 + 'deg'); ro.observe(el); } });
    document.querySelectorAll(LINES + ',' + UPS).forEach(el => { if (!el.dataset.sk) { el.dataset.sk = 1; ro.observe(el); } });
  }
  window.sketchScan = scan;
  document.addEventListener('DOMContentLoaded', scan);
  window.addEventListener('load', scan);
  window.addEventListener('hashchange', () => setTimeout(scan, 50));
})();

/* keep big chapter titles inside their hero on any screen */
(function () {
  function fit() {
    document.querySelectorAll('.page.on .hero h1, .hero h1').forEach(h => {
      const hero = h.closest('.hero'); if (!hero || !hero.offsetWidth) return;
      h.style.fontSize = '';
      const room = hero.clientWidth - 48, w = h.scrollWidth;
      if (w > room) h.style.fontSize = (parseFloat(getComputedStyle(h).fontSize) * room / w).toFixed(1) + 'px';
    });
  }
  let t; const later = () => { clearTimeout(t); t = setTimeout(fit, 60); };
  window.addEventListener('load', fit); window.addEventListener('resize', later);
  window.addEventListener('hashchange', () => setTimeout(fit, 80));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();
