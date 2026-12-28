/* Manos con dedos que se mueven. El modelo trae la mano fija en garra; acá se le agregan huesos (dos por dedo y uno al pulgar)
   y se reparten los puntos de la malla una sola vez, al cargar. Todo está en el espacio del hueso de la mano:
   y va hacia los dedos, x hacia donde mira la palma (en la derecha, espejado) y z hacia el pulgar. */
const MANO = {
  /* Índice, mayor, anular y meñique: nudillo, largo del primer tramo y ángulos con los que vienen modelados */
  D: [[.006, .105, .038, .045, 30, 68], [.006, .106, .012, .048, 38, 83], [.006, .098, -.012, .043, 45, 93], [.006, .088, -.034, .034, 50, 100]],
  P: { l: [[.035, .05, .052], [.098, .108, .056]], r: [[.035, .05, .052], [.085, .09, .108]] },
  /* Ángulo de cada tramo del índice y del meñique (los del medio van entre los dos) y hacia dónde apunta el pulgar */
  POSE: {
    suelta: [18, 48, 32, 74, [.5, .82, .22]], corre: [46, 112, 58, 128, [.62, .7, -.16]], puno: [74, 172, 82, 178, [.62, .62, -.5]],
    abierta: [-2, 16, 6, 26, [.3, .7, .64]], agarra: [14, 62, 22, 72, [.72, .62, .3]], palma: [2, 22, 5, 26, [.16, .86, .46]]
  },
  /* Con qué mano va cada acción. El festejo depende de cuál es */
  AC: { festejo: ['abierta', 'abierta', 'puno', 'abierta', 'palma', 'suelta', 'suelta', 'abierta', 'puno', 'puno'], volar: 'abierta', ataje: 'abierta', lista: 'abierta', caer: 'abierta', lamento: 'suelta', barrera: 'suelta', posa: 'suelta', abrazo: 'suelta', patear: 'suelta', cabecear: 'corre', salto: 'corre', dolor: 'agarra' },
  s: (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); },
  nudo(i) { const [x, y, z, l, g] = this.D[i], a = g * Math.PI / 180; return [x + Math.sin(a) * l, y + Math.cos(a) * l, z]; },
  /* Agrega los huesos al modelo leído y reparte los puntos de cada malla que tenga manos */
  arma(m, mallas) {
    const J = m.J, sk = J.skins[0], inv = m.acc(sk.inverseBindMatrices).a, n0 = sk.joints.length, M = [], nue = {}; m.inv = inv;
    for (const L of ['l', 'r']) {
      const h = sk.joints.findIndex(j => J.nodes[j].name === 'hand_' + L), sg = L === 'l' ? 1 : -1, base = new T.Matrix4().fromArray(inv, h * 16), N = J.nodes[sk.joints[h]]; nue[L] = { h, base, sg, q: [] };
      const pon = (nom, pad, p, rel) => { const id = J.nodes.push({ name: nom + '_' + L, translation: rel }) - 1; (pad.children ||= []).push(id); sk.joints.push(id); M.push(...new T.Matrix4().makeTranslation(-p[0], -p[1], -p[2]).multiply(base).elements); nue[L].q.push(sk.joints.length - 1); return J.nodes[id]; }, es = p => [p[0] * sg, p[1], p[2]];
      for (let i = 0; i < 4; i++) { const a = es(this.D[i]), b = es(this.nudo(i)), n = pon('dedo' + i, N, a, a); pon('punta' + i, n, b, [b[0] - a[0], b[1] - a[1], b[2] - a[2]]); } const t = es(this.P[L][0]); pon('pulgar', N, t, t);
    }
    m.inv = new Float32Array([...inv.slice(0, n0 * 16), ...M]);
    for (const g of new Set(mallas)) this.reparte(g, nue);
  },
  reparte(g, nue) {
    const P = g.attributes.position, S = g.attributes.skinIndex, W = g.attributes.skinWeight, v = new T.Vector3(), nw = new Float32Array(P.count * 4), ni = new Uint16Array(P.count * 4); let hay = 0;
    for (let i = 0; i < P.count; i++) {
      for (let k = 0; k < 4; k++) { nw[i * 4 + k] = W.getComponent(i, k); ni[i * 4 + k] = S.getComponent(i, k); }
      for (const L of ['l', 'r']) {
        const { h, base, sg, q } = nue[L]; let k = 0; while (k < 4 && !(ni[i * 4 + k] === h && nw[i * 4 + k] > .5)) k++; if (k > 3) continue; hay = 1;
        v.fromBufferAttribute(P, i).applyMatrix4(base); const x = v.x * sg, y = v.y, z = v.z, R = [];
        const [a, b] = this.P[L], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz), rx = x - a[0], ry = y - a[1], rz = z - a[2], al = (rx * dx + ry * dy + rz * dz) / l, pe = Math.sqrt(Math.max(0, rx * rx + ry * ry + rz * rz - al * al)), wp = this.s(-.008, .02, al) * (1 - this.s(.021, .03, pe)) * (z > .024 && !(y > .122) ? 1 : 0);
        if (wp > 0) R.push([q[8], wp]); else {
          /* el dedo más cercano según el ancho de la mano */ const d = z > .0245 ? 0 : z > -.0012 ? 1 : z > -.0238 ? 2 : 3, D = this.D[d], g1 = D[4] * Math.PI / 180, g2 = D[5] * Math.PI / 180, N = this.nudo(d), t1 = (x - D[0]) * Math.sin(g1 * .5) + (y - D[1]) * Math.cos(g1 * .5), gm = (g1 + g2) / 2, t2 = (x - N[0]) * Math.sin(gm) + (y - N[1]) * Math.cos(gm), w2 = this.s(-.009, .009, t2) * this.s(0, .015, t1), w1 = Math.max(w2, this.s(-.012, .012, t1));
          if (w2 > 0) R.push([q[d * 2 + 1], w2]); if (w1 - w2 > 0) R.push([q[d * 2], w1 - w2]);
        }
        const w0 = nw[i * 4 + k]; let us = 0; for (const [b1, w] of R) us += w; const L4 = [[h, w0 * (1 - us)], ...R.map(([b1, w]) => [b1, w * w0])]; for (let c = 0; c < 4; c++) if (c !== k && nw[i * 4 + c] > 0) L4.push([ni[i * 4 + c], nw[i * 4 + c]]); L4.sort((p, q) => q[1] - p[1]); const T4 = L4.slice(0, 4), tt = T4.reduce((p, q) => p + q[1], 0); for (let c = 0; c < 4; c++) { ni[i * 4 + c] = T4[c]?.[0] || 0; nw[i * 4 + c] = (T4[c]?.[1] || 0) / tt; }
      }
    }
    if (hay) { g.setAttribute('skinIndex', new T.BufferAttribute(ni, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(nw, 4)); }
  },
  /* Los giros de cada hueso para una pose, calculados una vez */
  gi: {},
  giros(n, L) {
    return this.gi[n + L] ||= (() => { const [a1, a2, b1, b2, p] = this.POSE[n], sg = L === 'l' ? 1 : -1, E = new T.Vector3(0, .12, 1).normalize(), R = []; for (let i = 0; i < 4; i++) { const u = i / 3, D = this.D[i], x = lerp(a1, b1, u), y = lerp(a2, b2, u), g = Math.PI / 180, q1 = new T.Quaternion().setFromAxisAngle(E, -sg * (x - D[4]) * g), q2 = new T.Quaternion().setFromAxisAngle(E, -sg * ((y - x) - (D[5] - D[4])) * g); R.push(q1, q2); }
      const [a, b] = this.P[L], v = (x, y, z) => new T.Vector3(x * sg, y, z).normalize(); R.push(new T.Quaternion().setFromUnitVectors(v(b[0] - a[0], b[1] - a[1], b[2] - a[2]), v(...p))); return R; })();
  },
  /* La pose que le toca al jugador según lo que está haciendo */
  /* m.mano pide una pose para el cuadro que viene: hay que repetirlo mientras dure */
  toca(m) { const y = m.mano; if (y) { m.mano = 0; return y; } const a = m.ac, x = a && this.AC[a.n]; if (x) return Array.isArray(x) ? x[a.w || 0] || 'suelta' : x; return m.v > 2 ? 'corre' : 'suelta'; },
  paso(m, dt) {
    const n = this.toca(m), F = m.dd ||= ['l', 'r'].map(L => ['dedo0', 'punta0', 'dedo1', 'punta1', 'dedo2', 'punta2', 'dedo3', 'punta3', 'pulgar'].map(k => m.sk.bones.find(b => b.name === k + '_' + L))); if (m.dn !== n) { m.dt = m.dn ? 0 : 1; m.dn = n; } else if (m.dt >= 1.200) return;
    m.dt += dt; const k = m.dt >= 1 ? 1 : 1 - Math.exp(-dt * 11); F.forEach((f, i) => { const G = this.giros(n, i ? 'r' : 'l'); f.forEach((b, j) => k >= 1 ? b.quaternion.copy(G[j]) : b.quaternion.slerp(G[j], k)); });
  },
  /* Orienta una mano en el mundo: hacia dónde miran la palma y los dedos. Va después de manos() */
  gira(m, L, pal, ded, q = 1) {
    const h = m.huesoB(L)[2], V = this._v ||= [0, 0, 0].map(() => new T.Vector3()), [X, Y, Z] = V, M = this._m ||= new T.Matrix4(), Q = this._q ||= [new T.Quaternion(), new T.Quaternion()]; if (!m.sk) return; Y.copy(ded).normalize(); X.copy(pal).addScaledVector(Y, -pal.dot(Y)).normalize(); if (L === 'r') X.negate(); Z.crossVectors(X, Y); M.makeBasis(X, Y, Z); Q[0].setFromRotationMatrix(M); h.parent.getWorldQuaternion(Q[1]).invert(); Q[1].multiply(Q[0]); q >= 1 ? h.quaternion.copy(Q[1]) : h.quaternion.slerp(Q[1], q); h.updateMatrixWorld(true);
  }
};
