/* Física de la pelota: aire, efecto (Magnus), pique con giro, palos, red y carteles.
   Por dentro usa los ejes de three: X lateral, Y altura, Z profundidad (el arco está en Z=0 y la red hacia Z negativo).
   El recorrido sale en coordenadas del juego: [t, x, y, z, rapidez, wx, wy, wz], con el giro en ejes de three. */
const PEL = { r: .11, k: .053, hz: 120 };
const FIS = {
  /* Fondo de la red a cada altura */
  fondo: h => -2.100 + clamp(h / 2.340, 0, 1) * .6,
  /* Cuánto se hunde la pelota en la red del fondo */
  hunde(x, y, z) { return y < 0 && Math.abs(x) < 3.900 && z < 2.600 ? Math.max(0, this.fondo(z) + PEL.r - y) : 0; },
  paso(s, h, o) {
    const R = PEL.r, v = Math.hypot(s.vx, s.vy, s.vz) || 1e-6, W = Math.hypot(s.wx, s.wy, s.wz), piso = s.y <= R + .001 && Math.abs(s.vy) < .3;
    /* Aire: la resistencia baja cuando va rápido, como en una pelota real. El giro la desvía. */
    const cd = v < 11 ? .42 : v > 20 ? .2 : lerp(.42, .2, (v - 11) / 9), D = PEL.k * cd * v, M = W > 1 ? PEL.k * Math.min(.33, R * W / v * 1.050) * v / W : 0;
    const Q = M * (o.comba || 1); let ax = -D * s.vx + Q * s.wy * s.vz - M * s.wz * s.vy, ay = -9.810 - D * s.vy + M * (s.wz * s.vx - s.wx * s.vz), az = -D * s.vz + M * s.wx * s.vy - Q * s.wy * s.vx;
    /* Viento: empuja más cuanto más rápido y más alto va. Pegada al piso casi no se entera */
    if (o.vi && !s.den) { const e = PEL.k * cd * v * (o.vf || 1) * clamp(.32 + s.y * .42, .32, 1); ax += e * o.vi[0]; az += e * o.vi[1]; }
    /* La curva dibujada en el disparo moderno: dobla parejo hasta llegar */
    if (o.cur && s.t < o.cur.t && !s.den && !s.palo) { ax += o.cur.k * s.vz; az -= o.cur.k * s.vx; }
    if (s.den) { /* adentro del arco: la red la frena y la devuelve sin fuerza */
      const hu = this.fondo(s.y) + R - s.z, la = Math.abs(s.x) - (POSTE - R), te = s.y - (TRAV - .1 - R);
      if (hu > 0) { az += hu * 620 - s.vz * 17; ax -= s.vx * 9; ay -= s.vy * 7; s.red ??= s.t; } if (la > 0) { ax -= Math.sign(s.x) * la * 620 + s.vx * 17; az -= s.vz * 8; s.red ??= s.t; } if (s.red !== undefined) { if (s.vz > 0) az -= s.vz * 7; ax -= s.vx * 1.500; } if (te > 0 && s.z < -.15) { ay -= te * 620 + s.vy * 17; az -= s.vz * 6; }
    }
    else if (s.z < 0 && s.z > -3) { /* la red desde afuera: el costado, el techo o el fondo, según por dónde viene, la frenan y la devuelven */
      const m = Math.abs(s.x), te = TRAV - .066 * Math.min(1.500, -s.z), fo = this.fondo(s.y), pl = s.y >= te ? 1 : m >= POSTE ? 2 : s.z <= fo ? 3 : 0; if (pl) s.por = pl; const p = s.por, k = p === 1 ? te + R - s.y : p === 2 ? POSTE + R - m : p === 3 ? s.z + R - fo : 0, en = p === 1 ? m < POSTE && s.z > -1.550 : p === 2 ? s.y < te && s.z > fo : m < POSTE && s.y < TRAV - .1;
      if (p && en && k > 0) { const f = 620 * k; if (p === 1) { ay += f - s.vy * 15; ax -= s.vx * 4; az -= s.vz * 4; } else if (p === 2) { ax += Math.sign(s.x) * f - s.vx * 15; ay -= s.vy * 3; az -= s.vz * 4; } else { az -= f + s.vz * 15; ax -= s.vx * 4; ay -= s.vy * 3; } s.red ??= s.t; }
    }
    const dw = Math.exp(-h * .18); s.wx *= dw; s.wy *= dw; s.wz *= dw;
    if (piso) { /* pasto: patina hasta que rueda, y rodando se va frenando */
      ay = 0; s.vy = 0; s.y = R; this.roce(s, (o.mu ?? .42) * 9.810 * h); const g = Math.hypot(s.vx, s.vz), f = g > 0 ? Math.max(0, 1 - (o.roza ?? 1.550) * h / g) : 0; s.vx *= f; s.vz *= f; s.wx *= f; s.wz *= f; s.wy *= 1 - 2.500 * h;
    }
    s.vx += ax * h; s.vy += ay * h; s.vz += az * h; s.x += s.vx * h; s.y += s.vy * h; s.z += s.vz * h;
    if (s.y < R) { s.y = R; const n = -s.vy; if (n > .8) { const e = clamp(.63 - n * .014, .36, .63); s.vy = n * e * (o.pica ?? 1); this.roce(s, (o.mu ?? .42) * (1 + e) * n); s.pq = (s.pq || 0) + 1; } else s.vy = 0; }
    if (!o.libre && Math.abs(s.z) < .6) { /* palos y travesaño: rebote según dónde pega */
      if (s.y < TRAV + .06) for (const p of [-POSTE, POSTE]) this.cano(s, 'x', p, 'z', 0); if (Math.abs(s.x) < POSTE + .06) this.cano(s, 'y', TRAV, 'z', 0);
    }
    const mu = o.muro ?? -3.750, al = o.alto ?? 1.020; if (!s.den && s.z < mu && s.z > mu - .8 && s.y < al && s.vz < 0) { s.z = mu; s.vz *= -.42; s.vx *= .7; s.vy *= .7; }
    if (s.z < -9.300 && !s.den) { s.z = -9.300; s.vz *= -.2; s.vx *= .4; }
    s.t += h;
  },
  /* El roce contra el piso cambia velocidad por giro (la pelota es una cáscara: I = 2/3 m r²) */
  roce(s, mx) { const R = PEL.r, a = s.vx + s.wz * R, b = s.vz - s.wx * R, l = Math.hypot(a, b); if (l < 1e-4) return; const d = Math.min(.4 * l, mx), x = a / l, z = b / l; s.vx -= x * d; s.vz -= z * d; s.wx += z * d * 1.500 / R; s.wz -= x * d * 1.500 / R; },
  cano(s, a, ca, b, cb) { const da = s[a] - ca, db = s[b] - cb, l = Math.hypot(da, db), m = PEL.r + .06; if (l >= m || l < 1e-5) return; const na = da / l, nb = db / l, va = 'v' + a, vb = 'v' + b, vn = s[va] * na + s[vb] * nb; s[a] = ca + na * m; s[b] = cb + nb * m; if (vn < 0) { s[va] -= vn * 1.680 * na; s[vb] -= vn * 1.680 * nb; s.wx *= .5; s.wy *= .5; s.wz *= .5; if (!s.palo) s.palo = { t: s.t, x: s.x, z: s.y }; } },
  /* Simula un tiro completo. p y v en coordenadas del juego; w en ejes de three */
  vuelo(p, v, w = [0, 0, 0], o = {}) {
    const s = { x: p.x, y: Math.max(PEL.r, p.z), z: p.y, vx: v[0], vy: v[2], vz: v[1], wx: w[0], wy: w[1], wz: w[2], t: 0 }, N = 2, h = 1 / PEL.hz / N, P = [[0, s.x, s.z, s.y, Math.hypot(s.vx, s.vy, s.vz), ...w]]; let cru = null; const tm = o.tm || 6;
    for (let i = 1; i < tm * PEL.hz; i++) {
      for (let j = 0; j < N; j++) {
        const z0 = s.z, x0 = s.x, y0 = s.y; this.paso(s, h, o); if (z0 > 0 && s.z <= 0 && !cru?.den) { const k = z0 / (z0 - s.z), x = lerp(x0, s.x, k), y = lerp(y0, s.y, k); cru = { t: s.t, i, x, z: y, den: Math.abs(x) < POSTE && y < TRAV }; }
        if (cru?.den && !s.den) { if (s.z < -PEL.r) s.den = 1; else if (s.z > .02) cru = null; } if (s.den && s.z > -PEL.r && s.vz > 0) s.vz *= .9;
      }
      const g = Math.hypot(s.vx, s.vy, s.vz); P.push([i / PEL.hz, s.x, s.z, s.y, g, s.wx, s.wy, s.wz]); if (g < .12 && s.y < PEL.r + .01 && s.t > .2) break;
    }
    let fin = null; if (cru?.den && s.den) fin = { r: 'gol', i: cru.i, t: cru.t, x: cru.x, z: cru.z, palo: s.palo }; else if (s.palo) fin = { r: 'palo', i: Math.max(1, Math.round(s.palo.t * PEL.hz)), ...s.palo }; else if (cru && !cru.den) fin = { r: 'afuera', i: cru.i, t: cru.t, x: cru.x, z: cru.z };
    return { P, fin, red: s.red };
  },
  /* Busca la velocidad para llegar a un punto en un tiempo dado (tiros de rivales y compañeros) */
  hacia(p, q, T, w, o = {}) { const v = [(q.x - p.x) / T, (q.y - p.y) / T, (q.z - p.z) / T + 4.900 * T]; for (let k = 0; k < 7; k++) { const { P } = this.vuelo(p, v, w, { ...o, libre: 1, tm: T + .03 }), e = this.en(P, T); v[0] += (q.x - e[1]) / T; v[1] += (q.y - e[2]) / T; if (!o.raso) v[2] += (q.z - e[3]) / T; } return this.vuelo(p, v, w, o); },
  /* Posición en un instante, interpolada para que se mueva suave a cualquier velocidad de pantalla */
  en(P, t) { const f = clamp(t * PEL.hz, 0, P.length - 1), i = Math.floor(f), a = P[i], b = P[Math.min(i + 1, P.length - 1)], k = f - i; return a.map((v, j) => v + (b[j] - v) * k); },
  /* Rebote en un jugador o en las manos: prueba hasta que no termine en gol */
  az: (a, b) => a + Math.random() * (b - a),
  rebote(p, f, o) { const rndv = this.az; let r; for (let i = 0; i < 8; i++) { r = this.vuelo(p, f(i), [rndv(-20, 20), rndv(-20, 20), rndv(-20, 20)], o); if (r.fin?.r !== 'gol') return r; } return this.vuelo(p, [f(0)[0], 4, 2], [0, 0, 0], o); }
};
