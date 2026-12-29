/* El quite: el uno a uno al revés. El delantero te encara y amaga; vos retrocedés mirándolo y movés el stick cuando se la lleva de verdad.
   La regla para leerlo es una sola y se cumple siempre: en el amague se mueve el cuerpo y la pelota queda quieta; cuando sale, se mueve la pelota.
   Costado: lo acompañás · arriba: metés la pierna cuando se le va larga. Todo el estado vive en this.mar; las fases son 'quite' y 'quiteFin' (this.qr es el resultado).
   En pantalla y acá, la derecha es x positiva y él viene hacia y más grande */
const MARCA = {
  /* d: cuánto dura · ar: con artículo, para el relato · desde: a partir de qué dificultad aparece */
  A: { cuerpo: { n: 'Amague', ar: 'el amague', d: .46, desde: 0 }, bicicleta: { n: 'Bicicleta', ar: 'la bicicleta', d: .52, desde: 0 }, pisada: { n: 'Pisada', ar: 'la pisada', d: .54, desde: .25 }, doble: { n: 'Doble bicicleta', ar: 'la doble bicicleta', d: .92, desde: .45 } },
  T0: 1.3, G: 2.75, X: 1.05,
  vistos(x) { try { const n = +(localStorage.getItem('potrero:marca') || 0); if (x && n < 9) localStorage.setItem('potrero:marca', n + 1); return n; } catch { return 9; } },
  /* Lo que va a hacer: uno o más amagues y la salida. s: para qué lado (0, se le va larga de frente) */
  libreto(d) {
    const n = 1 + (Math.random() < .3 + d * .6 ? 1 : 0) + (Math.random() < d * .55 ? 1 : 0), L = []; let t = this.T0, s = chance(.5) ? 1 : -1, an = '';
    for (let i = 0; i < n; i++) { const k = pick(Object.keys(this.A).filter(k => this.A[k].desde <= d && k !== an)); an = k; if (i && chance(.65)) s = -s; L.push({ k, s, t, d: this.A[k].d }); t += this.A[k].d + rnd(.08, .4); }
    return { L, tx: t + rnd(0, .25), s: chance(.22) ? 0 : chance(.62) ? -s : s, gi: d > .5 && chance(.35) };
  }
};
Object.assign(Jugada.prototype, {
  armarQuite() {
    this.objetivo = 'Mirá la pelota, no el cuerpo'; this.fase = 'quite'; this.mx = -MARCA.X; this.my = 40; this.rx = 0; this.D = 9; this.qy = this.my; this.mar = { ...MARCA.libreto(clamp(this.sp.d, 0, 1)), cx: 0, st: [0, 0], arm: 0, nu: MARCA.vistos() };
    this.pel = { x: 0, y: this.my - this.D + .62, z: .11 }; this.camM();
  },
  /* Cuánto tiempo tenés desde que mueve la pelota. Sin cámara lenta hace falta un poco más, y las primeras veces también */
  tiempoM() { const { q, d } = this.sp, nu = this.mar.nu; return clamp(lerp(.98, .8, clamp(d, 0, 1)) + (q - .5) * .26, .6, 1.12) * (this.calmo || !this.enTres ? 1.22 : 1) * (nu < 2 ? 1.4 : nu < 4 ? 1.18 : 1); },
  /* Vos quedás a la izquierda y la cámara un poco alta: el que la lleva y la pelota se ven siempre */
  camM() { const x = this.camx ?? this.mar.cx, y = this.camy ?? this.my; this.camara(x + .4, y + 5.8, 3.5, x + .12, y - 8, .285, 1.04); },
  /* ---------- el stick ---------- */
  /* Vale apenas lo empujás: no hace falta soltar. Tiene que volver al medio para valer de nuevo */
  stickM(x, y, n) {
    const M = this.mar; if (!M || this.fase !== 'quite') return; if (n === 2) { M.o = null; M.st = [0, 0]; M.arm = 1; return; } const b = this.lugarU(); if (n === 0) { M.o = Math.hypot(x - b.x, y - b.y) < b.r * 1.25 ? [b.x, b.y] : [x, y]; M.arm = 1; } if (!M.o) return;
    let u = (x - M.o[0]) / (b.r * .8), v = (y - M.o[1]) / (b.r * .8); const l = Math.hypot(u, v); if (l > 1) { u /= l; v /= l; } M.st = [u, v]; if (l < .35) M.arm = 1; if (l < .6 || !M.arm) return; M.arm = 0; if (v > Math.abs(u)) return; this.meteM(Math.abs(u) > -v ? Math.sign(u) : 0);
  },
  /* s: -1 izquierda, 1 derecha, 0 mete la pierna */
  meteM(s) {
    const M = this.mar; if (this.fase !== 'quite' || M.dec || this.t < MARCA.T0) return; const u = this.t - M.tx, bien = s === M.s, r = u / M.V; M.dec = { s, u }; const mal = () => chance(.38) ? 'falta' : 'paso';
    if (u < -.08) { /* te jugaste antes de que saliera: se va para el otro lado, o te la pasa entre las piernas */ const f = mal(); M.ca = !s && f === 'paso'; M.s = s ? -s : chance(.5) ? 1 : -1; this.cierraM(f, M.ca ? '¡Te tiró un caño!' : M.L.some(a => this.t >= a.t) ? 'Te comiste el amague' : 'Te apuraste'); }
    else if (bien) this.cierraM(r <= .78 ? 'quite' : 'lateral', r <= .4 ? '¡Se la leíste entera!' : '', r <= .4); else { M.ca = !s; this.cierraM(M.ca ? 'paso' : mal(), M.ca ? '¡Te tiró un caño!' : 'Era para el otro lado'); }
  },
  cierraM(qr, msg, lim) {
    const M = this.mar; this.fase = 'quiteFin'; this.t0 = this.t; this.qr = qr; M.lim = lim ? 1 : 0; M.f = { x: this.mx, y: this.my, rx: this.rx, ry: this.my - this.D, bx: this.pel.x, by: this.pel.y }; M.st = [0, 0]; this.msg = msg && qr !== 'falta' ? msg : { quite: '¡Quite limpio!', lateral: 'La mandaste al lateral', falta: 'Falta', paso: 'Te pasó' }[qr]; this.bueno = qr === 'quite'; MARCA.vistos(1); SND.kick(.4); if (this.bueno) { SND.aplauso(lim ? .85 : .6); this.golpe?.(.05, .3, .04, [30, 30, 50]); } else vib([40, 40, 60]); if (qr === 'falta') SND.pito(); if (qr === 'paso') SND.uh();
  },
  /* ---------- un cuadro ---------- */
  pasoM(d) {
    const M = this.mar, t = this.t, su = AMAG.su, V = 1.7; if (this.fase === 'quiteFin') return this.pasoMf(d);
    M.V ||= this.tiempoM(); /* se te viene, frena a un par de metros y te mide mientras retrocedés */ const k = su(t / MARCA.T0), w = t - M.tx, x0 = this.rx; this.my += V * d * k; M.cx = Math.sin(t * .9) * .28; let g = lerp(9, MARCA.G, k), bx = M.cx, by = .62 + .1 * Math.sin(t * 7) * (1 - k), cu = 0;
    M.am = null; for (const a of M.L) if (t >= a.t && t < a.t + a.d) { const q = (t - a.t) / a.d; M.am = a; cu = a.k === 'doble' ? a.s * .34 * Math.sin(q * Math.PI * 2) : a.k === 'pisada' ? 0 : a.s * .36 * Math.sin(q * Math.PI); if (a.k === 'pisada') by -= .3 * Math.sin(q * Math.PI); }
    if (w >= 0) { /* salió: primero la pelota, el cuerpo la sigue */ if (!M.ya) { M.ya = 1; SND.kick(.25); vib(12); } const s = M.s, z = w / M.V; if (s) { bx += s * 1.75 * (1 - Math.exp(-w * 5.5)); cu = s * 1.5 * su(w / .55); g -= 1.95 * su(z); by += .35 * su(w / .4); } else { by += 1.05 * (1 - Math.exp(-w * 6)); g -= .75 * su(z); } if (z > 1) { this.rx = M.cx + cu; this.D = g; this.qy = this.my; this.pel = { x: bx, y: this.my - g + by, z: .11 }; return this.cierraM('paso', 'Te quedaste mirando'); } }
    this.rx = M.cx + cu; this.D = g; this.qy = this.my; this.pel = { x: bx, y: this.my - g + by, z: .11 }; this.mx += (M.cx - MARCA.X - this.mx) * (1 - Math.exp(-d * 4)); M.vr = (this.rx - x0) / Math.max(d, .001); const pa = Math.floor(t * 2.7); if (pa !== this.tp) { this.tp = pa; SND.bote(.12); } this.camM();
  },
  /* Cómo termina */
  pasoMf(d) {
    const M = this.mar, F = M.f, w = this.t - this.t0, su = AMAG.su, qr = this.qr, s = M.s; this.camx ??= M.cx; this.camy ??= this.my;
    if (qr === 'quite') { /* llega, se la saca y sale jugando */ const k = su(w / .26), z = Math.max(0, w - .3), av = 5.6 * z * z / (z + .45); const X = F.bx - (s || .4) * .15, Y = F.by + .5; this.mx = lerp(F.x, X, k) + (s || 1) * .55 * su(z / .6); this.my = lerp(F.y, Y, k) - av; this.rx = F.rx - (s || 1) * .25 * su(w / .5); this.D = this.my - (F.ry + .5 * su(w / .5)); const e = su((w - .16) / .22); this.pel = { x: lerp(F.bx, this.mx + .05, e), y: lerp(F.by, this.my - .62 - .2 * Math.abs(Math.sin(w * 8)), e), z: .11 }; this.camx += (this.mx + .7 - this.camx) * (1 - Math.exp(-d * 5)); this.camy += (this.my - this.camy) * (1 - Math.exp(-d * 4)); }
    else if (qr === 'lateral') { const l = s || (M.l0 ||= chance(.5) ? 1 : -1), k = su(w / .3), z = Math.max(0, w - .16); this.mx = lerp(F.x, F.bx - l * .55, k); this.my = lerp(F.y, F.by + .55, k); this.rx = F.rx + l * .5 * su(w / .7); this.D = this.my - (F.ry + .9 * su(w / .8)); this.pel = { x: F.bx + l * z * (12 - z * 3), y: F.by + z * 1.5, z: .11 + Math.max(0, 2.2 * z - 3.2 * z * z) }; }
    else if (qr === 'paso') { /* sigue de largo, por el lado que quedó libre */ const c = M.dec?.s, l = s || 1, v = 6.4, y = F.ry + 3.2 * w + (v - 3.2) * w * w / (w + .5), X = l > 0 ? 2.5 : -2.4; this.rx = lerp(F.rx, this.camx + X, su(w / .6)); this.mx = F.x + (c || 0) * 1.05 * su(w / .32); this.my = F.y - (c === 0 ? .55 : .15) * su(w / .3); this.D = this.my - y; const e = su(w / .35), b = M.ca ? lerp(F.bx, F.x, su(w / .22)) : F.bx; this.pel = M.ca && w < .55 ? { x: lerp(b, this.rx, su((w - .3) / .3)), y: F.by + 5.4 * w, z: .11 } : { x: lerp(F.bx, this.rx, e), y: lerp(F.by, y + .8 + .2 * Math.sin(w * 9), M.ca ? su((w - .5) / .3) : e), z: .11 }; if (M.ca && w >= .55) { const q = su((w - .55) / .3); this.pel.x = this.rx; this.pel.y = lerp(F.by + 5.4 * w, y + .8, q); } }
    this.qy = this.my; this.camM(); if (w > this.dura3(qr === 'quite' ? 1.5 : 1.25)) this.fin({ r: qr, am: M.L[M.L.length - 1].k, lim: M.lim, ca: M.ca ? 1 : 0 });
  },
  listaM() {
    const f = this.fase === 'quiteFin', w = f ? this.t - this.t0 : 0; return [{ id: 'rv', x: this.rx, y: this.my - this.D, k: this.sp.rk, n: 10, run: !f || this.qr === 'paso', caido: f && this.qr === 'falta' ? Math.min(1, w * 4) : 0, frente: 1 }, { id: 'yo', x: this.mx, y: this.my, k: this.sp.kit, n: this.sp.num, yo: 1, run: !f || this.qr === 'quite', lean: f && this.qr !== 'quite' ? .5 : 0 }];
  },
  /* ---------- en pantalla ---------- */
  hudM() {
    const c = this.c, W = this.W, H = this.H, M = this.mar, t = this.t, b = this.lugarU(), w = t - M.tx, a = M.am; c.save();
    /* la pelota marcada: amarilla mientras la tiene quieta, verde cuando se la lleva */ { const p = this.pr(this.pel.x, this.pel.y, .11), ya = w >= 0; c.globalAlpha = clamp((t - .5) / .4, 0, 1); c.strokeStyle = ya ? '#7dff6a' : '#ffe04a'; c.lineWidth = ya ? 5 : 3; c.beginPath(); c.arc(p.x, p.y, Math.max(12, p.s * .24) + (ya ? 5 : Math.sin(t * 6) * 1.5), 0, 7); c.stroke(); if (ya && M.nu < 3) { /* las primeras veces, además, una flecha */ const an = M.s ? (M.s > 0 ? 0 : Math.PI) : Math.PI / 2; c.save(); c.translate(p.x, p.y); c.rotate(an); c.fillStyle = '#7dff6a'; c.strokeStyle = '#14161a'; c.lineWidth = 3; c.beginPath(); c.moveTo(58, 0); c.lineTo(32, -17); c.lineTo(32, 17); c.closePath(); c.stroke(); c.fill(); c.restore(); } } c.restore(); c.save();
    /* cómo se llama lo que está haciendo */ if (a) { const p = this.pr(this.rx, this.my - this.D, 2.2), s = MARCA.A[a.k].n; c.font = '800 16px Figtree, Arial, sans-serif'; const z = c.measureText(s).width + 22, x = clamp(p.x, z / 2 + 6, W - z / 2 - 6), y = Math.max(p.y - 8, 86); c.fillStyle = 'rgba(12,14,18,.85)'; c.beginPath(); c.roundRect(x - z / 2, y - 27, z, 27, 7); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(s, x, y - 8); }
    c.globalAlpha = clamp((t - .25) / .3, 0, 1); const [vx, vy] = M.st, X = b.x, Y = b.y, li = t >= MARCA.T0; c.fillStyle = 'rgba(12,14,18,.62)'; c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3; c.beginPath(); c.arc(X, Y, b.r, 0, 7); c.fill(); c.stroke(); if (w >= 0) { const k = clamp(1 - w / M.V, 0, 1); c.strokeStyle = k < .3 ? '#ff5446' : '#7dff6a'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.arc(X, Y, b.r + 9, -Math.PI / 2, -Math.PI / 2 + k * 6.283); c.stroke(); }
    for (const [i, on] of [[0, vy < -.5 && -vy > Math.abs(vx)], [1, vx > .5], [3, vx < -.5]]) { c.save(); c.translate(X, Y); c.rotate(i * Math.PI / 2); c.fillStyle = on ? '#ffe04a' : li ? 'rgba(255,255,255,.9)' : 'rgba(255,255,255,.4)'; c.beginPath(); c.moveTo(0, -b.r * .92); c.lineTo(b.r * .2, -b.r * .66); c.lineTo(-b.r * .2, -b.r * .66); c.fill(); c.restore(); }
    const kx = X + vx * b.r * .6, ky = Y + vy * b.r * .6, g = c.createRadialGradient(kx - 6, ky - 8, 2, kx, ky, b.r * .42); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#c9ccd2'); c.fillStyle = g; c.strokeStyle = '#14161a'; c.lineWidth = 3; c.beginPath(); c.arc(kx, ky, b.r * .4, 0, 7); c.fill(); c.stroke(); c.restore();
    this.cartel(this.objetivo, 30); this.cartel(PC ? 'Stick o flechas ◀ ▲ ▶, para donde salga la pelota' : 'Mové el stick para donde salga la pelota', H - 14);
  }
});
Object.assign(Jugada3D.prototype, {
  /* El gesto de cada uno. Devuelve hacia dónde mira */
  actM(m, q, x, y) {
    const M = this.mar, f = this.fase === 'quiteFin', qr = this.qr, t = this.t, w = f ? t - this.t0 : t - M.tx; m.lean = 0;
    if (q.id === 'yo') {
      const el = [this.rx, this.my - this.D]; if (!f) { m.hace('marca', { w: 0, l: 0 }); return el; }
      if (qr === 'quite') { if (w < .34) { m.hace('estira', { d: .22, w: 0 }); return [this.pel.x, this.pel.y - 1]; } m.ac = null; return [x, y - 9]; }
      if (qr === 'lateral') { m.hace('barrer', { d: .34 }); return [M.f.bx, M.f.by - 3]; }
      const c = M.dec?.s; if (w < .62) { if (c === 0) m.hace('estira', { d: .22, w: M.ca ? 1 : 0 }); else if (c) { m.hace('quiebra', { l: c, d: .62, f: 1 }); return [x + c * 5, y - 5]; } else m.hace('marca', { w: 0, l: 0 }); return el; } m.hace('lamento', { w: 1 }); return [this.rx, this.my - this.D];
    }
    if (f) { if (qr === 'paso') { m.ac = null; return null; } if (qr === 'quite') { if (M.lim) { m.hace('caer', { d: .5, em: [-(M.s || 1) * 1.2, 1.1] }); return null; } if (w < .45) { m.hace('quiebra', { l: M.s || 1, d: .5, f: 1.1 }); return [x + (M.s || 1) * 3, y + 5]; } m.hace('lamento', { w: 0 }); return [this.mx, this.my]; } if (w > .5) m.hace('lamento', { w: 0 }); return w > .5 ? [this.pel.x, this.pel.y] : [x, y + 9]; }
    const a = M.am; if (w >= 0) { const s = M.s; if (M.gi && s && w < .5) { const g = 6.283 * AMAG.su(w / .5) * -s; m.rum = g; m.hace('quiebra', { l: s, d: .6, f: .5 }); return [x + Math.sin(g) * 5, y + Math.cos(g) * 5]; } if (s) { m.hace('quiebra', { l: s, d: .55, f: 1 }); m.lean = -s * .3 * Math.sin(clamp(w / .5, 0, 1) * Math.PI); return [x + s * 4, y + 6]; } m.ac = null; return [x, y + 9]; }
    if (!a) { if (['bici', 'pisa'].includes(m.ac?.n) && m.ac.t > m.ac.d || m.ac?.n === 'quiebra') m.ac = null; return [x, y + 9]; } const u = (t - a.t) / a.d;
    if (a.k === 'cuerpo') { m.lean = -a.s * .34 * Math.sin(u * Math.PI); return [x + a.s * 3.2 * Math.sin(u * Math.PI), y + 8]; } if (a.k === 'pisada') m.hace('pisa', { d: a.d, l: 0 }); else m.hace('bici', { d: a.d, ve: a.k === 'doble' ? 2 : 1, l: a.s }); return [x, y + 9];
  }
});
