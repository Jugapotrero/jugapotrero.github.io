/* Modo de disparo moderno: en vez de apuntar para atrás y tocar el aro, dibujás el tiro desde la pelota con el dedo o el mouse.
   Dónde termina el trazo es a dónde va, la curva del trazo es la comba y la velocidad es la fuerza. Los atributos dicen cuánto se desvía.
   Se elige en Configuración (S.cfg.tiro = 'mod'). El clásico sigue igual, en js/jugada.js. */
const GESTO = {
  on: () => typeof S !== 'undefined' && S?.cfg?.tiro === 'mod',
  /* Cuánto tarda en llegar a la pelota desde que soltás */
  DUR: { libre: .95, penal: 1, tiro: .6, mano: .5, volea: .55, chilena: .55, taco: .45, cabezazo: .4 },
  /* Lee el trazo: lo largo, lo rápido y lo curvo. L = [[x, y, ms], ...] en píxeles de la jugada */
  lee(J, L) {
    const M = Math.min(J.W, J.H), b = J.pr(J.pun.x, J.pun.y, J.pun.z), e = L[L.length - 1]; let l = 0, ms = 0; for (let i = 1; i < L.length; i++) { const d = Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]), t = L[i][2] - L[i - 1][2]; /* las pausas no cuentan: solo mientras el dedo se mueve */ if (d > t * M * .00012) { l += d; ms += t; } }
    const dx = e[0] - b.x, dy = e[1] - b.y, D = Math.hypot(dx, dy); if (D < Math.max(26, M * .07)) return null;
    let c = 0; for (const [x, y] of L) { const s = (-(x - b.x) * dy + (y - b.y) * dx) / D / D, u = ((x - b.x) * dx + (y - b.y) * dy) / D / D; if (u > .08 && u < .95 && Math.abs(s) > Math.abs(c)) c = s; }
    c = Math.abs(c) < .04 ? 0 : c - Math.sign(c) * .025; return { p: clamp((l / M / Math.max(.03, ms / 1000) - .65) / 3.400, 0, 1) ** .85, c: clamp(c, -.5, .5), x: e[0], y: e[1] };
  },
  /* De la pantalla a la cancha: a qué punto va la pelota y si sale por el piso */
  destino(J, g) {
    const o = J.pun, k = J.sp.k, s = J.suelo(g.x, g.y); if (J.alto) { const d = Math.hypot(s.x - o.x, s.y - o.y); return k === 'centro' ? { x: s.x, y: s.y, z: d < 7 ? .11 : 1.850, raso: d < 7 } : { x: s.x, y: s.y, z: .15, raso: g.p >= .3 }; }
    if (J.sp.v === 'olimpico') { /* desde el córner el arco se ve de canto: se mira a qué altura y a cuánto de la línea pasa el trazo frente al arco */ const c = J.cam, X = (g.x - J.W / 2) / c.f, Y = (c.cy - g.y) / c.f, fo = Y * c.sp + c.cp, rx = c.fx * fo + c.rx * X, t = -c.x / rx, y = c.y + (c.fy * fo + c.ry * X) * t, z = c.z + (Y * c.cp - c.sp) * t; if (t > 0 && y < 1.600 && z > -1) return { x: -Math.sign(o.x) * .6, y: y < -2.600 ? y + 2.600 : 0, z: clamp(z, .3, 12) }; return { x: clamp(s.x, -30, 30), y: clamp(s.y, 0, 30), z: 1.850 }; }
    const q = J.plano(g.x, g.y, 0); if (k === 'taco' && q.z > 0 && Number.isFinite(q.x)) return { x: clamp(q.x, -30, 30), y: 0, z: PEL.r, raso: 1 }; if (q.z > (J.aire ? .12 : .32) && Number.isFinite(q.x)) return { x: clamp(q.x, -30, 30), y: 0, z: Math.min(q.z, 12) };
    /* terminó sobre el pasto: sale rasante para ese lado y sigue hasta el fondo */
    const vx = s.x - o.x, vy = s.y - o.y, d = Math.hypot(vx, vy) || 1; if (J.aire && vy < 0) return { x: clamp(o.x - vx / vy * o.y, -30, 30), y: 0, z: .15 }; const m = vy < -.2 ? Math.min(40, o.y * d / -vy) : 20; return { x: o.x + vx / d * m, y: o.y + vy / d * m, z: PEL.r, raso: 1 };
  },
  suelta(J) {
    const L = J.drag.L; J.drag = null; const g = this.lee(J, L); if (!g) return; const T = this.destino(J, g), vx = T.x - J.pun.x, vy = T.y - J.pun.y, d = Math.hypot(vx, vy) || 1; if (!J.alto && J.sp.v !== 'olimpico' && vy / d > .35) { J.gMal = J.t; return; }
    J.gest = { ...g, T, L, t: J.t }; J.tiro = { ux: vx / d, uy: vy / d, p: g.p }; J.punto = { x: clamp(this.giro(J, g, d) / 92, -.9, .9), y: T.raso ? -.2 : T.z > 1.500 ? .4 : .1, t: J.t }; J.fase = 'toque'; J.t0 = J.t; SND.pasa();
  },
  /* Primera idea del giro, para saber con qué parte del pie le pega. El exacto sale de resuelve() */
  giro: (J, g, d) => clamp(g.c * 260, -95, 95) * (d > 4 ? 1 : 0),
  dur(J) { return this.DUR[J.sp.k] || .4; },
  /* Busca la velocidad inicial para que la pelota, con ese giro y sin viento, pase por el punto elegido */
  tira(p, T, W, o, v, top) {
    const dx = T.x - p.x, dy = T.y - p.y, d = Math.hypot(dx, dy) || .1, ux = dx / d, uy = dy / d; let a = Math.atan2(uy, ux), t = d / v, V, P; const w = () => [Math.sin(a) * top, W, -Math.cos(a) * top];
    if (T.raso) { for (let i = 0; i < 6; i++) { V = [Math.cos(a) * v, Math.sin(a) * v, v * .01]; P = FIS.vuelo(p, V, w(), { ...o, libre: 1, tm: 3 }).P; let e = null; for (const q of P) { const s = (q[1] - p.x) * ux + (q[2] - p.y) * uy; e = [s, (q[1] - p.x) * -uy + (q[2] - p.y) * ux, q[0]]; if (s >= d) break; } t = e[2]; const da = e[1] / Math.max(1, e[0]); a -= da; if (Math.abs(da) < .0008) break; } return { V, P, t, a, w: w() }; }
    t = d / (v * .9); V = [dx / t, dy / t, (T.z - p.z) / t + 4.900 * t]; for (let i = 0; i < 8; i++) { P = FIS.vuelo(p, V, w(), { ...o, libre: 1, tm: t + .03 }).P; const e = FIS.en(P, t), ex = T.x - e[1], ey = T.y - e[2], ez = T.z - e[3]; if (Math.hypot(ex, ey, ez) < .02) break; V[0] += ex / t; V[1] += ey / t; V[2] += ez / t; a = Math.atan2(V[1], V[0]); } return { V, P, t, a, w: w() };
  },
  /* El golpe: resuelve el tiro ideal, le suma el error de tus atributos y lo larga con el viento de verdad */
  patea(J) {
    const s = J.sp, k = s.k, g = J.gest, { T, B: pan } = this.tope(J, g), q = clamp(s.q, 0, 1), p = g.p, chi = k === 'chilena', tac = k === 'taco', cab = k === 'cabezazo';
    if (J.aire || k === 'volea') J.pel = { x: J.pun.x, y: J.pun.y, z: chi ? 1.750 : tac ? .11 : cab ? clamp(J.pel.z, 1.900, 2.100) : clamp(J.pel.z, .55, 1.050) }; if (J.aire) J.sinPunto = 1;
    const b = J.pel, d = Math.hypot(T.x - b.x, T.y - b.y); let v = chi ? 11 + p * 8 : tac ? 5 + p * 6.500 : cab ? 10.500 + p * 6 : k === 'pase' ? 10 + p * 14 : (k === 'volea' ? 1.050 : 1) * (11.500 + p * 19); v *= 1 + gauss(0, .025);
    /* la bombeada sale con su ángulo: tarda lo que tarda en subir y bajar */
    if (J.alto && !T.raso) { const an = k === 'centro' ? lerp(.8, .45, p) : .7; v = d / Math.sqrt(Math.max(.2, 2 * (d * an + b.z - T.z) / 9.810)) / .9; }
    const o = { ...J.aire0(), vi: null }, top = T.raso ? .5 * v / PEL.r : J.aire ? 0 : lerp(-26, 12, p); let W = 0, r = this.tira(b, T, 0, o, v, top);
    if (g.c && d > 3) { /* la panza de la curva es la que dibujaste por COMBA (el córner olímpico la necesita entera para entrar): el giro de verdad llega hasta un punto y el resto lo dobla cur (fisica.js) */
      const h = r => { const m = FIS.en(r.P, r.t / 2); return ((m[1] - b.x) * -(T.y - b.y) + (m[2] - b.y) * (T.x - b.x)) / d; }, B = pan * d, r1 = this.tira(b, T, 60, o, v, top), h1 = h(r1); W = Math.abs(h1) < .01 ? Math.sign(g.c) * -60 : clamp(60 * B / h1, -95, 95); r = this.tira(b, T, W, o, v, top);
      const h2 = h(r), r2 = r; for (let e = 1; e > .3; e *= .7) { /* si no hay tiro posible con tanta curva, dobla un poco menos */ const re = (B - h2) * e; if (Math.abs(re) < .08) break; let k = 8 * re / d / r2.t; for (let i = 0; i < 3; i++) { o.cur = { k, t: r2.t }; r = this.tira(b, T, W, o, v, top); const z = (h(r) - h2) / re; if (!(z > .2) || Math.abs(z - 1) < .05) break; k /= clamp(z, .5, 2); } const m = FIS.en(r.P, r.t); if (Math.hypot(m[1] - T.x, m[2] - T.y) < .7 && Math.hypot(...r.V) < 1.350 * Math.hypot(...r2.V)) { J.gest.cur = o.cur; break; } r = r2; o.cur = undefined; }
    }
    const dif = chi ? 2 : tac ? 2.600 : cab ? 1.500 : k === 'volea' ? 1.900 : 1, f = Math.min(1.600, Math.abs(g.c) / .16), sg = (this.E[0] + (1 - q) * this.E[1] + p * p * (this.E[2] + (1 - q) * this.E[3]) + f * (this.E[4] + (1 - q) * this.E[5])) * dif * Math.PI / 180, da = gauss(0, sg), vh = Math.hypot(r.V[0], r.V[1]), a = Math.atan2(r.V[1], r.V[0]) + da, el = Math.atan2(r.V[2], vh) + (T.raso ? Math.abs(gauss(0, sg * .5)) : gauss(0, sg * .85)), n = Math.hypot(vh, r.V[2]), c = Math.cos(el);
    J.alta = !J.aire && el > .36; J.fuerza = clamp(n / 30, .1, 1); J.prec = lerp(.1, .3, 1 - q); J.punto = { x: clamp(W / 92, -.9, .9), y: T.raso ? -.2 : J.alta ? .55 : .1, t: J.t };
    J.aviso1 = { t: J.t, s: (T.raso ? k === 'pase' ? 'Por el piso' : 'Rasante' : J.alta ? 'Bombeada' : p > .7 ? 'Bombazo' : p < .3 ? 'Suave' : 'Colocada') + (f > .25 ? ', con comba' : '') }; vib(Math.round(12 + 26 * J.fuerza)); J.vuelo(n * c * Math.cos(a), n * c * Math.sin(a), n * Math.sin(el), r.w); SND.kick(cab ? .25 : J.fuerza); J.fase = 'vuela'; J.t0 = J.t;
  },
  /* Cuánto dobla la pelota de lo que dibujaste: con 1 calca el trazo y era demasiado. Termina igual donde terminó el dedo */
  COMBA: .7,
  /* Lo más que se puede abrir la pelota, en proporción a la distancia: 1,4 m en un tiro libre de 24 m. Con una curva común (hasta un quinto del largo del trazo) dobla
     menos de lo dibujado pero cae donde termina el dedo: a mano nadie hace una recta. Si exagerás no vuelve: termina del lado de la panza. Los pases y el córner olímpico quedan como estaban */
  tope(J, g) {
    const T = g.T, k = J.sp.k, oli = J.sp.v === 'olimpico', b = J.pun; if (oli || k === 'pase' || k === 'centro') return { T, B: clamp(g.c, -.2, .2) * (oli ? 1 : this.COMBA) }; const dx = T.x - b.x, dy = T.y - b.y, d = Math.hypot(dx, dy), M = clamp(.015 + .0018 * Math.min(d, Math.hypot(b.x, b.y) + 2), .03, .06), w = clamp(g.c, -.3, .3) * this.COMBA, s = Math.sign(w), e = Math.max(0, Math.abs(w) - .13) * 3;
    return { T: e ? { ...T, x: T.x - dy * e * s, y: T.raso ? T.y + dx * e * s : T.y } : T, B: s * Math.min(Math.abs(w), M) };
  },
  /* Error en grados: base, por falta de atributo, por fuerza, por fuerza sin atributo, y lo mismo por la comba */
  E: [.5, 2, .5, 1.600, .35, .9],
  /* ---------- lo que se ve ---------- */
  col: (p, a) => `hsla(${lerp(95, 8, p)} 95% 62% / ${a})`,
  cinta(J, L, p, al) {
    const c = J.c, b = J.pr(J.pun.x, J.pun.y, J.pun.z), Q = [[b.x, b.y], ...L.slice(1)]; if (Q.length < 2) return; c.save(); c.lineJoin = 'round'; c.lineCap = 'butt'; const n = Q.length;
    for (const [w, a] of [[15, .2], [6.500, .95]]) for (let i = 1; i < n; i++) { const u = i / n; c.lineWidth = w * lerp(.35, 1, u); c.strokeStyle = this.col(p, a * al * lerp(.25, 1, u)); c.beginPath(); c.moveTo(Q[i - 1][0], Q[i - 1][1]); c.lineTo(Q[i][0], Q[i][1]); c.stroke(); }
    const e = Q[n - 1]; c.fillStyle = `rgba(255,255,255,${.95 * al})`; c.beginPath(); c.arc(e[0], e[1], 6, 0, 7); c.fill(); c.restore();
  },
  dibuja(J) { if (J.drag?.L) { const L = J.drag.L; this.cinta(J, L, this.lee(J, L)?.p || 0, 1); } else if (J.gest && !J.rep) { const u = (J.t - J.gest.t) / .45; if (u < 1) this.cinta(J, J.gest.L, J.gest.p, 1 - u); } },
  /* Los carteles de cada momento */
  textos(J) {
    if (J.fase !== 'apunta' || J.drag || !J.firme()) return; const c = J.c, H = J.H, p = J.pr(J.pun.x, J.pun.y, J.pun.z); if (J.gMal !== undefined && J.t - J.gMal < 2.200) J.cartel('Dibujá para adelante, hacia donde querés que vaya', H - 18, 0, '#ffb0a6'); else J.cartel(J.alto ? 'Dibujá el pase desde la pelota' : 'Dibujá el tiro desde la pelota', H - 18); if (!camUsada()) J.cartel('Arrastrando afuera movés la cámara', H - 54);
    c.strokeStyle = '#ffe04a'; c.lineWidth = 3; c.beginPath(); c.arc(p.x, p.y, p.s * .3 + 7 + Math.sin(J.t * 5) * 4, 0, 7); c.stroke();
  }
};
