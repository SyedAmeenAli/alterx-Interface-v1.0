/* AlterX living mark.
   The real glass mark (raster) is cut into a 22x22 triangle mesh and redrawn every frame
   with Canvas 2D, so it runs everywhere (no WebGL needed) and renders the same in video.
   Spring physics move, scale and stretch it; each vertex is pulled toward the pointer
   (the arm you point at reaches out) while the far side draws in; a press squashes it
   and the release sends a ripple through the glass. Light splits mint/white at the bend.

   new AlterMark(canvas, {src, size, follow, reach})
   .live(targetElement)        pointer driven
   .simulate(pointerAt, t)     deterministic replay: pointerAt(time) -> {x,y,over,down} (css px) */
(function () {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const N = 22;

  function tri(ctx, img, sx0, sy0, sx1, sy1, sx2, sy2, x0, y0, x1, y1, x2, y2) {
    // grow the destination triangle a little from its centroid to hide hairline seams
    const cx = (x0 + x1 + x2) / 3, cy = (y0 + y1 + y2) / 3, g = 0.9;
    const e = (x, y) => { const dx = x - cx, dy = y - cy, l = Math.hypot(dx, dy) || 1; return [x + dx / l * g, y + dy / l * g]; };
    const [a0, b0] = e(x0, y0), [a1, b1] = e(x1, y1), [a2, b2] = e(x2, y2);
    ctx.save(); ctx.beginPath(); ctx.moveTo(a0, b0); ctx.lineTo(a1, b1); ctx.lineTo(a2, b2); ctx.closePath(); ctx.clip();
    const d = sx0 * (sy2 - sy1) - sx1 * sy2 + sx2 * sy1 + (sx1 - sx2) * sy0;
    if (Math.abs(d) < 1e-6) { ctx.restore(); return; }
    const a = -(sy0 * (x2 - x1) - sy1 * x2 + sy2 * x1 + (sy1 - sy2) * x0) / d;
    const b = (sy1 * y2 + sy0 * (y1 - y2) - sy2 * y1 + (sy2 - sy1) * y0) / d;
    const c = (sx0 * (x2 - x1) - sx1 * x2 + sx2 * x1 + (sx1 - sx2) * x0) / d;
    const dd = -(sx1 * y2 + sx0 * (y1 - y2) - sx2 * y1 + (sx2 - sx1) * y0) / d;
    const ee = (sx0 * (sy2 * x1 - sy1 * x2) + sy0 * (sx1 * x2 - sx2 * x1) + (sx2 * sy1 - sx1 * sy2) * x0) / d;
    const f = (sx0 * (sy2 * y1 - sy1 * y2) + sy0 * (sx1 * y2 - sx2 * y1) + (sx2 * sy1 - sx1 * sy2) * y0) / d;
    ctx.transform(a, b, c, dd, ee, f); ctx.drawImage(img, 0, 0); ctx.restore();
  }

  class AlterMark {
    constructor(canvas, o = {}) {
      this.c = canvas; this.ctx = canvas.getContext('2d');
      this.o = Object.assign({ size: .56, src: 'assets/img/mark.png', follow: .2, reach: 1 }, o);
      this.off = document.createElement('canvas'); this.octx = this.off.getContext('2d');
      this.params = { stiff: 170, damp: 15, hoverScale: 1.1, pressScale: .84, rad: .55, chroma: 1, glint: 1, reachAmt: .26, contract: .10 };
      this.vx = new Float32Array((N + 1) * (N + 1)); this.vy = new Float32Array((N + 1) * (N + 1)); this.vb = new Float32Array((N + 1) * (N + 1));
      this.reset();
      this.ready = new Promise((res, rej) => {
        const img = new Image(); img.onload = () => {
          const b = document.createElement('canvas'); b.width = img.width; b.height = img.height; const bx = b.getContext('2d');
          bx.fillStyle = '#000'; bx.fillRect(0, 0, b.width, b.height); bx.drawImage(img, 0, 0);
          this.img = b; this.o.aspect = img.width / img.height; res(this);
        }; img.onerror = rej; img.src = window.AXSRC ? AXSRC(this.o.src) : this.o.src;
      });
    }
    reset() {
      this.s = { ox: 0, oy: 0, vx: 0, vy: 0, sc: 1, vs: 0, rot: 0, vr: 0, reach: 0, vre: 0, cx: 0, cy: 0, pvx: 0, pvy: 0, st: 0, sa: 0, time: 0, rip: [0, 0, -9], down: false, lx: 1, ly: -.4, first: true };
    }
    size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2), r = this.c.getBoundingClientRect();
      const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
      if (this.c.width !== w || this.c.height !== h) { this.c.width = w; this.c.height = h; this.off.width = w; this.off.height = h; }
      this.dpr = dpr; this.W = r.width; this.H = r.height;
    }
    step(p, dt) {
      const s = this.s, P = this.params, cx = this.W / 2, cy = this.H / 2;
      s.time += dt;
      const lx = p.x - cx, ly = p.y - cy;
      if (s.first) { s.cx = lx; s.cy = ly; s.first = false; }
      const nvx = (lx - s.cx) / dt, nvy = (ly - s.cy) / dt, k = Math.min(1, dt * 10);
      s.pvx += (clamp(nvx, -4000, 4000) - s.pvx) * k; s.pvy += (clamp(nvy, -4000, 4000) - s.pvy) * k;
      s.cx = lx; s.cy = ly;
      const sp = (cur, vel, tgt, kk, d) => { vel += ((tgt - cur) * kk - vel * d) * dt; return [cur + vel * dt, vel]; };
      const on = p.over ? 1 : 0, lim = Math.min(this.W, this.H) * .22;
      const tx = on ? clamp(lx * this.o.follow, -lim, lim) : 0, ty = on ? clamp(ly * this.o.follow, -lim, lim) : 0;
      [s.ox, s.vx] = sp(s.ox, s.vx, tx, P.stiff * .6, P.damp * .8);
      [s.oy, s.vy] = sp(s.oy, s.vy, ty, P.stiff * .6, P.damp * .8);
      const tsc = p.down ? P.pressScale : on ? P.hoverScale : 1 + Math.sin(s.time * 1.4) * .018;
      if (s.down && !p.down) { s.rip = [lx - s.ox, ly - s.oy, s.time]; s.vs += 2.2; }
      s.down = p.down;
      [s.sc, s.vs] = sp(s.sc, s.vs, tsc, P.stiff * 1.6, P.damp * .9);
      const trot = on ? clamp(s.pvx * .00018, -.32, .32) : Math.sin(s.time * .6) * .04;
      [s.rot, s.vr] = sp(s.rot, s.vr, trot, P.stiff * .5, P.damp * .7);
      [s.reach, s.vre] = sp(s.reach, s.vre, on * this.o.reach * (p.down ? .35 : 1), P.stiff * .5, P.damp * .9);
      const speed = Math.hypot(s.pvx, s.pvy);
      s.st += (clamp(speed * .00011, 0, .2) * on - s.st) * Math.min(1, dt * 8);
      if (speed > 30) s.sa = Math.atan2(s.pvy, s.pvx);
      const ang = Math.atan2(ly - s.oy, lx - s.ox), kl = Math.min(1, dt * 4);
      s.lx += (Math.cos(ang) - s.lx) * kl; s.ly += (Math.sin(ang) - s.ly) * kl;
    }
    mesh() {
      const s = this.s, P = this.params, d = this.dpr;
      const hh = Math.min(this.H * this.o.size / 2, this.W * this.o.size / 2 / this.o.aspect), hw = hh * this.o.aspect;
      const ca = Math.cos(s.sa), sa = Math.sin(s.sa), a1 = 1 + s.st, a2 = 1 - s.st * .6;
      const m00 = ca * ca * a1 + sa * sa * a2, m01 = ca * sa * (a1 - a2), m11 = sa * sa * a1 + ca * ca * a2;
      const cr = Math.cos(s.rot), sr = Math.sin(s.rot);
      const M0 = (cr * m00 - sr * m01) * s.sc, M1 = (sr * m00 + cr * m01) * s.sc, M2 = (cr * m01 - sr * m11) * s.sc, M3 = (sr * m01 + cr * m11) * s.sc;
      const px = (s.cx - s.ox) / s.sc, py = (s.cy - s.oy) / s.sc, ux = cr * px + sr * py, uy = -sr * px + cr * py;
      const rad = hh * 2 * P.rad, rt = s.time - s.rip[2], ccx = this.W / 2 + s.ox, ccy = this.H / 2 + s.oy;
      for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
        const k = j * (N + 1) + i, x = (i / N - .5) * 2 * hw, y = (j / N - .5) * 2 * hh;
        let tx = ux - x, ty = uy - y; const dist = Math.hypot(tx, ty) || 1;
        const w = Math.exp(-(dist * dist) / (rad * rad));
        const pull = Math.min(w * s.reach * hh * P.reachAmt, dist * .55);   // never past the pointer, so the glass never folds
        let dx = tx / dist * pull - x * (1 - w) * s.reach * P.contract;
        let dy = ty / dist * pull - y * (1 - w) * s.reach * P.contract;
        if (rt > 0 && rt < 2.4) {
          const rx = x - s.rip[0], ry = y - s.rip[1], rd = Math.hypot(rx, ry) || 1;
          const wave = Math.sin(rd * .045 - rt * 15) * Math.exp(-rt * 2.3) * Math.exp(-rd / (hh * 1.6));
          dx += rx / rd * wave * hh * .09; dy += ry / rd * wave * hh * .09;
        }
        dx += Math.sin(y * .02 + s.time * 1.3) * hh * .006; dy += Math.cos(x * .018 + s.time * 1.1) * hh * .006;
        this.vb[k] = Math.hypot(dx, dy) / hh;
        const X = x + dx, Y = y + dy;
        this.vx[k] = (ccx + M0 * X + M2 * Y) * d; this.vy[k] = (ccy + M1 * X + M3 * Y) * d;
      }
    }
    draw() {
      if (!this.img) return;
      this.mesh();
      const o = this.octx, c = this.ctx, img = this.img, iw = img.width, ih = img.height, s = this.s, P = this.params;
      o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.fillStyle = '#000'; o.fillRect(0, 0, this.off.width, this.off.height);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const a = j * (N + 1) + i, b = a + 1, cc = a + N + 1, dd = cc + 1;
        const u0 = i / N * iw, u1 = (i + 1) / N * iw, v0 = j / N * ih, v1 = (j + 1) / N * ih;
        tri(o, img, u0, v0, u1, v0, u0, v1, this.vx[a], this.vy[a], this.vx[b], this.vy[b], this.vx[cc], this.vy[cc]);
        tri(o, img, u1, v0, u1, v1, u0, v1, this.vx[b], this.vy[b], this.vx[dd], this.vy[dd], this.vx[cc], this.vy[cc]);
      }
      // glint: a soft light band clipped to the glass, its angle follows the pointer
      const g = P.glint * s.reach * .5;
      if (g > .02) {
        const W = this.off.width, H = this.off.height, cx = W / 2 + s.ox * this.dpr, cy = H / 2 + s.oy * this.dpr, L = Math.min(W, H) * .5;
        const gr = o.createLinearGradient(cx - s.lx * L, cy - s.ly * L, cx + s.lx * L, cy + s.ly * L);
        gr.addColorStop(.36, 'rgba(230,255,246,0)'); gr.addColorStop(.52, `rgba(220,255,240,${.5 * g})`); gr.addColorStop(.68, 'rgba(230,255,246,0)');
        const t = this.tmp || (this.tmp = document.createElement('canvas')), tx = t.getContext('2d');
        if (t.width !== W || t.height !== H) { t.width = W; t.height = H; }
        tx.globalCompositeOperation = 'source-over'; tx.fillStyle = gr; tx.clearRect(0, 0, W, H); tx.fillStyle = '#000'; tx.fillRect(0, 0, W, H); tx.fillStyle = gr; tx.fillRect(0, 0, W, H);
        tx.globalCompositeOperation = 'multiply'; tx.drawImage(this.off, 0, 0);   // light only where there is glass
        o.globalCompositeOperation = 'lighter'; o.drawImage(t, 0, 0); o.globalCompositeOperation = 'source-over';
      }
      // composite: split light (mint + white fringes) grows with the bend
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.c.width, this.c.height);
      const sh = (s.reach * 6 + Math.abs(s.sc - 1) * 26) * P.chroma * this.dpr;
      c.fillStyle = '#000'; c.fillRect(0, 0, this.c.width, this.c.height);
      if (sh > 1) {   // split light: a mint fringe leads, a cooler one trails
        c.globalCompositeOperation = 'lighter'; c.filter = 'hue-rotate(-20deg) saturate(1.8) brightness(.8)';
        c.globalAlpha = .22; c.drawImage(this.off, s.lx * sh, s.ly * sh);
        c.filter = 'hue-rotate(40deg) brightness(.7)'; c.globalAlpha = .14; c.drawImage(this.off, -s.lx * sh * .6, -s.ly * sh * .6);
        c.filter = 'none';
      }
      c.globalAlpha = 1; c.globalCompositeOperation = 'lighter'; c.drawImage(this.off, 0, 0); c.globalCompositeOperation = 'source-over';
    }
    live(target) {
      target = target || this.c; const p = { x: 0, y: 0, over: false, down: false };
      const loc = e => { const r = this.c.getBoundingClientRect(); p.x = e.clientX - r.left; p.y = e.clientY - r.top; };
      target.addEventListener('pointermove', e => { loc(e); p.over = true; });
      target.addEventListener('pointerenter', e => { loc(e); p.over = true; });
      target.addEventListener('pointerleave', () => { p.over = false; p.down = false; });
      target.addEventListener('pointerdown', e => { loc(e); p.over = true; p.down = true; });
      window.addEventListener('pointerup', () => { p.down = false; });
      this.pointer = p;
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      let last = performance.now(), vis = true;
      new IntersectionObserver(es => { vis = es[es.length - 1].isIntersecting; }).observe(this.c);
      const loop = now => {
        requestAnimationFrame(loop);
        if (!vis || document.hidden) { last = now; return; }
        this.size(); const dt = Math.min(.05, (now - last) / 1000); last = now;
        if (!p.over && !this.W) return;
        if (!p.over && p.x === 0 && p.y === 0) { p.x = this.W / 2; p.y = this.H / 2; }
        const n = Math.max(1, Math.ceil(dt / (1 / 120)));
        for (let i = 0; i < n; i++) this.step(reduce ? { x: this.W / 2, y: this.H / 2, over: false, down: false } : p, dt / n);
        this.draw();
      };
      this.ready.then(() => requestAnimationFrame(loop));
      return this;
    }
    simulate(pointerAt, t, fps = 120) {
      this.size(); this.reset(); const dt = 1 / fps, n = Math.round(t * fps);
      for (let i = 0; i < n; i++) this.step(pointerAt(i * dt), dt);
      this.draw();
    }
  }
  window.AlterMark = AlterMark;
})();
