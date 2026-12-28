/* La apilada: arrancás de la mitad de la cancha con la pelota pegada al pie y te salen tres, uno atrás del otro.
   Cada rival viene corriendo y se tira a sacártela; el aro del botón ▲ se pone verde justo cuando se juega. Si tocás ahí, él pasa de largo y vos salís para
   el otro lado. Si no tocás, llega a la pelota. Pasando a los tres quedás mano a mano. Todo lo de esta jugada vive en this.apl, para no chocar con las demás. */
const APILA = {
  Y0: 51, YF: 12.500, /* D: lo que tarda en llegarte desde que se tira · R: lo que pasa entre que se cierra el verde y te la saca */ D: .460, R: .160,
  /* Los lujos. d: cuánto dura · l: cuánto te abrís · ba: el rival se tira al piso (si no, mete la pierna parado) · n: lo que se lee */
  LUJOS: { recorte: { d: .520, l: 1.300, ba: 1, n: '¡Recorte!' }, cano: { d: .620, l: 1.050, n: '¡Caño!' }, ruleta: { d: .660, l: 1.100, n: '¡Ruleta!' }, sombrero: { d: .860, l: 1, n: '¡Sombrero!' } },
  ORD: ['el primero', 'el segundo', 'el tercero'],
  su: u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); },
  /* El ritmo de la corrida: acortás el paso antes de cada uno y salís disparado después. Devuelve a qué altura de la cancha estás en cada momento */
  ritmo(T) {
    const h = 1 / 120, N = 1320, fin = T[2] + 1.700, b = (t, a, z) => t <= a || t >= z ? 0 : Math.sin((t - a) / (z - a) * Math.PI), f = t => T.reduce((v, x) => v - .480 * b(t, x - .550, x + .250) + .420 * b(t, x + .150, x + .950), 1); let s = 0, tot = 0; const Y = [0];
    for (let i = 1; i <= N; i++) { s += f(i * h) * h; Y.push(s); if (i * h <= fin) tot = s; } const V = (this.Y0 - this.YF) / tot; return t => { const k = clamp(t / h, 0, N - 1.010), i = k | 0; return Math.max(11.500, this.Y0 - V * lerp(Y[i], Y[i + 1], k - i)); };
  }
};
Object.assign(Jugada.prototype, {
  armarApila() {
    const s = this.sp, Y0 = APILA.Y0, g = shuffle([1.800, 2.150]), T1 = 1.900, T = [T1, T1 + g[0], T1 + g[0] + g[1]], du = [1.200, ...shuffle([1.050, .820])], lj = shuffle(['recorte', 'cano', 'ruleta', 'sombrero']), blando = this.calmo || !this.enTres ? 1.350 : 1; let di = chance(.5) ? 1 : -1;
    this.fase = 'qte'; this.objetivo = 'Te salen tres: apilalos'; this.mx = rnd(-6, 6); this.my = Y0; this.vo3 = 0;
    this.apl = { x: this.mx, cx: this.mx, fx: rnd(-3, 3), fk: 0, i: 0, ok: 0, per: 0, yA: APILA.ritmo(T), L: T.map((t, i) => { di = -di; const ven = lerp(.070, .128, s.q) * [1.150, 1, .900][i] * blando; return { e: 'd', n: [5, 2, 6][i], T: t, du: du[i], dir: di, lj: lj[i], ven, tl: t + ven + APILA.R - APILA.D, y: 0, x: this.mx * .5 - di * rnd(1.500, 3), cu: i ? pick([1, 1.500, .750]) : 1, st: 'va', fig: i === 2 && s.fig?.pos === 'DEF' ? s.fig : undefined }; }) }; this.arqQ = { e: 'g', n: 1 };
    for (const r of this.apl.L) this.rivalQ(r, 0); this.pel = { x: this.mx, y: this.my - .900, z: .110 }; this.camQ(1);
  },
  camQ(d) { const a = this.apl; a.cx += (this.mx * .900 - a.cx) * (1 - Math.exp(-d * 4)); /* corrida al costado, para que tu jugador no tape al que viene */ const la = a.la ||= (this.mx > 0 ? -1 : 1) * 1.900; this.camara(a.cx + la, this.my + 5.900, 3, a.cx * .850 - la * .350, this.my - 9, .240, 1.050); },
  /* Dónde está cada rival: corre hacia vos, se tira a donde ibas a estar y sigue de largo */
  rivalQ(r, d) {
    const a = this.apl, t = this.t, D = APILA.D, ba = APILA.LUJOS[r.lj].ba, llega = tc => a.yA(tc) - (ba ? 1 : 1.550);
    if (t < r.tl) { const u = r.tl - t; r.y = llega(r.tl + D) - (ba ? 3.100 : 2.300) - 4.800 * Math.min(u, 1.150) - 1.500 * Math.max(0, u - 1.150); const ob = a.x - r.dir * (.700 + .900 * clamp(u - .200, 0, 1)); r.x += clamp(ob - r.x, -3.200 * d, 3.200 * d); return; }
    if (!r.S) { r.S = [r.x, r.y]; r.E = [a.x - r.dir * .700, llega(r.tl + D)]; }
    /* si no lo engañaste, corrige y va a la pelota */ if (r.st !== 'paso' && (r.mal || t > r.T + r.ven)) r.E[0] += (this.mx - r.E[0]) * (1 - Math.exp(-d * 16));
    const p = (t - r.tl) / D, [sx, sy] = r.S, [ex, ey] = r.E, k = p < 1 ? ba ? p : 1 - (1 - p) * (1 - p) : 1, w = Math.max(0, t - r.tl - D), l = Math.hypot(ex - sx, ey - sy) || 1, de = ba ? 2.300 * (1 - Math.exp(-w * 3)) : 0; r.x = lerp(sx, ex, k) + (ex - sx) / l * de; r.y = lerp(sy, ey, k) + (ey - sy) / l * de;
  },
  /* Un toque en cualquier lado vale por el botón */
  toqueQ() {
    const a = this.apl, r = a.L[a.i]; if (!r || this.llego || this.per || r.mal || this.t < r.T - r.du) return; const e = this.t - r.T; if (Math.abs(e) > r.ven) { r.mal = e < 0 ? 'Te apuraste' : 'Llegaste tarde'; a.no = this.t; SND.uh(); vib(40); return; }
    const fino = Math.abs(e) < r.ven * .380, l = APILA.LUJOS[r.lj]; r.st = 'paso'; r.t1 = this.t; if (this.t < r.tl) r.tl = this.t; a.mov = { t: this.t, dir: r.dir, lj: r.lj, d: l.d, l: l.l, k: 0, bx: this.pel.x, by: this.pel.y, r }; a.ok++; if (fino) a.per++; a.i++; a.txt = { t: this.t, s: l.n, c: fino ? '#ffe04a' : '#7dff6a', b: fino ? '¡Clavado!' : '' };
    SND.toca(); SND.kick(.200); SND.aplauso(.250 + .200 * a.ok); vib(fino ? [20, 30, 20] : 20); this.golpe?.(fino ? .050 : .030, .140, .040); this.p3?.est.alienta(.350 + .200 * a.ok);
  },
  pierdeQ(r, m) {
    this.per = this.t; r.st = 'roba'; r.t1 = this.t; this.msg = m; this.bueno = 0; const a = this.apl; /* los que faltaban ya no se tiran */ for (const q of a.L) if (q !== r && q.st === 'va') { q.st = 'mira'; q.tl = 1e9; } a.px = this.pel.x; a.py = this.pel.y; SND.kick(.400); SND.uh(); vib([40, 40, 80]); if (this.enTres) this.vo3 = { t: this.t, x: this.mx, y: this.my, em: [-r.dir * rnd(.400, 1.200), 2.300], a: (chance(.5) ? 1 : -1) * rnd(.900, 1.250) };
  },
  pasoQ(d) {
    const a = this.apl, t = this.t, su = APILA.su, r = a.L[a.i];
    if (this.per) { for (const q of a.L) if (q.S && q.st !== 'mira') this.rivalQ(q, d); const u = t - this.per; this.pel = { x: a.px + u * (2.600 - u) * (a.L[a.i].dir > 0 ? -1 : 1), y: a.py + u * (1.800 - u * .600), z: .110 }; if (u > this.dura3(1.300)) return this.fin({ r: 'gambetaMal', n: a.ok }); return; }
    if (this.llego) { if (t - this.llego > .950) return this.fin({ r: 'gambeta', n: 3, fino: a.per }); }
    this.my = a.yA(t); a.x += (a.fx - a.x) * .180 * d;
    /* primero el amague para el lado donde él se tira; con el toque, el cambio de dirección */ const fa = r && !r.mal && !this.llego ? -r.dir * .420 * su(1 - (r.T - .080 - t) / .400) : 0; a.fk += (fa - a.fk) * (1 - Math.exp(-d * 14));
    const m = a.mov; if (m) { const u = (t - m.t) / m.d, q = 1 - clamp(u / .850, 0, 1), k = 1 - q * q; a.x += m.dir * m.l * (k - m.k); m.k = k; if (u >= 1) a.mov = null; } this.mx = a.x + a.fk;
    for (const q of a.L) this.rivalQ(q, d);
    if (r && !this.llego && t >= Math.max(r.tl + APILA.D, r.T + r.ven + .020)) return this.pierdeQ(r, `${r.mal || 'Llegaste tarde'}: te la sacó ${APILA.ORD[a.i]}`);
    if (!r && !this.llego && t - a.L[2].t1 > .850) { this.llego = t; this.msg = '¡Quedaste mano a mano!'; this.bueno = 1; SND.aplauso(1); this.p3?.est.alienta(1); }
    /* la pelota: pegada al pie, salvo cuando pasa por entre las piernas o por arriba y la vas a buscar del otro lado */
    const pa = .720 + .300 * Math.abs(Math.sin(t * 8)), P = this.pel = { x: this.mx + Math.sin(t * 8) * .070, y: this.my - pa, z: .110 }, w = a.mov;
    if (w) { const u = clamp((t - w.t) / w.d, 0, 1), on = Math.sin(u * Math.PI); if (w.lj === 'cano' || w.lj === 'sombrero') { const fy = a.yA(w.t + w.d) - pa, y = lerp(w.by, fy, 1 - Math.pow(1 - u, 1.700)), ry = Math.min(w.by - .300, w.r.y), k = (w.by - y) / Math.max(.300, w.by - ry); P.y = y; P.x = k < 1 ? lerp(w.bx, w.r.x, k) : lerp(w.r.x, P.x, su((ry - y) / Math.max(.300, ry - fy))); if (w.lj === 'sombrero') P.z += 2.700 * Math.sin(Math.PI * Math.pow(u, .800)); } else if (w.lj === 'recorte') P.x += w.dir * .420 * on; else { P.x += Math.sin(u * 6.283) * .380 * w.dir; P.y += on * .420; } }
    const paso = Math.floor(t * 2.800); if (paso !== this.tp) { this.tp = paso; SND.bote(.140); } this.camQ(d);
  },
  listaQ() { const a = this.apl, s = this.sp; return [...a.L.map(q => ({ id: q, x: q.x, y: q.y, k: s.rk, n: q.n, run: q.st === 'va' && this.t < q.tl, frente: 1, caido: q.S && APILA.LUJOS[q.lj].ba ? .700 : 0 })), { id: this.arqQ, x: this.mx * .120, y: 1.200, k: s.gk, n: 1, gk: 1, frente: 1 }, { id: 'yo', x: this.mx, y: this.my, k: s.kit, n: s.num, run: !this.per, yo: 1, caido: this.per ? .900 : 0 }]; },
  hudQ() {
    const c = this.c, W = this.W, H = this.H, a = this.apl, t = this.t, r = a.L[a.i], R = Math.min(50, W * .125), bx = W / 2, by = H - R - 58; if (this.vo3) return;
    /* cuántos van */ for (let i = 0; i < 3; i++) { const x = W / 2 + (i - 1) * 34; c.fillStyle = i < a.ok ? '#7dff6a' : 'rgba(255,255,255,.250)'; c.strokeStyle = 'rgba(12,14,18,.850)'; c.lineWidth = 2.500; c.beginPath(); c.arc(x, 34, 11, 0, 7); c.fill(); c.stroke(); if (i < a.ok) { c.strokeStyle = '#14161a'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 5, 34); c.lineTo(x - 1, 38.500); c.lineTo(x + 5.500, 29.500); c.stroke(); } }
    if (a.txt && t - a.txt.t < .800 && !this.msg) { const y = H * .260 - (t - a.txt.t) * 18; this.cartel(a.txt.s, y, 1, a.txt.c); if (a.txt.b) this.cartel(a.txt.b, y + 30); }
    if (!r || this.llego || this.per) return; const f = r.T - t, on = f <= r.du, ve = on && !r.mal && Math.abs(f) <= r.ven, k = on ? Math.pow(clamp(1 - f / r.du, 0, 1), r.cu) : 0;
    /* a quién hay que pasar */ if (!a.txt || t - a.txt.t > .700) { const p = this.pr(r.x, r.y, 2.150), z = 11 + 3 * Math.sin(t * 9); if (p.z > 1) { c.fillStyle = ve ? '#7dff6a' : '#ffe04a'; c.strokeStyle = 'rgba(12,14,18,.800)'; c.lineWidth = 2.500; c.beginPath(); c.moveTo(p.x - z, p.y - z * 1.500); c.lineTo(p.x + z, p.y - z * 1.500); c.lineTo(p.x, p.y); c.closePath(); c.fill(); c.stroke(); } }
    const col = r.mal ? '#ff5446' : ve ? '#7dff6a' : on ? '#ffe04a' : 'rgba(255,255,255,.450)'; c.fillStyle = r.mal ? 'rgba(120,24,20,.850)' : ve ? '#1f9d3a' : 'rgba(12,14,18,.780)'; c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.arc(bx, by, R, 0, 7); c.fill(); c.stroke();
    c.fillStyle = on ? '#ffffff' : 'rgba(255,255,255,.550)'; c.beginPath(); c.moveTo(bx, by - R * .440); c.lineTo(bx + R * .460, by + R * .320); c.lineTo(bx - R * .460, by + R * .320); c.closePath(); c.fill();
    if (on && !r.mal) { c.strokeStyle = 'rgba(12,14,18,.550)'; c.lineWidth = ve ? 14 : 11; const q = R * lerp(2.900, 1.040, k); c.beginPath(); c.arc(bx, by, q, 0, 7); c.stroke(); c.strokeStyle = col; c.lineWidth = ve ? 9 : 6; c.beginPath(); c.arc(bx, by, q, 0, 7); c.stroke(); }
    this.cartel(r.mal ? r.mal : PC ? 'Flecha ▲ o espacio cuando el aro se pone verde' : 'Tocá ▲ cuando el aro se pone verde', H - 18);
  }
});
Object.assign(Jugada3D.prototype, {
  /* El gesto de cada uno. Devuelve hacia dónde mira */
  actQ(m, q, x, y) {
    const a = this.apl, w = a.mov, t = this.t; m.lean = 0;
    if (q.id === 'yo') {
      if (this.per) { if (this.vo3) m.hace('caer', { d: .600, em: this.vo3.em }); else m.hace('lamento', { w: 1 }); return null; } if (!w) { if (m.ac && m.ac.n !== 'quiebra') m.ac = null; m.lean = -a.fk * .400; return [x + a.fk * 2, y - 9]; }
      const u = clamp((t - w.t) / w.d, 0, 1), on = Math.sin(Math.pow(u, .700) * Math.PI); if (w.lj === 'ruleta') { const g = Math.PI + 6.283 * APILA.su(u) * w.dir; m.rum = g; m.hace('quiebra', { l: w.dir, d: w.d, f: .500 }); return [x + Math.sin(g) * 5, y + Math.cos(g) * 5]; }
      m.hace('quiebra', { l: w.dir, d: w.d, f: w.lj === 'recorte' ? 1 : .600 }); m.lean = -w.dir * (w.lj === 'recorte' ? .360 : .220) * on; return [x + w.dir * 5 * on, y - 9];
    }
    if (q.id.e === 'g') { m.hace('lista'); return [this.mx, this.my]; } const r = q.id, L = APILA.LUJOS[r.lj], D = APILA.D;
    if (t < r.tl || !r.S) { if (r.st === 'mira') m.hace('alerta'); else if (m.ac) m.ac = null; return [this.mx, this.my]; }
    if (L.ba) { if (!r.pa) { r.pa = 1; SND.bote(.300); } m.hace('barrer', { d: .400 }); return [r.E[0] + (r.E[0] - r.S[0]) * 3, r.E[1] + (r.E[1] - r.S[1]) * 3]; }
    const u = r.st === 'paso' ? t - r.t1 : 0, ab = r.lj === 'cano' || r.lj === 'sombrero' ? 1 : 0;
    if (r.st !== 'paso' || u < .300) { if (r.lj === 'sombrero' && u > .080) m.hace('salto', { d: .600 }); else m.hace('estira', { d: .300, w: r.st === 'paso' && ab ? 1 : 0 }); return r.st === 'paso' ? [r.E[0], r.E[1] + 9] : [this.mx, this.my]; }
    if (r.lj === 'ruleta') { m.hace('caer', { d: .500, em: [-r.dir * 1.100, 1.500] }); return null; }
    if (r.lj === 'sombrero' && u < .650) return [this.pel.x, this.pel.y]; if (r.lj === 'cano' && u < .550) return [r.E[0], r.E[1] + 9]; m.hace('lamento', { w: 0 }); return [this.pel.x, this.pel.y];
  }
});
Object.defineProperty(Jugada.prototype, 'enTres', { get() { return !!this.p3 || this.es3; }, configurable: true });
Object.defineProperty(Jugada3D.prototype, 'es3', { get() { return true; }, configurable: true });
