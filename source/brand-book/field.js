/* AlterX Transmission field.
   A photo is resampled into a grid of small four-point stars (the mark's silhouette).
   Star size follows the light in the photo; only the brightest light turns mint.
   new TField(canvas, imgSrc, {cell, mint, tone:'dark'|'light', fit:'cover', lens})
   .draw({reveal, gather, lx, ly})  reveal: 0..1 left-to-right build; gather: 0..1 pull to centre */
(function () {
  const hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
  function star(c, x, y, r, rot) {
    const k = .2, cs = Math.cos(rot), sn = Math.sin(rot);
    const P = (a, b) => [x + a * cs - b * sn, y + a * sn + b * cs];
    const t = P(0, -r), rr = P(r, 0), b = P(0, r), l = P(-r, 0), q1 = P(k * r, -k * r), q2 = P(k * r, k * r), q3 = P(-k * r, k * r), q4 = P(-k * r, -k * r);
    c.moveTo(t[0], t[1]); c.quadraticCurveTo(q1[0], q1[1], rr[0], rr[1]); c.quadraticCurveTo(q2[0], q2[1], b[0], b[1]);
    c.quadraticCurveTo(q3[0], q3[1], l[0], l[1]); c.quadraticCurveTo(q4[0], q4[1], t[0], t[1]); c.closePath();
  }
  class TField {
    constructor(canvas, src, o = {}) {
      this.c = canvas; this.x = canvas.getContext('2d');
      this.o = Object.assign({ cell: 12, mint: .8, tone: 'dark', lens: 0, gamma: .8, min: .06, rot: -.38, posX: .5, posY: .5 }, o);
      this.setSrc(src);
    }
    setSrc(src) {
      this.key = '';
      this.ready = new Promise(res => { const im = new Image(); im.onload = () => { this.img = im; this.key = ''; res(this); }; im.src = window.AXSRC ? AXSRC(src) : src; });
      return this.ready;
    }
    sample() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2), r = this.c.getBoundingClientRect();
      this.W = r.width; this.H = r.height; this.c.width = Math.round(r.width * dpr); this.c.height = Math.round(r.height * dpr); this.dpr = dpr;
      const cols = Math.max(1, Math.floor(r.width / this.o.cell)), rows = Math.max(1, Math.floor(r.height / this.o.cell));
      const s = document.createElement('canvas'); s.width = cols; s.height = rows; const sx = s.getContext('2d', { willReadFrequently: true });
      const im = this.img, ar = im.width / im.height, car = cols / rows;
      let sw = im.width, sh = im.height, ox = 0, oy = 0;
      if (ar > car) { sw = im.height * car; ox = (im.width - sw) * this.o.posX; } else { sh = im.width / car; oy = (im.height - sh) * this.o.posY; }
      sx.drawImage(im, ox, oy, sw, sh, 0, 0, cols, rows);
      const d = sx.getImageData(0, 0, cols, rows).data, L = new Float32Array(cols * rows);
      for (let i = 0; i < cols * rows; i++) L[i] = (d[i * 4] * .2126 + d[i * 4 + 1] * .7152 + d[i * 4 + 2] * .0722) / 255;
      this.cols = cols; this.rows = rows; this.L = L; this.key = r.width + 'x' + r.height;
    }
    draw(p = {}) {
      if (!this.img) return;
      const r = this.c.getBoundingClientRect(); if (this.key !== r.width + 'x' + r.height) this.sample();
      const { reveal = 1, gather = 0, lx = -1e4, ly = -1e4, lens = this.o.lens } = p;
      const c = this.x, d = this.dpr, cs = this.W / this.cols, rs = this.H / this.rows, o = this.o, dark = o.tone === 'dark';
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, this.W, this.H);
      const R = Math.min(this.W, this.H) * .28, cx = this.W / 2, cy = this.H / 2;
      const base = dark ? '245,246,243' : '9,11,10', mint = dark ? '53,239,192' : '0,103,71';
      const paths = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];   // dim, mid, bright, mint
      for (let j = 0; j < this.rows; j++) for (let i = 0; i < this.cols; i++) {
        let v = this.L[j * this.cols + i]; if (!dark) v = 1 - v;
        v = Math.pow(v, o.gamma);
        let x = (i + .5) * cs, y = (j + .5) * rs;
        const h = hash(i, j), t = (reveal * 1.25 - (i / this.cols) - h * .25) / .2;
        if (t <= 0) continue;
        let k = Math.min(1, t);
        let lensK = 0;
        if (lens) { const dx = x - lx, dy = y - ly, dd = dx * dx + dy * dy; lensK = Math.exp(-dd / (R * R * .35)) * lens; }
        let size = Math.min(cs, rs) * .62 * v * (1 + lensK * 1.1) * k;
        if (gather > 0) { const g = Math.min(1, Math.max(0, gather * 1.6 - h * .6)), e = g * g * (3 - 2 * g); x += (cx - x) * e; y += (cy - y) * e; size *= 1 - e * .85; }
        if (size < Math.min(cs, rs) * o.min * .62) continue;
        const isMint = v > o.mint - lensK * .25;
        const bucket = isMint ? 3 : v > .6 ? 2 : v > .3 ? 1 : 0;
        star(paths[bucket], x, y, size, o.rot + lensK * .8);
      }
      const al = dark ? [.38, .62, .9, 1] : [.45, .7, .92, 1];
      for (let b = 0; b < 4; b++) { c.fillStyle = `rgba(${b === 3 ? mint : base},${al[b]})`; c.fill(paths[b]); }
    }
    live(target, opts = {}) {
      target = target || this.c; let lx = -1e4, ly = -1e4, raf = 0, started = false;
      this.rev = 0;
      const go = () => { raf = 0; if (started) this.draw({ reveal: this.rev, lx, ly, lens: this.o.lens }); };
      const q = () => { if (!raf) raf = requestAnimationFrame(go); };
      this.redraw = q;
      target.addEventListener('pointermove', e => { const r = this.c.getBoundingClientRect(); lx = e.clientX - r.left; ly = e.clientY - r.top; q(); });
      target.addEventListener('pointerleave', () => { lx = ly = -1e4; q(); });
      new ResizeObserver(() => q()).observe(this.c);
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const dur = opts.dur || 1400; let token = 0;
      this.play = () => {
        started = true; const my = ++token;
        if (reduce) { this.rev = 1; q(); return; }
        const t0 = performance.now();
        const an = () => { if (my !== token) return; const k = Math.min(1, (performance.now() - t0) / dur); this.rev = 1 - Math.pow(1 - k, 3); this.draw({ reveal: this.rev, lx, ly, lens: this.o.lens }); if (k < 1) requestAnimationFrame(an); };
        requestAnimationFrame(an);
      };
      this.ready.then(() => {
        new IntersectionObserver((es, ob) => { if (es[es.length - 1].isIntersecting) { this.play(); ob.disconnect(); } }, { threshold: .15 }).observe(this.c);
      });
      return this;
    }
  }
  window.TField = TField; window.drawStar = star;
})();
