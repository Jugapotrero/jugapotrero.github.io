/* Caídas con física: al que voltean, al que barre y al arquero cuando aterriza el cuerpo se les mueve solo.
   Son 11 partes con peso unidas por articulaciones con tope. Los músculos tiran hacia una pose (TRAPO.pose), así cae
   como una persona que se cubre y no como un trapo. Es solo dibujo: nunca decide una falta ni una atajada.
   Todo se calcula en metros del muñeco: si está agrandado (vista de arriba) la escala se aplica al final. */
const TRAPO = {
  no: 0, mu: .62,
  /* Acciones que terminan en física y cuándo arranca: de entrada, al rato de barrer, al terminar la volada */
  DESDE: { caer: a => 1, barrer: a => a.t > .2, volar: a => a.lado && a.t >= a.d },
  /* Partes: peso, y de qué articulación cuelga [madre, unión, dureza del músculo, tipo, tope] */
  B: [['pel', 13], ['pec', 25, 0, 'E', 95, 'c', .62], ['cab', 6, 1, 'cue', 16, 'c', .6], ['bI', 3, 1, 'hoI', 17, 'c', 1.250], ['aI', 2.300, 3, 'coI', 9, 'b', [-2.400, -.04]], ['bD', 3, 1, 'hoD', 17, 'c', 1.250], ['aD', 2.300, 5, 'coD', 9, 'b', [-2.400, -.04]], ['mI', 8.500, 0, 'muI', 62, 'c', .85], ['cI', 4.500, 7, 'roI', 36, 'b', [.03, 2.350]], ['mD', 8.500, 0, 'muD', 62, 'c', .85], ['cD', 4.500, 9, 'roD', 36, 'b', [.03, 2.350]]],
  /* Qué hueso del muñeco es la pose de cada parte (respecto de su madre) */
  H: [null, ['esp', 'pec'], ['cue', 'cab'], ['hoI'], ['coI'], ['hoD'], ['coD'], ['muI'], ['roI'], ['muD'], ['roD']],
  /* Con qué hueso del modelo se lee cada parte */
  MO: ['pelvis', 'spine_03', 'Head', 'upperarm_l', 'lowerarm_l', 'upperarm_r', 'lowerarm_r', 'thigh_l', 'calf_l', 'thigh_r', 'calf_r'],

  /* Dónde queda cada articulación con el cuerpo derecho y los brazos abajo. Se mide una vez en el modelo */
  articula(m) {
    const J = {}; if (m.sk) {
      if (!J3.geo) { const g = J3.geo = {}, qs = m.par.map(x => x.b.quaternion.clone()), po = m.par.map(x => x.b.position.clone()), ro = m.b.map(b => b.quaternion.clone()), v = new T.Vector3(); for (const b of m.b) b.quaternion.identity(); m.sinc(1); m.raiz.updateMatrixWorld(true); const inv = m.cu.matrixWorld.clone().invert(); for (const b of m.sk.bones) g[b.name] = b.getWorldPosition(v).applyMatrix4(inv).toArray(); m.par.forEach((x, i) => { x.b.quaternion.copy(qs[i]); x.b.position.copy(po[i]); }); m.b.forEach((b, i) => b.quaternion.copy(ro[i])); m.raiz.updateMatrixWorld(true); }
      const s = m.cu.scale, N = { cad: 'pelvis', E: 'spine_02', cue: 'neck_01', cab: 'Head', hoI: 'upperarm_l', coI: 'lowerarm_l', maI: 'hand_l', hoD: 'upperarm_r', coD: 'lowerarm_r', maD: 'hand_r', muI: 'thigh_l', roI: 'calf_l', piI: 'foot_l', puI: 'ball_l', muD: 'thigh_r', roD: 'calf_r', piD: 'foot_r', puD: 'ball_r' }; for (const k in N) { const p = J3.geo[N[k]]; J[k] = new T.Vector3(p[0] * s.x, p[1] * s.y, p[2] * s.z); }
    } else { for (const h of HU) J[h] = new T.Vector3(...HP[h].slice(0, 3)); J.E = J.esp.clone().lerp(J.pec, .4); for (const L of 'ID') J['pu' + L] = J['pi' + L].clone().add(new T.Vector3(0, -.05, .13)); }
    return J;
  },
  /* Arma el cuerpo de un jugador: centros, uniones y los puntos que tocan el piso */
  cuerpo(m) {
    this.ini(); const J = this.articula(m), V = (x, y, z) => new T.Vector3(x, y, z), mid = (a, b, k = .5) => J[a].clone().lerp(J[b], k), C = [J.cad.clone(), mid('E', 'cue', .55), J.cab.clone().add(V(0, .09, .015)), mid('hoI', 'coI'), mid('coI', 'maI', .62), mid('hoD', 'coD'), mid('coD', 'maD', .62), mid('muI', 'roI', .45), mid('roI', 'piI', .55), mid('muD', 'roD', .45), mid('roD', 'piD', .55)];
    const la = [.3, .5, .24, .32, .42, .32, .42, .46, .5, .46, .5], b = this.B.map(([n, ma], i) => ({ x: V(), v: V(), w: V(), xp: V(), qp: new T.Quaternion(), q: new T.Quaternion(), c: C[i], im: 1 / ma, ii: 1 / (ma * la[i] * la[i] / 9) })), un = this.B.map((B, i) => i && { a: b[B[2]], b: b[i], ra: J[B[3]].clone().sub(C[B[2]]), rb: J[B[3]].clone().sub(C[i]), k: B[4], t: B[5], l: B[6], qt: new T.Quaternion() }).slice(1), to = [], P = (i, p, r, e = 1) => to.push({ b: b[i], i, r, e, p: p.clone().sub(C[i]), n0: 0, y0: 0 });
    for (const [L, s, h, a, u, c] of [['I', 1, 3, 4, 7, 8], ['D', -1, 5, 6, 9, 10]]) {
      P(0, J['mu' + L].clone().add(V(s * .02, .02, -.025)), .105); P(1, J['ho' + L].clone().add(V(-s * .02, -.02, 0)), .08); P(1, V(s * .1, lerp(J.E.y, J.cue.y, .32), .005), .108); P(h, J['co' + L], .045); P(a, J['ma' + L], .034, .5); P(a, J['ma' + L].clone().add(V(0, -.12, .01)), .03, .5); P(u, J['ro' + L], .062); P(c, J['pi' + L].clone().add(V(0, -.035, -.045)), .035); { /* la punta del pie, un poco estirada */ const p = J['pu' + L].clone().sub(J['pi' + L]).applyAxisAngle(V(1, 0, 0), .45).add(J['pi' + L]); P(c, p, .035); } }
    P(2, C[2], .11, .5); return { b, un, to, J };
  },
  /* Lee la pose en la que está dibujado ahora y ubica las partes. ya = 1 lee el esqueleto que se ve; si no, la pose calculada */
  lee(m, tr, ya) {
    const Q = this._Q ||= Array.from({ length: 17 }, () => new T.Quaternion()), q0 = this._q0 ||= new T.Quaternion(), q1 = this._q1 ||= new T.Quaternion(), v = this._v0 ||= new T.Vector3(), b = tr.b; m.raiz.updateMatrixWorld(true); q0.copy(m.raiz.quaternion).multiply(m.giro.quaternion);
    if (ya && m.sk) { const W = this._W ||= new Map(); W.clear(); for (const x of m.par) { const w = (x.wa ||= new T.Quaternion()).copy(x.pa ? x.pa.wa : x.r.p).multiply(x.b.quaternion); W.set(x.b.name, x); } this.MO.forEach((n, i) => { const x = W.get(n); b[i].q.copy(q0).multiply(x.wa).multiply(q1.copy(x.r.q).invert()).normalize(); }); W.get('pelvis').b.getWorldPosition(v); }
    else { for (let i = 0; i < 17; i++) { const p = HP[HU[i]][3], B = m.b[i]; p < 0 ? Q[i].copy(q0).multiply(B.quaternion) : Q[i].copy(Q[p]).multiply(B.quaternion); } this.H.forEach((h, i) => b[i].q.copy(h ? Q[hi[h[h.length - 1]]] : Q[0])); v.copy(tr.J.cad); m.raiz.localToWorld(v.applyQuaternion(m.giro.quaternion).add(m.giro.position)); }
    v.sub(tr.o).multiplyScalar(1 / tr.S); b[0].x.copy(v); for (const u of tr.un) { u.b.x.copy(u.ra).applyQuaternion(u.a.q).add(u.a.x).sub(q_v(u.rb, u.b.q)); }
  },
  /* Empieza la caída. o.em es el empujón [x, y] en metros por segundo; o.ya lee lo que se está viendo */
  arranca(m, o = {}) {
    const S = m.raiz.scale.x, tr = m.tr = { ...(m._cu ||= this.cuerpo(m)), a: m.ac, n: m.ac.n, t: 0, S, o: new T.Vector3(m.x, 0, m.y), on: 1, R: Math.random, f: 1, s: Math.random() < .5 ? -1 : 1 }; for (const b of tr.b) { b.v.set(0, 0, 0); b.w.set(0, 0, 0); } for (const c of tr.to) c.y0 = 0; this.lee(m, tr, o.ya); /* los músculos arrancan pidiendo la pose que ya tiene y de a poco la otra: si no, pega un latigazo */ for (const u of tr.un) (u.q0 ||= new T.Quaternion()).copy(u.a.q).invert().multiply(u.b.q);
    const an = m.ac.fo; if (an && an.t) { /* sigue con la velocidad que traía la animación */ const d = 1 / an.t; tr.b.forEach((b, i) => { b.v.copy(b.x).sub(an.x[i]).addScaledVector(tr.o, 1 / S).multiplyScalar(d).clampLength(0, 7); q_r.copy(b.q).multiply(q_i.copy(an.q[i]).invert()); q_l(q_r, b.w).multiplyScalar(d).clampLength(0, 9); }); }
    tr.mu = this.mu * (tr.n === 'barrer' ? .42 : tr.n === 'caer' ? .9 : tr.n === 'ataje' ? .55 : .8); tr.px = tr.b[0].x.x; tr.pz = tr.b[0].x.z; if (tr.n === 'caer') this.voltea(m, tr, o.em || m.ac.em); if (o.v) for (const b of tr.b) b.v.add(q_t.set(...o.v)); m.at4 = 0; tr.un[0].f = tr.n === 'barrer' ? 4 : 0; tr.rue = tr.n === 'caer' && Math.random() < .45 ? .4 + Math.random() * .9 : 0; return tr;
  },
  /* Le pegaron abajo: las piernas se van con el golpe y el resto sigue de largo */
  voltea(m, tr, em) {
    const r = (a, b) => a + Math.random() * (b - a), v = Math.min(m.v, 7) / tr.S * (tr.S > 1 ? 1.300 : 1), vx = Math.sin(m.rum) * v, vz = Math.cos(m.rum) * v; let [ex, ez] = em || [0, 0]; if (!em) { const a = r(0, 6.280); ex = Math.sin(a) * 2; ez = Math.cos(a) * 2; } const F = r(.85, 1.200), lado = r(-1, 1);
    tr.b.forEach((b, i) => { const pie = i > 7 && i !== 9 ? 1 : i === 7 || i === 9 ? .5 : 0, ar = i && !pie ? 1 : 0; b.v.set(vx * (.92 - pie * .75) + ex * (.3 + pie * 1.150) * F, r(.5, .9) + pie * r(.6, 1.500), vz * (.92 - pie * .75) + ez * (.3 + pie * 1.150) * F); /* arriba se va para adelante y gira un poco */ if (ar) { b.v.x += vx * .1 - ex * .25; b.v.z += vz * .1 - ez * .25; } b.w.set(vz * .5 - ez * .7, lado * 2.200, -vx * .5 + ex * .7); });
  },
  /* Hacia dónde tiran los músculos: g es la pose de Muneco. Depende de para dónde viene cayendo */
  pose(m, s) {
    const tr = m.tr, P = tr.b[1], f = q_t.set(0, 0, 1).applyQuaternion(P.q).y, t = tr.t, pi = clamp((t - .45) / .7, 0, 1), z = tr.s;
    if (tr.n === 'caer') { /* f < 0: va de boca y pone las manos. f > 0: va de espaldas, mete la pera y levanta las piernas. Ya en el piso se agarra una pierna */
      const b = clamp(-f * 1.600 + .25, 0, 1), e = 1 - b, a = 1 - pi; for (const [L, l] of [['I', 1], ['D', -1]]) { const ma = l === z; s('ho' + L, lerp(-1.650 * b + .55 * e, -.55, pi), 0, l * lerp(.35 * b + .95 * e, .32, pi)); s('co' + L, lerp(-.75, -1.150, pi)); s('mu' + L, lerp(-.25 * b - .85 * e, ma ? -1.150 : -.4, pi), 0, l * .12); s('ro' + L, lerp(.55 + .3 * e, ma ? 1.600 : .75, pi)); s('pi' + L, .45); } s('esp', lerp(-.05 * b + .3 * e, .28, pi)); s('pec', .1 + .1 * pi, z * .15 * pi); s('cue', (-.3 * b + .4 * e) * a + .15 * pi); }
    else if (tr.n === 'volar' || tr.n === 'ataje') { /* aterriza estirado y enseguida junta la pelota contra el pecho */
      const k = clamp((t - .12) / .5, 0, 1), l = tr.l || 1; for (const [L, q] of [['I', 1], ['D', -1]]) { const de = q === l; s('ho' + L, lerp(-2.550, -1.350, k), 0, q * lerp(.12, -.12, k)); s('co' + L, lerp(-.12, -1.250, k)); s('mu' + L, lerp(de ? -.15 : -.6, de ? -.55 : -1.050, k), 0, q * .06); s('ro' + L, lerp(de ? .3 : 1, de ? .8 : 1.450, k)); s('pi' + L, .45); } s('esp', .22 * k); s('pec', .16 * k); s('cue', .22 * k); }
  },
  /* Cuánta fuerza hace: suelto en el golpe, firme al cubrirse, flojo cuando ya está en el piso */
  fuerza(tr) { const t = tr.t; if (tr.n === 'caer') return t < .12 ? .3 : lerp(.3, 1, clamp((t - .12) / .3, 0, 1)) * lerp(1, .6, clamp((t - 1.100) / .6, 0, 1)); if (tr.n === 'barrer') return 1.500; return lerp(1.100, .8, clamp(t / .6, 0, 1)); },

  /* ---------- la cuenta ---------- */
  sim(tr, dt, ax, az) {
    const N = Math.min(16, Math.max(1, Math.ceil(dt * 540))), h = dt / N, { b: Bs, un, to } = tr, f = this.fuerza(tr), G = -9.810;
    /* algunos se revuelcan: el cuerpo gira sobre su largo y rueda para un costado */ let ru = 0; if (tr.rue && tr.t > .5 && tr.t < .5 + tr.rue) { q_t.copy(Bs[1].x).sub(Bs[0].x); q_t.y = 0; if (q_t.lengthSq() > .02 && Bs[0].x.y < .3) { q_t.normalize(); const w = (Bs[0].w.dot(q_t) + Bs[1].w.dot(q_t)) / 2; ru = clamp((5.500 - w * tr.s) * 14, 0, 45) * tr.s; } }
    for (let n = 0; n < N; n++) {
      if (ru) for (const b of Bs) { b.w.addScaledVector(q_t, ru * h); q_1.copy(b.x).sub(Bs[0].x); q_1.y += .13; b.v.addScaledVector(q_2.crossVectors(q_t, q_1), ru * h); }
      for (const b of Bs) { b.v.y += G * h; b.v.x += ax * h; b.v.z += az * h; b.v.clampLength(0, 11); b.w.clampLength(0, 22); b.xp.copy(b.x); b.qp.copy(b.q); b.x.addScaledVector(b.v, h); q_g(b.q, b.w, h); }
      for (const u of un) {
        const { a, b } = u; /* músculo: gira las dos partes hacia la pose */
        q_r.copy(a.q).multiply(u.qt).multiply(q_i.copy(b.q).invert()); q_l(q_r, q_n); let th = q_n.length(); const wi = a.ii + b.ii; if (th > 1e-5) { q_n.multiplyScalar(1 / th); let c = th * wi / (wi + 1 / (u.k * (u.f || f) * h * h)); if (u.t === 'c' && th > u.l) c = Math.max(c, Math.min(th - u.l, 14 * h * tr.en)); q_g(b.q, q_n, c * b.ii / wi); q_g(a.q, q_n, -c * a.ii / wi); }
        if (u.t === 'b') { /* codo y rodilla: bisagra con tope, para que nunca doblen al revés */ q_r.copy(a.q).invert().multiply(b.q); q_l(q_r, q_n); q_n.set(q_n.x - clamp(q_n.x, u.l[0], u.l[1]), q_n.y - clamp(q_n.y, -.3, .3), q_n.z - clamp(q_n.z, -.18, .18)); th = q_n.length(); if (th > 1e-4) { q_n.applyQuaternion(a.q).multiplyScalar(1 / th); const c = Math.min(th, 20 * h * tr.en); q_g(b.q, q_n, -c * b.ii / wi); q_g(a.q, q_n, c * a.ii / wi); } }
        /* la unión no se separa */ q_1.copy(u.ra).applyQuaternion(a.q); q_2.copy(u.rb).applyQuaternion(b.q); q_n.copy(b.x).add(q_2).sub(a.x).sub(q_1); const c = q_n.length(); if (c > 1e-7) { q_n.multiplyScalar(1 / c); const w1 = a.im + q_c.crossVectors(q_1, q_n).lengthSq() * a.ii, w2 = b.im + q_d.crossVectors(q_2, q_n).lengthSq() * b.ii, p = c / (w1 + w2); a.x.addScaledVector(q_n, p * a.im); b.x.addScaledVector(q_n, -p * b.im); q_g(a.q, q_c, p * a.ii); q_g(b.q, q_d, -p * b.ii); }
      }
      if (tr.t < .6) { /* si arrancó metido en el piso sube entero y sin tomar velocidad; si no, saldría despedido */ let p = 0; for (const k of to) p = Math.max(p, k.r - k.b.x.y - q_1.copy(k.p).applyQuaternion(k.b.q).y); if (p > .012) { p = Math.min(p - .01, 1.300 * h); for (const b of Bs) { b.x.y += p; b.xp.y += p; } } }
      for (const k of to) { /* piso: empuja para arriba y frena de costado */
        const b = k.b; q_1.copy(k.p).applyQuaternion(b.q); const y = b.x.y + q_1.y - k.r; k.to = 0; if (y >= 0) continue; q_2.copy(k.p).applyQuaternion(b.qp); const yp = b.xp.y + q_2.y - k.r; k.to = 1; k.vy = (y - yp) / h; q_1.y -= k.r; const co = Math.min(-y, Math.max(0, yp - y) + .4 * h), w = b.im + (q_1.x * q_1.x + q_1.z * q_1.z) * b.ii, l = co / w; b.x.y += l * b.im; q_g(b.q, q_c.set(-q_1.z, 0, q_1.x), l * b.ii);
        q_1.copy(k.p).applyQuaternion(b.q); q_d.copy(b.x).add(q_1).sub(b.xp).sub(q_2); q_d.y = 0; const d = q_d.length(); if (d > 1e-7) { q_d.multiplyScalar(-1 / d); q_1.y -= k.r; q_c.crossVectors(q_1, q_d); const wt = b.im + q_c.lengthSq() * b.ii, p = Math.min(d / wt, l * tr.mu * k.e); b.x.addScaledVector(q_d, p * b.im); q_g(b.q, q_c, p * b.ii); } }
      for (const b of Bs) { b.v.copy(b.x).sub(b.xp).multiplyScalar(1 / h); q_r.copy(b.q).multiply(q_i.copy(b.qp).invert()); q_l(q_r, b.w).multiplyScalar(1 / h); }
      /* pique cortito, y los músculos también frenan el bamboleo */
      for (const k of to) if (k.to && k.vy < -1.200) { const b = k.b, v = -k.vy * .2 - b.v.y; if (v > 0) { b.v.y += v * .7; tr.pum = Math.max(tr.pum || 0, -k.vy); } }
      for (const u of un) { const { a, b } = u, wi = a.ii + b.ii, c = Math.min(.5, u.k * f * .05 * h * wi); q_1.copy(a.w).sub(b.w).multiplyScalar(c / wi); b.w.addScaledVector(q_1, b.ii); a.w.addScaledVector(q_1, -a.ii); }
      const fr = Math.exp(-h * (tr.t > 1.300 ? 5 : .6)); for (const b of Bs) { b.v.x *= fr; b.v.z *= fr; b.w.multiplyScalar(fr); }
    }
  },

  /* ---------- lo que llama el muñeco en cada cuadro ---------- */
  /* Antes de calcular la pose: devuelve el esqueleto a como lo dejó la animación, sin la mezcla del cuadro anterior */
  antes(m) { const s = m.tr.sale; if (s?.p) m._hu.forEach((b, i) => b.quaternion.copy(s.p[i])); },
  /* Después de la pose y antes de copiarla al modelo */
  paso(m, dt) {
    const a = m.ac; let tr = m.tr;
    if (tr && Math.hypot(m.x - (tr.ux ?? m.x), m.y - (tr.uy ?? m.y)) > 2.500 * tr.S) { this.corta(m); tr = null; } if (tr) { tr.ux = m.x; tr.uy = m.y; }
    if (tr?.on && tr.a !== a) { this.suelta(m); }
    if (!m.tr && a && !a.nr && !a.yr && !this.no && this.DESDE[a.n] && dt > 0) {
      const u = a.t / a.d; if (a.n !== 'caer' && !a.fo?.t && a.t > (a.n === 'volar' ? a.d * .5 : .07)) { /* una foto antes, para saber con qué velocidad viene */ if (!a.fo) { const c = m._cu ||= this.cuerpo(m), t = { ...c, S: m.raiz.scale.x, o: q_o }; this.lee(m, t); a.fo = { t0: a.t, x: c.b.map(b => b.x.clone()), q: c.b.map(b => b.q.clone()) }; } }
      if (this.DESDE[a.n](a)) { if (a.fo) a.fo.t = a.t - a.fo.t0; a.yr = 1; tr = this.arranca(m, { ya: a.n === 'caer' && (m.wp ?? 1) < .9 }); tr.l = a.lado; } }
    tr = m.tr; if (!tr?.on) return; this.mueve(m, tr, dt);
  },
  mueve(m, tr, dt) {
    const S = tr.S, b = tr.b; tr.t += dt; if (m.raiz.scale.x !== S) { this.corta(m); return; }
    const en = clamp(tr.t / (tr.n === 'caer' ? .15 : .35), 0, 1); tr.en = clamp(tr.t / .25, .08, 1); this.H.forEach((h, i) => { if (!i) return; const q = tr.un[i - 1].qt.copy(m.b[hi[h[0]]].quaternion); if (h[1]) q.multiply(m.b[hi[h[1]]].quaternion); if (en < 1) q_r.copy(tr.un[i - 1].q0).slerp(q, en), q.copy(q_r); });
    /* el que barre sigue a su lugar en la jugada; los demás van donde los lleva la caída */
    let ax = 0, az = 0; if (tr.n === 'barrer') { const x = tr.px + (m.x - tr.o.x) / S, z = tr.pz + (m.y - tr.o.z) / S; ax = clamp((x - b[0].x.x) * 55 - b[0].v.x * 5, -30, 30); az = clamp((z - b[0].x.z) * 55 - b[0].v.z * 5, -30, 30); }
    if (!tr.quieto) { this.sim(tr, Math.min(dt, .05), ax, az); let e = 0; for (const c of b) e += c.v.lengthSq() + c.w.lengthSq() * .02; tr.ca = e < .05 && tr.t > 1.800 ? (tr.ca || 0) + dt : 0; if (tr.ca > .4) tr.quieto = 1; if (!isFinite(e)) { this.corta(m); return; } }
    /* de las partes a los huesos */
    const R = q_a.copy(m.raiz.quaternion).invert(), g = m.giro, B = m.b, q = (h, q) => B[hi[h]].quaternion.copy(q), rel = (i, j) => q_r.copy(b[i].q).invert().multiply(b[j].q); g.quaternion.copy(R).multiply(b[0].q); q_1.copy(tr.J.cad).sub(b[0].c).applyQuaternion(b[0].q).add(b[0].x).multiplyScalar(S).add(tr.o); tr.w = (tr.w || new T.Vector3()).copy(q_1); m.raiz.updateMatrixWorld(true); m.raiz.worldToLocal(q_1); g.position.copy(q_1).sub(q_2.copy(tr.J.cad).applyQuaternion(g.quaternion));
    B[0].quaternion.identity(); rel(0, 1); q('esp', q_i.identity().slerp(q_r, .5)); q('pec', q_i.invert().multiply(q_r)); rel(1, 2); q('cue', q_i.identity().slerp(q_r, .5)); q('cab', q_i.invert().multiply(q_r)); for (const [h, i, j] of [['hoI', 1, 3], ['coI', 3, 4], ['hoD', 1, 5], ['coD', 5, 6], ['muI', 0, 7], ['roI', 7, 8], ['muD', 0, 9], ['roD', 9, 10]]) q(h, rel(i, j)); if (m.som) m.som.position.set(q_1.x, .015, q_1.z);
    if (tr.pum && !tr.so) { tr.so = 1; if (tr.pum > 1.600) SND.bote?.(Math.min(.5, tr.pum * .09)); } m.wp = 1;
  },
  /* Termina la física: guarda cómo quedó y de ahí se levanta */
  suelta(m) {
    const tr = m.tr; tr.on = 0; if (!tr.w || !m._cu) { m.tr = null; return; } const L = m._hu ||= m.sk ? m.par.map(x => x.b) : m.b, piso = tr.b[0].x.y < .5; tr.sale = { t: 0, d: tr.n === 'barrer' ? .55 : piso ? 1.050 : .5, a: L.map(b => b.quaternion.clone()), gq: tr.b[0].q.clone(), gp: tr.w.clone(), p: null }; if (tr.n !== 'barrer' && tr.n !== 'caer' && Math.hypot(tr.w.x - m.x, tr.w.z - m.y) < 2.500) { m.pos(tr.w.x, tr.w.z); tr.ux = m.x; tr.uy = m.y; }
  },
  /* Con todo ya calculado, mezcla: cómo quedó tirado, en cuclillas con las manos en el piso, y lo que toca ahora */
  sale(m, dt) {
    const tr = m.tr, s = tr.sale, L = m._hu, g = m.giro, c = tr.J.cad; s.t += dt; if (s.t >= s.d) { m.tr = null; if (m.som) m.som.position.set(0, .015, 0); return; } const u = s.t / s.d, su = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, e1 = su(u / .62), e2 = su((u - .42) / .58);
    s.p = L.map((b, i) => (s.p?.[i] || new T.Quaternion()).copy(b.quaternion)); s.P ||= new T.Vector3(); s.P.copy(c).applyQuaternion(g.quaternion).add(g.position); const gq = (s.G ||= new T.Quaternion()).copy(g.quaternion);
    /* las cuclillas */ if (!s.c) { const o = m.b.map(b => b.quaternion.clone()), E = (h, x, y, z) => m.b[hi[h]].rotation.set(x, y || 0, z || 0), z = tr.s; for (const b of m.b) b.quaternion.identity(); E('esp', .5); E('pec', .25); E('cue', -.35); for (const [l, q] of [['I', 1], ['D', -1]]) { E('mu' + l, q === z ? -1.900 : -1.250, 0, q * .18); E('ro' + l, q === z ? 2.050 : 2.150); E('pi' + l, q === z ? -.35 : .3); E('ho' + l, -.75, 0, q * .22); E('co' + l, -.35); } if (m.sk) { m.sinc(1); s.c = L.map(b => b.quaternion.clone()); L.forEach((b, i) => b.quaternion.copy(s.p[i])); } else s.c = L.map(b => b.quaternion.clone()); m.b.forEach((b, i) => b.quaternion.copy(o[i])); }
    L.forEach((b, i) => { b.quaternion.copy(s.a[i]).slerp(s.c[i], e1).slerp(s.p[i], e2); }); q_a.copy(m.raiz.quaternion).invert(); q_r.copy(q_a).multiply(s.gq); q_i.setFromAxisAngle(q_t.set(1, 0, 0), .35); g.quaternion.copy(q_r).slerp(q_i, e1).slerp(gq, e2); m.raiz.updateMatrixWorld(true); m.raiz.worldToLocal(q_1.copy(s.gp)); q_2.set(lerp(q_1.x, s.P.x, .5), .44, lerp(q_1.z, s.P.z, .5)); q_1.lerp(q_2, e1).lerp(s.P, e2); if (m.som) m.som.position.set(q_1.x, .015, q_1.z); g.position.copy(q_1).sub(q_2.copy(c).applyQuaternion(g.quaternion));
  },
  /* Se olvida de todo: cambió la escena */
  corta(m) { if (m.som) m.som.position.set(0, .015, 0); if (!m.tr) return; if (m.tr.sale) this.antes(m); m.tr = null; m.giro.position.set(0, m.cur[51], 0); m.giro.rotation.set(m.cur[52], 0, m.cur[54]); },
  limpia(p3) { for (const m of [...p3.Y, ...p3.R]) this.corta(m); this.mu = { lluvia: .4, nieve: .45 }[p3.est?.clima] || .62; }
};
/* Cuentas cortas con vectores y giros, sin crear objetos nuevos */
let q_1, q_2, q_n, q_c, q_d, q_t, q_o, q_s, q_r, q_i, q_a, q_g0;
TRAPO.ini = () => { if (q_1) return; [q_1, q_2, q_n, q_c, q_d, q_t, q_o, q_s] = Array.from({ length: 8 }, () => new T.Vector3()); [q_r, q_i, q_a, q_g0] = Array.from({ length: 4 }, () => new T.Quaternion()); };
const q_v = (v, q) => q_s.copy(v).applyQuaternion(q);
/* El giro como eje por ángulo */
const q_l = (q, o) => { const s = q.w < 0 ? -1 : 1, n = Math.hypot(q.x, q.y, q.z); if (n < 1e-9) return o.set(0, 0, 0); const k = s * 2 * Math.atan2(n, Math.abs(q.w)) / n; return o.set(q.x * k, q.y * k, q.z * k); };
/* Gira q alrededor de w durante k */
const q_g = (q, w, k) => { q_g0.set(w.x * k * .5, w.y * k * .5, w.z * k * .5, 0).multiply(q); q.x += q_g0.x; q.y += q_g0.y; q.z += q_g0.z; q.w += q_g0.w; return q.normalize(); };
