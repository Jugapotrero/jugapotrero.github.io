/* La red del arco: una tela de puntos unidos por hilos. En cada cuadro los puntos siguen su impulso, la pelota los empuja, el viento los infla,
   y los hilos y las sogas los traen de vuelta. Está atada al travesaño, a los palos, al piso y a los dos soportes de atrás.
   Ejes de three: x a lo ancho, y altura, z hacia adentro del arco (negativo) */
class Red {
  constructor(mat, viva) {
    const n3 = T3.nivel, nx = this.nx = n3 > 2 ? 42 : n3 === 2 ? 34 : 24, nr = n3 > 1 ? 8 : 6, nb = n3 > 1 ? 13 : 9, H = [], W = [], K = [], L = [], E = new Set(), RV = [], UV = [], IX = [], C = .146;
    const pon = (x, y, z, w, k) => { H.push(x, y, z); W.push(w); K.push(k); return W.length - 1; }, S = (i, j) => j * (nx + 1) + i, une = (a, b) => { const k = a < b ? a * 1e5 + b : b * 1e5 + a; if (a !== b && !E.has(k)) { E.add(k); L.push(a, b); } };
    /* techo y fondo: una sola tela que baja del travesaño al piso. La soga de atrás (j = nr) tira más fuerte que el resto */
    const perf = j => { if (j <= nr) { const k = j / nr; return [TRAV - .1 * k - Math.sin(k * Math.PI) * .05, -1.5 * k]; } const k = (j - nr) / nb; return [Math.max(.015, (TRAV - .1) * (1 - k)), -1.5 - .6 * k]; };
    for (let j = 0; j <= nr + nb; j++) { const [y, z] = perf(j); for (let i = 0; i <= nx; i++) pon(lerp(-POSTE, POSTE, i / nx), y, z, !j || j === nr + nb || j === nr && (!i || i === nx) ? 0 : 1, j === nr ? 240 : 26); }
    const la = [0, 1].map(s => { const A = [], e = s ? nx : 0, x = s ? POSTE : -POSTE; for (let m = 0; m <= nb; m++) { const f = [], [yb, zb] = perf(nr + m), yf = Math.max(.015, TRAV * (1 - m / nb)); for (let c = 0; c <= nr; c++) f.push(!m ? S(e, c) : c === nr ? S(e, nr + m) : pon(x, lerp(yf, yb, c / nr), zb * c / nr, !c || m === nb ? 0 : 1, 30)); A.push(f); } return A; });
    const pano = (f, c, id, uv) => { const b = RV.length; for (let r = 0; r < f; r++) for (let q = 0; q < c; q++) { const p = id(q, r); RV.push(p); UV.push(...uv(p, q, r)); if (q) une(p, id(q - 1, r)); if (r) une(p, id(q, r - 1)); if (q && r) { const k = b + r * c + q; IX.push(k - c - 1, k - 1, k - c, k - 1, k, k - c); } } };
    pano(nr + nb + 1, nx + 1, S, (p, q, r) => [(H[p * 3] + POSTE) / C, (r <= nr ? r / nr * 1.5 : 1.5 + (r - nr) / nb * 2.42) / C]); for (const A of la) pano(nb + 1, nr + 1, (q, r) => A[r][q], p => [-H[p * 3 + 2] / C, H[p * 3 + 1] / C]);
    this.H = new Float32Array(H); this.X = new Float32Array(H); this.Q = new Float32Array(H); this.V = new Float32Array(H.length); this.W = new Uint8Array(W); this.K = new Float32Array(K); this.L = new Uint16Array(L); this.D = new Float32Array(L.length / 2); for (let i = 0; i < this.D.length; i++) { const a = L[i * 2] * 3, b = L[i * 2 + 1] * 3; this.D[i] = Math.hypot(H[a] - H[b], H[a + 1] - H[b + 1], H[a + 2] - H[b + 2]) * 1.012; }
    this.RV = new Uint16Array(RV); const g = new T.BufferGeometry(); this.P = new T.BufferAttribute(new Float32Array(RV.length * 3), 3); g.setAttribute('position', this.P); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setIndex(IX); this.malla = new T.Mesh(g, mat); this.malla.frustumCulled = false; this.malla.userData.vivo = 1; this.viva = viva; this.t = 0; this.act = 0; this.copia();
  }
  copia() { const P = this.P.array, X = this.X, R = this.RV; for (let i = 0; i < R.length; i++) { const a = R[i] * 3, b = i * 3; P[b] = X[a]; P[b + 1] = X[a + 1]; P[b + 2] = X[a + 2]; } this.P.needsUpdate = true; }
  quieta() { this.X.set(this.H); this.V.fill(0); this.b0 = null; this.act = 0; this.copia(); }
  /* Un pelotazo en el palo hace temblar todo el arco */
  sacude(f = 1) { this.act = 3; for (let i = 0; i < this.W.length; i++) if (this.W[i]) { const k = f * Math.exp(this.H[i * 3 + 2] * .9); for (let q = 0; q < 3; q++) this.V[i * 3 + q] += (Math.random() - .5) * 5 * k; } }
  /* b: la pelota [x, altura, z] o null · v: viento [x, z] en m/s */
  paso(dt, b, v) {
    if (!this.viva || dt <= 0) return; this.t += dt; this.act -= dt; let a = this.b0; if (b && (!a || Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) > 2.5)) a = b; this.b0 = b ? [...b] : null;
    const toca = b && Math.abs(b[0]) < 4.4 && b[2] < .4 && b[2] > -3.4 && b[1] < 3.2, vi = v ? Math.hypot(v[0], v[1]) : 0; if (toca) this.act = 3; if (this.act <= 0 && (vi < 1 || T3.nivel < 2)) return;
    const { X, Q, V, H, W, K, L, D } = this, n = W.length, d = Math.min(dt, .05), N = clamp(Math.max(Math.ceil(d / .009), toca ? Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / .085) : 1), 1, 9), h = d / N, am = Math.exp(-h * 1.7), R = this.nx > 30 ? .2 : .25;
    for (let s = 1; s <= N; s++) {
      const ra = this.t * 2.1; for (let i = 0; i < n; i++) { if (!W[i]) continue; const o = i * 3, k = K[i], x = X[o], z = X[o + 2], so = vi ? .34 * (.62 + .38 * Math.sin(ra + x * .9 + z * 1.7)) : 0; V[o] = (V[o] + ((H[o] - x) * k + (vi ? v[0] * so : 0)) * h) * am; V[o + 1] = (V[o + 1] + ((H[o + 1] - X[o + 1]) * k - 1.4) * h) * am; V[o + 2] = (V[o + 2] + ((H[o + 2] - z) * k + (vi ? v[1] * so : 0)) * h) * am; for (let q = 0; q < 3; q++) { Q[o + q] = X[o + q]; X[o + q] += V[o + q] * h; } }
      for (let it = 0; it < 4; it++) for (let c = 0; c < D.length; c++) { const i = L[c * 2], j = L[c * 2 + 1], w = W[i] + W[j]; if (!w) continue; const p = i * 3, q = j * 3, x = X[q] - X[p], y = X[q + 1] - X[p + 1], z = X[q + 2] - X[p + 2], l = Math.sqrt(x * x + y * y + z * z); if (l <= D[c]) continue; /* un hilo tira, nunca empuja */ const e = (l - D[c]) / l / w * .82; if (W[i]) { X[p] += x * e; X[p + 1] += y * e; X[p + 2] += z * e; } if (W[j]) { X[q] -= x * e; X[q + 1] -= y * e; X[q + 2] -= z * e; } }
      if (toca) { const u = s / N, bx = lerp(a[0], b[0], u), by = lerp(a[1], b[1], u), bz = lerp(a[2], b[2], u); for (let i = 0; i < n; i++) { if (!W[i]) continue; const o = i * 3, x = X[o] - bx, y = X[o + 1] - by, z = X[o + 2] - bz, l2 = x * x + y * y + z * z; if (l2 > R * R || l2 < 1e-8) continue; const l = Math.sqrt(l2), k = R / l; X[o] = bx + x * k; X[o + 1] = by + y * k; X[o + 2] = bz + z * k; } }
      for (let i = 0; i < n; i++) { if (!W[i]) continue; const o = i * 3; if (X[o + 1] < .012) X[o + 1] = .012; for (let q = 0; q < 3; q++) V[o + q] = clamp((X[o + q] - Q[o + q]) / h, -34, 34); }
    }
    this.copia();
  }
}
