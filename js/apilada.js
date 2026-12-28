/* La apilada: arrancás de atrás de mitad de cancha con la pelota pegada al pie y te salen tres, uno atrás del otro.
   Con cada uno se cierra un aro alrededor del botón ▲: hay que tocar cuando se pone verde. Cada aro tiene su ritmo.
   Si pasás a los tres, quedás mano a mano con el arquero. Todo lo de esta jugada vive en this.apl, para no chocar con las demás. */
const APILA = {
  V: 5.700, Y0: 47,
  /* Los lujos. d: cuánto dura · n: lo que se lee */
  LUJOS: { recorte: { d: .550, n: '¡Recorte!' }, cano: { d: .620, n: '¡Caño!' }, ruleta: { d: .620, n: '¡Ruleta!' }, sombrero: { d: .780, n: '¡Sombrero!' } },
  ORD: ['el primero', 'el segundo', 'el tercero'],
  su: u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }
};
Object.assign(Jugada.prototype, {
  armarApila() {
    const s = this.sp, V = APILA.V, Y0 = APILA.Y0, g = shuffle([1.500, 1.950]), T1 = 1.800, T = [T1, T1 + g[0], T1 + g[0] + g[1]], du = [1.150, ...shuffle([.920, .680])], lj = shuffle(['recorte', 'cano', 'ruleta', 'sombrero']), blando = this.calmo || !this.enTres ? 1.350 : 1; let di = chance(.5) ? 1 : -1;
    this.fase = 'qte'; this.objetivo = 'Te salen tres: apilalos'; this.mx = rnd(-6, 6); this.my = Y0; this.vo3 = 0;
    this.apl = { x: this.mx, cx: this.mx, fx: rnd(-3, 3), i: 0, ok: 0, per: 0, L: T.map((t, i) => { di = -di; return { e: 'd', n: [5, 2, 6][i], T: t, du: du[i], y: Y0 - V * t, x: this.mx * .5 + rnd(-2, 2), dir: di, lj: lj[i], ven: lerp(.070, .128, s.q) * [1.150, 1, .900][i] * blando, cu: i ? pick([1, 1.500, .750]) : 1, st: 'va', fig: i === 2 && s.fig?.pos === 'DEF' ? s.fig : undefined }; }) }; this.arqQ = { e: 'g', n: 1 };
    this.pel = { x: this.mx, y: this.my - .900, z: .110 }; this.camQ(1);
  },
  camQ(d) { const a = this.apl; a.cx += (this.mx * .900 - a.cx) * (1 - Math.exp(-d * 5)); /* corrida al costado, para que tu jugador no tape al que viene */ const la = a.la ||= (this.mx > 0 ? -1 : 1) * 1.900; this.camara(a.cx + la, this.my + 5.600, 2.850, a.cx * .850 - la * .350, this.my - 9, .235, 1.050); },
  /* Un toque en cualquier lado vale por el botón */
  toqueQ() {
    const a = this.apl, r = a.L[a.i]; if (!r || this.llego || this.per || r.mal || this.t < r.T - r.du) return; const e = this.t - r.T; if (Math.abs(e) > r.ven) { r.mal = e < 0 ? 'Te apuraste' : 'Llegaste tarde'; a.no = this.t; SND.uh(); vib(40); return; }
    const fino = Math.abs(e) < r.ven * .380, l = APILA.LUJOS[r.lj]; r.st = 'paso'; r.t1 = this.t; r.x1 = r.x; a.mov = { t: this.t, dir: r.dir, lj: r.lj, d: l.d, x0: this.mx, bx: this.pel.x }; a.ok++; if (fino) a.per++; a.i++; a.txt = { t: this.t, s: l.n, c: fino ? '#ffe04a' : '#7dff6a', b: fino ? '¡Clavado!' : '' };
    SND.toca(); SND.kick(.200); SND.aplauso(.250 + .200 * a.ok); vib(fino ? [20, 30, 20] : 20); this.golpe?.(fino ? .050 : .030, .140, .040); this.p3?.est.alienta(.350 + .200 * a.ok);
  },
  pierdeQ(r, m) {
    this.per = this.t; r.st = 'roba'; r.t1 = this.t; this.msg = m; this.bueno = 0; const a = this.apl; a.px = this.pel.x; a.py = this.pel.y; SND.kick(.400); SND.uh(); vib([40, 40, 80]); if (this.enTres) this.vo3 = { t: this.t, x: this.mx, y: this.my, em: [-r.dir * rnd(.400, 1.200), 2.300], a: (chance(.5) ? 1 : -1) * rnd(.900, 1.250) };
  },
  pasoQ(d) {
    const a = this.apl, t = this.t, V = APILA.V, su = APILA.su, r = a.L[a.i];
    if (this.per) { const u = t - this.per; this.pel = { x: a.px + u * (2.600 - u) * (a.L[a.i].dir > 0 ? -1 : 1), y: a.py + u * (1.800 - u * .600), z: .110 }; if (u > this.dura3(1.300)) return this.fin({ r: 'gambetaMal', n: a.ok }); return; }
    if (this.llego) { if (t - this.llego > .950) return this.fin({ r: 'gambeta', n: 3, fino: a.per }); }
    this.my = Math.max(11.500, this.my - V * (this.llego ? .800 : 1) * d); a.x += (a.fx - a.x) * .220 * d;
    /* el amague corre el cuerpo para un lado y de ahí sigue */ const m = a.mov; if (m) { const u = (t - m.t) / m.d, k = su(u / .600); a.x += m.dir * 1.250 * (k - (m.k || 0)); m.k = k; if (u >= 1) a.mov = null; } this.mx = a.x;
    for (const q of a.L) { if (q.st === 'va') { const f = q.T - t; q.y = APILA.Y0 - V * q.T - .950 - clamp(f, 0, 3) * 1.500; q.x += (this.mx + Math.sin(t * 3 + q.n) * .250 - q.x) * (1 - Math.exp(-d * (f < 1.300 ? 6 : 1.200))); } else { const u = t - q.t1; q.x = q.x1 - q.dir * (q.lj === 'cano' || q.lj === 'sombrero' ? .200 : 1.700) * su(u / .550); } }
    if (r && !this.llego) { if (r.mal ? t >= r.T - .060 : t > r.T + r.ven) { return this.pierdeQ(r, `${r.mal || 'Llegaste tarde'}: te la sacó ${APILA.ORD[a.i]}`); } }
    if (!r && !this.llego && t - a.L[2].t1 > .750) { this.llego = t; this.msg = '¡Quedaste mano a mano!'; this.bueno = 1; SND.aplauso(1); this.p3?.est.alienta(1); }
    /* la pelota: pegada al pie, salvo cuando pasa por entre las piernas o por arriba */
    const pa = .720 + .300 * Math.abs(Math.sin(t * 8)), P = this.pel = { x: this.mx + Math.sin(t * 8) * .070, y: this.my - pa, z: .110 }, w = a.mov; if (w) { const u = clamp((t - w.t) / w.d, 0, 1), on = Math.sin(u * Math.PI); if (w.lj === 'cano' || w.lj === 'sombrero') { P.x = lerp(w.bx, P.x, su((u - .500) * 2)); P.y -= on * 1.150; if (w.lj === 'sombrero') P.z += on * 2.150; } else if (w.lj === 'recorte') P.x += w.dir * .380 * on; else { P.x += Math.sin(u * 6.283) * .380 * w.dir; P.y += on * .420; } }
    const paso = Math.floor(t * 2.800); if (paso !== this.tp) { this.tp = paso; SND.bote(.140); } this.camQ(d);
  },
  listaQ() { const a = this.apl, s = this.sp; return [...a.L.map(q => ({ id: q, x: q.x, y: q.y, k: s.rk, n: q.n, run: q.st === 'va', frente: 1, caido: q.st === 'va' ? 0 : .700 })), { id: this.arqQ, x: this.mx * .120, y: 1.200, k: s.gk, n: 1, gk: 1, frente: 1 }, { id: 'yo', x: this.mx, y: this.my, k: s.kit, n: s.num, run: !this.per, yo: 1, caido: this.per ? .900 : 0 }]; },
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
    if (q.id === 'yo') { if (this.per) { if (this.vo3) m.hace('caer', { d: .600, em: this.vo3.em }); else m.hace('lamento', { w: 1 }); return null; } if (m.ac) m.ac = null; if (w) { const u = clamp((t - w.t) / w.d, 0, 1); if (w.lj === 'ruleta') { const g = Math.PI + 6.283 * APILA.su(u) * w.dir; m.rum = g; return [x + Math.sin(g) * 5, y + Math.cos(g) * 5]; } m.lean = w.dir * (w.lj === 'recorte' ? .400 : .200) * Math.sin(u * Math.PI); } return [x + (w ? w.dir * 3 : 0), y - 9]; }
    if (q.id.e === 'g') { m.hace('lista'); return [this.mx, this.my]; } const r = q.id;
    if (r.st === 'va') { if (r.T - t < .550) m.hace('alerta'); else if (m.ac) m.ac = null; return [this.mx, this.my]; }
    if (r.st === 'roba') { m.hace('barrer', { d: .400 }); return [this.mx, this.my + 2]; } const u = t - r.t1;
    if (r.lj === 'cano') { m.hace('caer', { d: .500, em: [-r.dir * .900, 1.300] }); return null; } if (r.lj === 'sombrero') { if (u < .700) m.hace('salto', { d: .600 }); else m.hace('lamento', { w: 0 }); return u < .400 ? [this.mx, this.my] : [this.pel.x, this.pel.y]; }
    m.hace('barrer', { d: .420 }); return [x - r.dir * 5, y + 2.500];
  }
});
Object.defineProperty(Jugada.prototype, 'enTres', { get() { return !!this.p3 || this.es3; }, configurable: true });
Object.defineProperty(Jugada3D.prototype, 'es3', { get() { return true; }, configurable: true });
