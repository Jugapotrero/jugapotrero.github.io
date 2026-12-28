/* El arco propio: once maneras distintas de que te rematen. El arquero va derecho a donde está el dedo, con la velocidad de VOLADA
   (metros por segundo: base y lo que suma ser bueno). El aro que avisa a dónde va aparece tarde. Si das rebote, te pueden rematar de nuevo.
   y y x: desde dónde patean · T: cuánto tarda en llegar · ax y az: dónde va (metros desde el centro y altura) · co: comba · w: cada cuánto sale */
const VOLADA = [4.400, 2.800];
const ARCO = {
  V: {
    media: { w: 3, y: [12, 19], x: [-9, 9], T: [.7, .88], ax: [.3, 3.2], az: [.2, 2.1], n: 'Remate en la puerta del área' },
    lejos: { w: 1.8, y: [22, 29], x: [-11, 11], T: [.84, .99], ax: [1.700, 3.350], az: [.3, 2.150], co: 62, n: 'Le pega de lejos, con comba' },
    reflejo: { w: 1.500, y: [6, 8.500], x: [-4, 4], T: [.5, .6], ax: [.15, 1.900], az: [.2, 1.800], n: '¡A quemarropa!' },
    cruzado: { w: 1.500, y: [8, 12], x: [9, 13], T: [.62, .78], ax: [1, 3.150], az: [.13, .9], n: 'Entra por el costado y cruza el remate' },
    cabeza: { w: 1.700, y: [5.500, 8], x: [-4, 4], T: [.58, .7], ax: [.4, 2.700], az: [.2, 2], n: 'Viene el centro: ojo con el cabezazo' },
    desvio: { w: 1.200, y: [16, 22], x: [-7, 7], T: [.85, 1.020], ax: [.6, 2.700], az: [.2, 1.700], n: 'Remate en la puerta del área' },
    barrera: { w: 1.100, y: [20, 25], x: [-9, 9], T: [.84, .95], ax: [1.900, 3.350], az: [1, 2.250], co: 45, tapa: .3, n: 'Tiro libre: la barrera te tapa la salida' },
    vaselina: { w: .7, y: [14, 19], x: [-6, 6], T: [.9, 1.020], ax: [1.300, 3], az: [2.050, 2.400], n: 'Te vio adelantado' },
    amague: { w: 1.200, y: [11, 16], x: [-7, 7], T: [.64, .8], ax: [1, 3.100], az: [.2, 1.900], n: 'Prepara el remate…' },
    mano: { w: 1.700, y: [8, 10.500], x: [-5, 5], T: [.55, .67], ax: [.6, 2.500], az: [.15, 1.400], n: '¡Se te viene solo!' },
    doble: { w: 1.300, y: [13, 19], x: [-8, 8], T: [.72, .88], ax: [.5, 2.700], az: [.3, 1.900], n: 'Remate en la puerta del área' }
  },
  /* Cuánto cambia la chance de atajarla cuando el partido se simula */
  AU: { lejos: .06, reflejo: -.08, cruzado: -.02, cabeza: -.05, desvio: -.08, barrera: 0, vaselina: .02, amague: -.02, mano: -.14, doble: -.06 },
  elige: () => wpick(Object.entries(ARCO.V), x => x[1].w)[0],
  /* Los guantes van un poco adelante de la línea: el dedo, el aro y el choque con la pelota usan ese mismo plano */
  PL: .3,
  cruza(P, T) { for (let t = T; t > 0; t -= .004) if (FIS.en(P, t)[2] >= ARCO.PL) return t; return T; },
  /* La postura para que los guantes lleguen a (X, Z): a = inclinación, bx y al = dónde quedan los pies, ag = agachado. La usan el dibujo y el choque */
  /* v es qué tan rápido va (0 a 1): en plena volada el cuerpo se estira y despega; si llegó antes que la pelota, espera con los pies en el piso */
  pose(X, Z, esc = 1, v = 0) { const L = 1.900 * esc, k = clamp((Math.abs(X) - .3) / 1, 0, 1), s = Math.sign(X), pi = Math.acos(clamp((Z - .02) / L, .1, 1)), vu = Math.min(1.480, Math.atan2(Math.abs(X) * .64, Math.max(.16, Z - .1))), a = lerp(pi, Math.max(pi, vu), v) * k * k * (3 - 2 * k), ag = clamp((1.150 - Z) / .9, 0, 1) * (1 - k); return { a, s, k, ag, bx: X - s * Math.sin(a) * L, al: Math.max(0, Z - Math.cos(a) * L) * (k > .05 || Z > 2.100 ? 1 : 0) }; },
  /* Con qué la saca: guantes, brazos, cabeza, pecho o piernas, medido sobre el mismo cuerpo que se ve. Vacío si no la toca */
  toca(g, o, q, R = this.alcance({ q })) {
    const p = ARCO.pose(g.x, g.z, 1, g.v || 0), u = [p.s * Math.sin(p.a), Math.cos(p.a)], en = h => [p.bx + u[0] * h, p.al + u[1] * h], d = (A, B) => { const x = B[0] - A[0], z = B[1] - A[1], t = clamp(((o.x - A[0]) * x + (o.z - A[1]) * z) / (x * x + z * z || 1), 0, 1); return Math.hypot(o.x - A[0] - x * t, o.z - A[1] - z * t); }, c = 1 - p.ag * .36, ho = en(1.340 * c), G = [g.x, Math.max(g.z, .2)];
    if (Math.hypot(o.x - g.x, o.z - g.z) < R) return 'manos'; if (d(ho, G) < .22) return 'brazo'; const ca = en(1.560 * c); if (d(ca, ca) < .26) return 'cabeza'; if (d(en(.82 * c), ho) < .3) return 'pecho'; if (d(en(.1), en(.82 * c)) < lerp(.42, .24, p.k)) return 'pies'; return '';
  },
  /* A cuánto del centro de los guantes todavía la sacás. Depende de la dificultad elegida y de lo bueno que seas */
  alcance: s => [.55, .45, .38][s.dif ?? 1] + s.q * .16,
  /* Cuánto más tarda en llegar la pelota: en Picado hay bastante más tiempo */
  tiempo: s => [1.300, 1.140, 1.020][s.dif ?? 1],
  /* Cuándo aparece el aro: antes si jugás en Picado o si tu arquero es bueno */
  aviso: s => clamp([.06, .24, .5][s.dif ?? 1] - (s.q - .5) * .3, .03, .7)
};
Object.assign(Jugada.prototype, {
  armarAtajada() {
    const s = this.sp, pen = s.k === 'penalAtaja', v = this.va3 = pen ? 'penal' : ARCO.V[s.v] ? s.v : ARCO.elige(), V = pen ? { y: [11, 11], x: [0, 0], T: [.55, .64], ax: [1.400, 3.250], az: [.2, 1.950], n: 'Penal en contra: elegí un palo y tirate' } : ARCO.V[v];
    this.VA = V; this.objetivo = s.cart || V.n; this.fase = 'ataja'; this.gl = { x: 0, z: 1.100 }; this.gt = { x: 0, z: 1.100 }; this.seg = []; this.sal = null; this.saca = 0; this.tiros = 0;
    this.sx = rnd(...V.x) * (v === 'cruzado' && chance(.5) ? -1 : 1); this.sy = rnd(...V.y); this.t1x = this.sx; this.t1y = this.sy; this.Td = pen ? 1.700 : v === 'mano' ? rnd(1.900, 2.300) : v === 'cabeza' ? rnd(1.700, 2.100) : v === 'amague' ? rnd(1.900, 2.400) : rnd(1.100, 1.800); this.Tv = 9; this.ob = { x: 0, z: 1.100 }; this.err = [gauss(0, 1), gauss(0, .5)]; this.hint = ARCO.aviso(s);
    if (v === 'mano') { const x0 = this.sx + rnd(-4, 4), y0 = this.sy + 14, T = this.Td; this.corr = [x0, y0]; this.seg.push({ u: -T, P: [0, .25, .5, .75, 1].map(k => [T * k, lerp(x0, this.sx, k), lerp(y0, this.sy, k), .11 + .05 * Math.abs(Math.sin(k * 14)), 0, 0, -9, 0]) }); }
    if (v === 'cabeza') { const sd = this.sx > 0 && chance(.7) || chance(.3) ? -1 : 1, T = 1.150, p = { x: sd * rnd(20, 26), y: rnd(5, 13), z: .11 }; this.cen = p; this.seg.push({ u: -T, P: FIS.hacia(p, { x: this.sx, y: this.sy, z: 2.050 }, T, [0, sd * 25, 0], this.suelo3()).P }); }
    const at = (e, x, y, o = {}) => this.at.push({ e, x, y, n: ri(2, 11), at: 1, ...o });
    if (v === 'barrera') { const l = Math.hypot(this.sx, this.sy), ux = -this.sx / l, uy = -this.sy / l; for (let i = 0; i < 4; i++) { const w = (i - 1.500) * .66 + Math.sign(this.sx || 1) * .7; at('t', this.sx + ux * 9.150 - uy * w, this.sy + uy * 9.150 + ux * w, { barr: 1 }); } }
    else if (!pen) { const cerca = this.sy < 10, mano = v === 'mano'; at('t', this.sx + rnd(2, 5) * (chance(.5) ? 1 : -1), this.sy + (mano ? rnd(3, 6) : cerca ? rnd(-1.500, 1) : -rnd(2, 5))); if (!mano) at('t', this.sx * .3 + rnd(-6, 6), Math.max(3.500, this.sy - rnd(3, 7))); if (v === 'desvio') at('t', this.sx * .55 + rnd(-.6, .6), this.sy * .55, { des: 1 }); }
    if (!pen && !['mano', 'barrera'].includes(v)) { const sd = this.sx > 0 ? -1 : 1; at('d', sd * rnd(2.500, 5.500), rnd(6.500, 10), { caz: 1 }); }
    this.camAt();
  },
  /* La cámara va detrás del arquero y lo acompaña un poco hacia los costados */
  mano(x, y) { const p = this.plano(x, y, ARCO.PL); this.gt = { x: clamp(p.x, -3.900, 3.900), z: clamp(p.z, .12, 2.600) }; },
  /* El remate se decide en el momento: si te jugaste antes de tiempo, muchas veces va al otro palo */
  dispara() {
    const s = this.sp, V = this.VA, o = this.suelo3(), v = this.va3, seg2 = this.tiros > 0, A = seg2 ? { T: [.46, .6], ax: [.3, 2.300], az: [.2, 1.700] } : V, T0 = rnd(...A.T) * lerp(1.080, .9, s.d) * (.95 + s.q * .1) * ARCO.tiempo(s), g = this.gl.x;
    let sd = s.lado && !seg2 && chance(.72) ? s.lado : chance(.5) ? 1 : -1; if (v === 'cruzado' && !seg2) sd = chance(.78) ? -Math.sign(this.sx) : Math.sign(this.sx); if (Math.abs(g) > .75 && chance(.62)) sd = -Math.sign(g); let x = sd * rnd(...A.ax), z = rnd(...A.az); if (v === 'penal' && chance(.12)) { x = rnd(-.6, .6); z = rnd(.9, 2); } /* en las tandas alguno la tira afuera */ if (s.fu && chance(s.fu)) { this.fuera1 = 1; if (chance(.5)) x = sd * rnd(4.200, 5); else z = rnd(3, 3.900); }
    const de = { x: this.pel.x, y: this.pel.y, z: this.pel.z }, co = A.co || 26, f = FIS.hacia(de, { x, y: 0, z }, T0, [0, this.co1 && !seg2 ? this.co1 * FIS.az(co * .5, co) : FIS.az(-co, co), 0], { ...o, raso: z < .5 && de.z < .5 ? 1 : 0 }); this.seg.push({ u: 0, P: f.P }); let P = f.P, T = ARCO.cruza(f.P, T0); this.Tv = T;
    if (v === 'desvio' && !seg2) { const a = this.at.find(a => a.des), t = T0 * .45, q = FIS.en(f.P, t), x2 = clamp(x + (chance(.5) ? 1 : -1) * rnd(1.400, 3.400), -3.050, 3.050), T2 = T0 * .6, p = { x: q[1], y: q[2], z: clamp(q[3], .3, 1.500) }; if (a) { a.x = q[1]; a.y = q[2] - .15; } const f2 = FIS.hacia(p, { x: x2, y: 0, z: rnd(.3, 2) }, T2, [0, 0, 0], o); this.seg.push({ u: t, P: f2.P, des: 1 }); P = f2.P; T = ARCO.cruza(f2.P, T2); this.Tv = t + T; }
    const e = FIS.en(P, T); if (this.fuera1) { this.P9 = P; this.ob = { x: e[1], z: Math.max(.11, e[3]) }; } else this.ob = { x: clamp(e[1], -3.380, 3.380), z: clamp(e[3], .11, 2.330) }; this.ob1 = v === 'desvio' && !seg2 ? { x, z, u: T0 * .45 } : null; this.tiros++; SND.kick();
  },
  /* Dónde está la pelota u segundos después (o antes) del remate */
  donde(u) { let s = null; for (const q of this.seg) if (q.u <= u) s = q; return s ? FIS.en(s.P, u - s.u) : [0, this.sx, this.sy, this.va3 === 'cabeza' && this.cen ? .11 : .11, 0, 0, 0, 0]; },
  /* El aro: aparece tarde y al principio es impreciso */
  guia() {
    const u = this.t - this.Td; if (u <= 0 || this.sal || !this.tiros || this.suelta) return null; const w = clamp(u / this.Tv, 0, 1), h = this.Tv < .62 ? this.hint * .45 : Math.min(.85, this.hint + (this.VA.tapa || 0)); if (w < h) return null; const o = this.ob1 && u < this.ob1.u ? this.ob1 : this.ob, e = (1.250 - this.sp.q) * .85 * (1 - w); return { x: o.x + this.err[0] * e, z: Math.max(.15, o.z + this.err[1] * e), r: lerp(1.100, .32, w), a: clamp((w - h) / .12, .25, 1) };
  },
  pasoAtaja(d) {
    const s = this.sp, u = this.t - this.Td, listo = u >= 0 && !this.suelta, g = this.gl;     if (!this.sal && !this.suelta) {
      /* va derecho a donde está el dedo, sin inercia. Antes del remate solo te podés acomodar un poco */
      const X = listo ? this.gt.x : clamp(this.gt.x, -1.500, 1.500), Z = listo ? this.gt.z : clamp(this.gt.z, .8, 1.500), dx = X - g.x, dz = Z - g.z, l = Math.hypot(dx, dz), k = l > 0 ? Math.min(1, (listo ? this.sp.vg || VOLADA[0] + s.q * VOLADA[1] : 4) * d / l) : 0; g.x += dx * k; g.z += dz * k; { const v = clamp((l * k / Math.max(.001, d) - 1.500) / 3.500, 0, 1); g.v = (g.v || 0) + (v - (g.v || 0)) * (1 - Math.exp(-d * (v > (g.v || 0) ? 14 : 6))); }
    }
    this.camAt(); if (this.suelta) return this.pasoSuelta(d); if (u >= 0 && !this.tirado) { this.tirado = 1; const q = this.donde(-.001); this.pel = { x: q[1], y: q[2], z: q[3] }; this.dispara(); }
    if (!this.sal || !this.bueno) { const q = this.cen && u < -1.150 ? [0, this.cen.x, this.cen.y, .11, 0, 0, 0, 0] : this.corr && u < -this.Td + .01 ? [0, ...this.corr, .11, 0, 0, 0, 0] : this.donde(u); this.pel = { x: q[1], y: q[2], z: q[3] }; this.giro = [q[5] || 0, q[6] || 0, q[7] || 0]; } if (this.seg[2]?.des || this.seg.some(q => q.des && u >= q.u)) if (!this.sDes && this.seg.some(q => q.des && u >= q.u)) { this.sDes = 1; SND.kick(.35); }
    if (u >= this.Tv && !this.sal) this.llegaArco(); if (!this.sal) return; const e = this.t - this.t2;
    if (this.saca) { const q = FIS.en(this.P2, e); this.pel = { x: q[1], y: q[2], z: q[3] }; this.giro = [q[5], q[6], q[7]]; } else if (this.bueno) { /* la embolsa: va del lugar donde la tocó a los guantes, sin saltar */ const k = clamp(e / .1, 0, 1), c = this.pc; this.pel = { x: lerp(c.x, g.x, k), y: ARCO.PL + .06, z: lerp(c.z, Math.max(.2, g.z), k) }; this.giro = [0, 0, 0]; } else if (!this.sRed && this.pel.y < -1.300) { this.sRed = 1; SND.red(); } if (e > (this.bueno ? 1.700 : 1.400)) this.fin(this.sal);
  },
  llegaArco() {
    if (this.fuera1) { const t = this.Tv, a = FIS.en(this.P9, t - .02), b = FIS.en(this.P9, t); this.sal = { r: 'ataja', fuera: 1, v: this.va3, n: 0 }; this.bueno = 1; this.saca = 1; this.t2 = this.t; this.P2 = FIS.vuelo({ x: b[1], y: b[2], z: b[3] }, [1, 2, 3].map(i => (b[i] - a[i]) / .02), [0, 0, 0], this.suelo3()).P; this.msg = '¡La tiró afuera!'; SND.aplauso(1); SND.gol(); return; }
    const s = this.sp, g = this.gl, o = this.ob, di = Math.hypot(g.x - o.x, g.z - o.z), R = ARCO.alcance(s), con = ARCO.toca(g, o, s.q, R), ok = !!con, cuerpo = ok && con !== 'manos', lejos = Math.abs(o.x) > 2.200 || this.Tv < .56 && Math.abs(o.x) > .9, z = FIS.az, sd = Math.sign(o.x) || 1, S1 = s.clima === 'lluvia' ? .3 : .52, justo = ok && (cuerpo || lejos || di > R * S1), p = { x: o.x, y: ARCO.PL + .05, z: Math.max(.2, o.z) }; this.pc = { x: o.x, z: o.z };
    if (ok) { SND.manos(); const caz = this.at.find(a => a.caz); if (justo && caz && this.tiros < 2 && chance(this.va3 === 'doble' ? .95 : .2)) { /* la da para adelante y hay uno de ellos esperando */ this.suelta = { t: this.t, T: rnd(.62, .8), a: caz }; this.P2 = FIS.hacia(p, { x: caz.x, y: caz.y - .7, z: .11 }, this.suelta.T, [0, 0, 0], this.suelo3()).P; this.msg = '¡Dio rebote!'; this.bueno = 0; this.nAt = 1; SND.uh(); vib(40); return; } }
    const G = ok || this.nAt; this.sal = { r: ok ? 'ataja' : 'golEnContra', dif: lejos || this.tiros > 1, v: this.va3, n: (ok ? 1 : 0) + (this.nAt || 0) }; this.bueno = ok; this.t2 = this.t;
    if (justo) { this.saca = 1; this.P2 = FIS.rebote(p, i => [sd * z(3.500, 7), z(2.500, 6) + i, z(1.500, 4.500)], this.suelo3()).P; }
    this.msg = ok ? this.tiros > 1 ? '¡Doble atajada!' : { mano: '¡Le tapaste el mano a mano!', penal: '¡Lo atajaste!', reflejo: '¡Qué reflejo!' }[this.va3] || (cuerpo ? { pies: '¡Con los pies!', pecho: '¡Con el pecho!', cabeza: '¡La sacó con la cara!', brazo: '¡Manotazo!' }[con] : lejos ? '¡Atajadón!' : justo ? '¡Manotazo!' : '¡Embolsada!') : { vaselina: 'Te la picó por arriba', desvio: 'Se desvió y te descolocó', penal: 'Gol de ellos' }[this.va3] || (di < R + .35 ? 'La rozaste… gol de ellos' : 'Gol de ellos'); if (ok) { SND.uh(); SND.aplauso(1); } else SND.lamento(); this.toco?.(ok, lejos);
  },
  /* La pelota quedó viva: el que la agarra vuelve a patear mientras te levantás */
  pasoSuelta(d) {
    const q = this.suelta, e = this.t - q.t, f = FIS.en(this.P2, Math.min(e, q.T)); this.pel = { x: f[1], y: f[2], z: Math.max(.11, f[3]) }; this.giro = [f[5], f[6], f[7]]; { const k = 1 - Math.exp(-d * 5); this.gl.x += (this.gl.x * .55 - this.gl.x) * k; this.gl.z += (.85 - this.gl.z) * k; }
    if (e < q.T) return; this.suelta = null; this.msg = ''; this.sx = this.pel.x; this.sy = this.pel.y; this.seg = []; this.Td = this.t; this.tirado = 1; q.a.tira = 1; this.err = [gauss(0, 1), gauss(0, .5)]; this.dispara();
  }
});
