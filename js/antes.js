/* La jugada previa: dos o tres segundos de cómo te llegó la pelota, con los mismos jugadores que después juegan.
   arma() elige un guion según la jugada y lo que dijo el relato (ctx). Cada guion marca por dónde corre cada uno (tk), los tramos de la pelota (bo)
   y los gestos (ev). El último cuadro es exactamente el primero de la jugada: la cámara y los jugadores llegan solos. Con corte: 1 (pelota parada) funde a negro */
const ANTES = {
  /* Se puede apagar en Ajustes. No sale en versión 2D, con la ayuda abierta ni con “menos movimiento” */
  va: J => J.p3 && T3.listo && !J.ay && !J.calmo && S.cfg.ant !== 0,
  arma(J, ctx = '') { if (!this.va(J)) return null; try { return new Previa(J, ctx); } catch (e) { console.warn('jugada previa', e); return null; } },
  /* Qué guiones le quedan bien a cada jugada. El texto manda: si habla de un córner, sale de un córner */
  elige(J, x) {
    const k = J.sp.k, v = J.sp.v || '', hay = r => r.test(x), al = L => L[Math.floor(Math.random() * L.length)];
    if (k === 'penal' || k === 'penalAtaja') return 'falta'; if (k === 'libre') return v === 'olimpico' ? 'afuera' : 'falta'; if (k === 'atajada') return v === 'barrera' ? 'falta' : v === 'cabeza' ? 'pelotazo' : v === 'mano' ? al(['robo', 'pelotazo']) : al(['robo', 'pared', 'pelotazo']); if (k === 'quite') return 'pared2';
    if (k === 'centro') return v === 'corner' ? 'afuera' : hay(/contra|robaste/i) ? 'robo' : al(['pelotazo', 'robo', 'pared']);
    if (['cabezazo', 'chilena'].includes(k)) return v === 'rebotado' ? 'palo' : hay(/c[oó]rner/i) ? 'esquina' : 'banda'; if (k === 'taco') return 'banda';
    if (k === 'volea') return hay(/c[oó]rner/i) && !hay(/rechaz|despej|rebot/i) ? 'esquina' : v === 'salido' || hay(/rechaz|despej|rebot|puños/i) ? 'despeje' : al(['banda', 'pelotazo', 'despeje']);
    if (k === 'apila') return al(['robo', 'pared']); if (['gambeta', 'dos', 'pase'].includes(k)) return hay(/larg|pelotazo/i) ? 'pelotazo' : al(['robo', 'robo', 'pelotazo', 'pared']);
    if (v === 'quemarropa' || v === 'boca' || v === 'vacio' || v === 'linea' || hay(/rebote|travesaño/i)) return 'rebote'; if (hay(/pared|devuelve|devuelva/i)) return 'pared'; if (hay(/robaste|robás|la sacaste|presi/i)) return 'robo'; if (v === 'largo' || v === 'salido' || hay(/pelotazo|larga|espalda|pic[aá]s/i)) return 'pelotazo'; return al(['robo', 'pared', 'pared', 'pelotazo']);
  }
};
class Previa {
  constructor(J, ctx) {
    const p = J.p3, at = this.at = J.fase === 'ataja', qu = J.fase === 'quite'; this.J = J; this.t = 0; this.tk = new Map(); this.bo = []; this.ev = []; this.corte = 0;
    /* Un cuadro escondido de la jugada: de ahí salen el lugar de cada uno y el de la pelota */
    J.dt = J.ds = .001; if (at) J.actAtaja(.001); else J.actores(.001);
    const T0 = [...p.Y, ...p.R].filter(m => m.raiz.visible); this.fi = T0.map(m => ({ m, x: m.x, y: m.y })); const c = at ? J.corr || (J.cen ? [J.cen.x, J.cen.y] : [J.sx, J.sy]) : null; this.b1 = at ? { x: c[0], y: c[1], z: .11 } : { ...J.pel }; if (at) J.pel = { ...this.b1 }; this.e1 = J.desde ? 2.150 : 1;
    /* A: el equipo que ataca, O: el otro. R es quien termina con la pelota */
    const libre = L => L.filter(m => m.i && m !== p.yo && !T0.includes(m)); this.A = libre(at || qu ? p.R : p.Y); this.O = libre(at || qu ? p.Y : p.R); this.R = at || qu ? J.de(at ? 'ti' : 'rv') : p.yo; this.arq = this.fi.find(q => q.m === (at ? p.yo : p.R[0]))?.m; this.nom = ANTES.elige(J, ctx);
    const e = this.b1, s = this.s = (['cabezazo', 'chilena', 'volea', 'taco'].includes(J.sp.k) ? J.lc : 0) || (Math.abs(e.x) > 8 ? -Math.sign(e.x) : Math.random() < .5 ? 1 : -1); this[this.nom](e, s, this.fi.find(q => q.m === this.R) || { x: e.x, y: e.y + .7 });
    /* El resto acompaña: los que atacan llegan corriendo, los que defienden retroceden */
    const pp = this.corte ? 1 : 0; for (const { m, x, y } of this.fi) { if (this.tk.has(m) || at && m === p.yo) continue; const g = m === this.arq, a = g ? 0 : this.nom === 'esquina' ? rnd(1.500, 4) : qu ? rnd(-8, -4) : rnd(5, 9.500), dx = g ? rnd(-1, 1) * .8 : rnd(-2.500, 2.500); this.k(m, 0, x + dx, g ? y : y + a).k(m, this.T, x + dx * .5 * pp, g ? y : y + a * .4 * pp); }
    this.ev.sort((a, b) => a[0] - b[0]); for (const m of [...p.Y, ...p.R]) { m.raiz.visible = false; if (m !== p.yo || !at) { m.ac = null; m.at3 = 0; } } for (const [m] of this.tk) { const [x, y] = this.pt(m, 0), [u, w] = this.pt(m, .1); m.pos(x, y); m.v = 4; m.lean = 0; m.mira(...(Math.hypot(u - x, w - y) > .05 ? [u, w] : [e.x, e.y]), 1); m.raiz.visible = true; } this.escala(1);
    /* Las dos cámaras, dichas igual: a qué punto del piso miran, desde dónde, qué tan lejos y con cuánto aumento */
    const q = J.cam, D = q.z / q.sp; this.c1 = { x: q.x + q.fx * q.cp * D, y: q.y + q.fy * q.cp * D, a: Math.atan2(q.fx, q.fy), p: Math.atan2(q.sp, q.cp), D, s: q.f / D, cy: q.cy }; const W = J.W, H = J.H, ve = W < H; this.c0 = { a: this.c1.a + s * (at ? -.3 : .3), p: ve ? .4 : .32, D: ve ? 16 : 17, s: ve ? W / 9.500 : W / 20, cy: H * .6 }; const [bx, by] = this.bola(0); this.L = [bx, by]; this.tb = J.desde ? 1.050 : .8;
  }
  /* ---------- con qué se escribe un guion ---------- */
  k(m, t, x, y) { let L = this.tk.get(m); if (!L) this.tk.set(m, L = []); L.push([t, clamp(x, -33, 33), clamp(y, .3, 80)]); return this; }
  /* Lleva la pelota */
  con(m, a, b) { this.bo.push({ a, b, m }); return this; }
  /* La patea en a y llega en b al punto q; h es cuánto se levanta */
  da(m, a, b, q, h = 0, f = .45) { this.bo.push({ a, b, de: m, q, h }); this.ev.push([a, () => { m.mira(q[0], q[1], 1); m.hace('patear', { re: 1, d: .7, t: .28 }); SND.kick(f); }]); return this; }
  rueda(a, b, p, q, h = 0) { this.bo.push({ a, b, p, q, h }); return this; }
  gesto(t, m, n, o = {}) { this.ev.push([t, () => m.hace(n, { re: 1, ...o })]); return this; }
  /* ---------- guiones ---------- */
  robo(e, s, r) {
    const [a, b] = this.A, o = this.O[0], B = [clamp(e.x + s * rnd(7, 10.500), -30, 30), e.y + rnd(5, 8)], P = [B[0] - s * rnd(6, 9), B[1] + rnd(5, 7)]; this.T = 2.550;
    this.k(o, 0, P[0] + s * 1.500, P[1] - 5).k(o, .5, P[0], P[1]).k(o, .9, P[0] - .3, P[1] + 1.200).k(o, this.T, P[0] - .3, P[1] + 1.300); this.k(a, 0, P[0] - s * 3.500, P[1] + 2.500).k(a, .5, P[0] - s * .6, P[1] + .3).k(a, 1, P[0] + s * .8, P[1] - .6).k(a, this.T, P[0] + s * 1.500, P[1] - 5); this.k(b, 0, B[0] + s, B[1] + 6).k(b, 1.500, B[0], B[1]).k(b, 1.850, B[0] - s * .4, B[1] - 1.900).k(b, this.T, B[0] - s * .8, B[1] - 4.500); this.k(this.R, 0, r.x - s * 1.500, r.y + 8).k(this.R, this.T, r.x, r.y);
    this.con(o, 0, .5).rueda(.5, 1, [P[0], P[1] - .6], [P[0] + s * 1.100, P[1] - 1.200]).da(a, 1, 1.500, [B[0], B[1] - .6]).con(b, 1.500, 1.850).da(b, 1.850, this.T, [e.x, e.y, e.z]); this.gesto(.34, a, 'barrer', { d: .34 }).gesto(.52, o, 'caer', { d: .5, em: [s * 2.300, -.6] }); this.ev.push([.5, () => SND.kick(.35)], [.86, () => { a.ac = null; }]);
  }
  pared(e, s, r) {
    const b = this.A[0], B = [clamp(e.x + s * rnd(5, 7), -31, 31), e.y + rnd(.5, 3.500)]; this.T = 2; this.k(this.R, 0, r.x - s * 3, r.y + 10.500).k(this.R, .55, r.x - s * 2.600, r.y + 7.500).k(this.R, this.T, r.x, r.y); this.k(b, 0, B[0] + s * 1.500, B[1] + 2.500).k(b, 1, B[0], B[1]).k(b, this.T, B[0] - s * .3, B[1] - 1); this.con(this.R, 0, .55).da(this.R, .55, 1.030, [B[0], B[1] + .5]).rueda(1.030, 1.180, [B[0], B[1] + .5], [B[0] - s * .4, B[1] + .4]).da(b, 1.180, this.T, [e.x, e.y, e.z]);
  }
  /* En el quite el que recibe es el que te va a encarar */
  pared2(e, s, r) { const a = this.A[0], P = [e.x + s * rnd(8, 10), e.y - rnd(7, 10)]; this.T = 1.900; this.k(a, 0, P[0] + s, P[1] - 3).k(a, .5, P[0], P[1]).k(a, this.T, P[0] - s, P[1] + 3); this.k(this.R, 0, r.x - s * 2, r.y - 8).k(this.R, 1.250, r.x - s * .3, r.y - 2).k(this.R, this.T, r.x, r.y); this.con(a, 0, .5).da(a, .5, 1.250, [r.x - s * .3, r.y - 1.300]).con(this.R, 1.250, this.T - .15).rueda(this.T - .15, this.T, [r.x, r.y + .6], [e.x, e.y]); }
  pelotazo(e, s, r) { const a = this.A[0], P = [clamp(e.x + s * rnd(3, 9), -30, 30), e.y + rnd(17, 23)]; this.T = 2.250; this.k(a, 0, P[0] + s * 1.500, P[1] + 3.500).k(a, .6, P[0], P[1]).k(a, this.T, P[0], P[1] - 4); this.k(this.R, 0, r.x - s * 2, r.y + 9.500).k(this.R, this.T, r.x, r.y); this.con(a, 0, .6).da(a, .6, this.T, [e.x, e.y, e.z], rnd(4.500, 6.500), .8); }
  /* Desborde y centro. Devuelve quién centra y desde dónde */
  desborda(e, s, t1, t2, fin, h) { const [a, w] = this.A, y = clamp(e.y + rnd(-2, 2), 3.500, 30), P = [e.x + s * rnd(9, 13), e.y + rnd(11, 14)]; this.k(a, 0, P[0] - s, P[1] + 2.500).k(a, .4, P[0], P[1]).k(a, this.T, P[0], P[1] - 5); this.k(w, 0, s * 23, y + 13).k(w, 1, s * 25, y + 5.500).k(w, t1, s * 24.500, y).k(w, this.T, s * 24, y - .8); this.con(a, 0, .4).da(a, .4, 1, [s * 25, y + 4.800]).con(w, 1, t1).da(w, t1, t2, fin, h, .6); }
  banda(e, s, r) { this.T = 2.600; const ras = this.J.sp.k === 'taco'; this.desborda(e, s, 1.720, this.T, [e.x, e.y, e.z], ras ? 0 : 2.600); this.k(this.R, 0, r.x - s * 2, r.y + 8.500).k(this.R, this.T, r.x, r.y); }
  despeje(e, s, r) {
    const d = this.fi.filter(q => this.J.p3.R.includes(q.m) && q.m !== this.arq && q.y < e.y - 2).sort((a, b) => a.y - b.y)[0]; if (!d) return this.banda(e, s, r); this.T = 3.100; this.desborda({ x: d.x, y: d.y }, s, 1.500, 2.300, [d.x, d.y + .2, 2.150], 2.200); this.k(d.m, 0, d.x + rnd(-2, 2), d.y + 5).k(d.m, 2.200, d.x, d.y).k(d.m, this.T, d.x, d.y); this.rueda(2.300, this.T, [d.x, d.y + .2, 2.150], [e.x, e.y, e.z], 1.300); this.gesto(2.030, d.m, 'cabecear', { d: .62, h: .3 }); this.ev.push([2.300, () => SND.kick(.25)]); this.k(this.R, 0, r.x - s, r.y + 7).k(this.R, this.T, r.x, r.y);
  }
  /* Patea un compañero, ataja el arquero y te queda a vos */
  rebote(e, s, r) { const b = this.A[0], g = this.fi.find(q => q.m === this.arq) || { x: 0, y: .7 }, P = [clamp(e.x + s * rnd(4, 7), -18, 18), e.y + rnd(4, 7)], u = .6 + clamp(Math.hypot(P[0] - g.x, P[1] - g.y) / 27, .38, .9); this.T = u + .95; this.k(b, 0, P[0] + s * 2, P[1] + 4).k(b, .6, P[0], P[1]).k(b, this.T, P[0] - s, P[1] - 2.500); this.k(this.R, 0, r.x - s * 2.500, r.y + 7).k(this.R, this.T, r.x, r.y); if (g.m) this.k(g.m, 0, g.x * .4, g.y).k(g.m, u - .05, g.x, g.y).k(g.m, this.T, g.x, g.y); this.con(b, 0, .6).da(b, .6, u, [g.x, g.y + .5, 1.300], .2, .8).rueda(u, this.T, [g.x, g.y + .5, 1.300], [e.x, e.y, e.z], 1); if (g.m) this.gesto(u - .15, g.m, 'salto', { d: .6 }); this.ev.push([u, () => { SND.manos(); SND.uh(); }]); }
  palo(e, s, r) { const b = this.A[0], P = [clamp(e.x - s * rnd(4, 7), -16, 16), e.y + rnd(9, 12)], X = clamp(e.x * .7, -2.800, 2.800); this.T = 2.250; this.k(b, 0, P[0], P[1] + 5).k(b, .6, P[0], P[1]).k(b, this.T, P[0], P[1] - 2); this.k(this.R, 0, r.x + s * 2, r.y + 6).k(this.R, this.T, r.x, r.y); this.con(b, 0, .6).da(b, .6, 1.150, [X, .12, 2.440], .5, .9).rueda(1.150, this.T, [X, .12, 2.440], [e.x, e.y, e.z], 1.200); this.ev.push([1.150, () => { SND.palo(); this.J.p3.est.redes[0].sacude(); SND.uh(); }]); }
  esquina(e, s, r) { const w = this.A[0]; this.T = 2.150; this.k(w, 0, s * 35, 2.200).k(w, .7, s * 33.500, .9).k(w, this.T, s * 32.500, 2); this.k(this.R, 0, r.x - s * 2.500, r.y + 4.500).k(this.R, .8, r.x - s * 2.200, r.y + 3.800).k(this.R, this.T, r.x, r.y); this.rueda(0, .7, [s * 33.300, .5], [s * 33.300, .5]).da(w, .7, this.T, [e.x, e.y, e.z], 3.200, .7); }
  /* La falta que termina en pelota parada */
  falta(e, s) { const v = this.A[0], o = this.O[0]; this.T = 2.250; this.corte = 1; this.k(v, 0, e.x + s * 4, e.y + 10).k(v, 1, e.x + .4, e.y + 1).k(v, 1.350, e.x + .2, e.y - .4).k(v, this.T, e.x + .2, e.y - .5); this.k(o, 0, e.x - s * 7, e.y + 2).k(o, 1, e.x - s * .7, e.y + .9).k(o, this.T, e.x, e.y + 1); this.con(v, 0, 1).rueda(1, this.T, [e.x + .4, e.y + .3], [e.x + s * 2.500, e.y - 2]); this.gesto(.74, o, 'barrer', { d: .4 }).gesto(1.030, v, 'caer', { d: .55, em: [s * 2.700, -.3] }); this.ev.push([1.030, () => { SND.kick(.3); }], [1.250, () => { SND.pito(); SND.uh(); }]); }
  /* El remate que se va al córner */
  afuera(e) { const s = Math.sign(e.x) || 1, b = this.A[0], d = this.O[0]; this.T = 2.100; this.corte = 1; this.k(b, 0, s * 7, 21).k(b, .7, s * 6, 16).k(b, this.T, s * 5, 13); this.k(d, 0, s * 1, 12).k(d, 1.050, s * 4.600, 7).k(d, this.T, s * 6, 6); this.con(b, 0, .7).da(b, .7, 1.050, [s * 5, 7.300, .8], .1, .8).rueda(1.050, this.T, [s * 5, 7.300, .8], [s * 15, -1.800, .11], 1.800); this.gesto(.86, d, 'barrer', { d: .4 }); this.ev.push([1.050, () => { SND.kick(.4); SND.uh(); }]); }
  /* ---------- mientras corre ---------- */
  /* Dónde está un jugador en el momento t: curva suave que pasa por sus puntos */
  pt(m, t) { const L = this.tk.get(m); if (t <= L[0][0]) return [L[0][1], L[0][2]]; let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const a = L[i], b = L[i + 1], h = b[0] - a[0], u = clamp((t - a[0]) / h, 0, 1), z = L[i - 1], w = L[i + 2], ta = j => z ? (b[j] - z[j]) / (b[0] - z[0]) : (b[j] - a[j]) / h, tb = j => w ? (w[j] - a[j]) / (w[0] - a[0]) : (b[j] - a[j]) / h, u2 = u * u, u3 = u2 * u; return [1, 2].map(j => (2 * u3 - 3 * u2 + 1) * a[j] + (u3 - 2 * u2 + u) * h * ta(j) + (3 * u2 - 2 * u3) * b[j] + (u3 - u2) * h * tb(j)); }
  pie(m, t) { const [x, y] = this.pt(m, t), [a, b] = this.pt(m, Math.max(0, t - .06)), [c, d] = this.pt(m, t + .06), l = Math.hypot(c - a, d - b) || 1, o = .62 + .22 * Math.abs(Math.sin(t * 8)); return [x + (c - a) / l * o, y + (d - b) / l * o, .11]; }
  /* Cada tramo arranca donde terminó el anterior, así la pelota nunca pega un salto */
  bola(t) { let i = this.bo.findIndex(q => t <= q.b); if (i < 0) i = this.bo.length - 1; const g = this.bo[i], an = this.bo[i - 1], de = an && (an.fi ||= an.m ? this.pie(an.m, an.b) : an.q); if (g.m) { const w = this.pie(g.m, t), u = an ? clamp((t - g.a) / .2, 0, 1) : 1; return u >= 1 ? w : [0, 1].map(j => lerp(de[j], w[j], u)).concat(.11); } const p = de || g.p || this.pie(g.de, g.a), q = g.q, u = clamp((t - g.a) / (g.b - g.a), 0, 1), e = g.h ? u : u * (1.250 - .25 * u), z0 = p[2] ?? .11; return [lerp(p[0], q[0], e), lerp(p[1], q[1], e), lerp(z0, q[2] ?? .11, u) + 4 * g.h * u * (1 - u)]; }
  escala(k) { this.esc = k; const p = this.J.p3; for (const m of [...p.Y, ...p.R]) m.raiz.scale.setScalar(k); p.bal.scale.setScalar(1 + (k - 1) / 1.150); }
  paso(d) {
    const J = this.J, p = J.p3, T = this.T, aire = !this.corte && (J.aire || J.sp.k === 'volea'); this.t += d * (aire && T - this.t < .22 ? .45 : 1); const t = Math.min(this.t, T); if (this.t >= T) return this.termina();
    while (this.ev.length && this.ev[0][0] <= t) this.ev.shift()[1](); const [bx, by, bz] = this.bola(t), q = clamp((t - (T - this.tb)) / this.tb, 0, 1), k = this.corte ? 0 : q * q * (3 - 2 * q);
    for (const [m] of this.tk) { const [x, y] = this.pt(m, t), v = Math.hypot(x - m.x, y - m.y) / Math.max(d, .001), g = m === this.arq; if (g && !m.ac) m.hace('lista'); if (m.ac && (m.ac.n === 'patear' || m.ac.n === 'cabecear') && m.ac.t > (m.ac.d || .7)) m.ac = null; m.lleva(x, y, d, g || v < 1.500 || m.ac?.n === 'patear' ? [bx, by] : null); m.paso(d); } if (this.at) J.arquero(d);
    if (this.e1 > 1) this.escala(lerp(1, this.e1, k)); p.bal.visible = true; p.pelotaEn(bx, by, bz, d); if (p.bs) { p.bs.visible = true; p.bs.position.set(bx, .016, by); }
    this.camara(d, bx, by, k); p.est.lento = 1; p.est.foco(this.L[0], this.L[1], lerp(24, this.e1 > 1 ? 30 : 19, k)); p.est.paso(d, p.cam); T3.pinta(p.escena, p.cam);
    /* Franjas de cine: avisan que todavía no te toca */
    const c = J.c, W = J.W, H = J.H, en = Math.min(1, t / .2), al = H * .055 * (this.corte ? en : en * (1 - k)); c.clearRect(0, 0, W, H); c.fillStyle = '#0b0e13'; c.fillRect(0, 0, W, al); c.fillRect(0, H - al, W, al); if (k < .3) J.cartel('Tocá para saltear', H - al - 16); if (this.corte && T - t < .24) { c.fillStyle = `rgba(8,10,14,${1 - (T - t) / .24})`; c.fillRect(0, 0, W, H); }
  }
  camara(d, bx, by, k) {
    const c0 = this.c0, c1 = this.c1, L = this.L, w = 1 - Math.exp(-d * 8), ad = this.at ? -1 : 1.500, [nx] = this.bola(Math.min(this.T, this.t + .16)); L[0] += (nx * .96 - L[0]) * w; L[1] += (Math.max(6, by - ad) - L[1]) * w; const j = (a, b) => lerp(a, b, k), lg = (a, b) => Math.exp(j(Math.log(a), Math.log(b))); let da = c1.a - c0.a; da = Math.atan2(Math.sin(da), Math.cos(da)); const a = c0.a + da * k, pi = j(c0.p, c1.p), D = lg(c0.D, c1.D), f = lg(c0.s, c1.s) * D, cy = j(c0.cy, c1.cy), x = j(L[0], c1.x), y = j(L[1], c1.y), cp = Math.cos(pi), sp = Math.sin(pi), fx = Math.sin(a), fy = Math.cos(a), q = this.J.p3.cam, A = this.J.aux, W = this.J.W, H = this.J.H; let X = x - fx * cp * D, Y = y - fy * cp * D; const Z = Math.max(1, sp * D); if (!this.at) { const lim = lerp(33, 60, k); X = clamp(X, -Math.max(lim, Math.abs(c1.x)), Math.max(lim, Math.abs(c1.x))); }
    A.position.set(X, Z, Y); A.lookAt(X + fx * cp, Z - sp, Y + fy * cp); q.position.copy(A.position); q.quaternion.copy(A.quaternion); /* atrás del arco no se dibuja lo que queda en el medio */ const near = Y < -1 ? Math.max(.1, Math.min(-Y - .6, (H > W ? 12.600 : 10.800))) : Z > 45 ? 20 : .1, fa = 1200, m = q.projectionMatrix.elements; m.fill(0); m[0] = 2 * f / W; m[5] = 2 * f / H; m[9] = -(1 - 2 * cy / H); m[10] = -(fa + near) / (fa - near); m[11] = -1; m[14] = -2 * fa * near / (fa - near); q.projectionMatrixInverse.copy(q.projectionMatrix).invert();
  }
  /* Un toque la corta, después de un instante para que no se pierda sin querer */
  salta() { if (this.t > .3 && this.T - this.t > .12) this.termina(); }
  termina() {
    const J = this.J, p = J.p3; TRAPO.limpia(p); J.ant = null; this.escala(this.e1); J.es = this.at ? undefined : this.e1; for (const m of [...p.Y, ...p.R]) { if (this.at && m === p.yo) continue; const f = this.fi.find(q => q.m === m); m.ac = null; m.lean = 0; if (f) { m.pos(f.x, f.y); m.nuevo = 0; if (this.corte) m.nuevo = 1; } }
    /* Los que te la dieron se quedan mirando, si no molestan */ J.coro = this.corte || this.e1 > 1 || this.at ? null : this.A.concat(this.O).filter(m => this.tk.has(m) && m.y > this.b1.y + 1.500); J.ini = J.t - 1; J.te = 0; J.nace = performance.now(); J.dt = J.ds = .016;
  }
}
