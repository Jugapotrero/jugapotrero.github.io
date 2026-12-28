/* El viento: sale uno distinto en cada jugada, empuja la pelota mientras está en el aire y se ve en el cartel de arriba,
   en las banderas, en la lluvia y en unas ráfagas finitas. La cuenta está en FIS.paso; acá se sortea y se dibuja */
const VIENTO = {
  BASE: { sol: [5, 24], lluvia: [14, 34], nieve: [8, 26], niebla: [0, 6] },
  /* Cuánto sopla ese día en esa cancha, en km/h. En la Patagonia, más */
  dia(P) { const m = P.m, i = m.sel ? 9000 : m.a, h = Math.abs(Math.sin(i * 7.313 + S.w.wk * 41.771 + S.w.y * 3.917) * 24634.6345) % 1, [a, b] = this.BASE[P.clima] || this.BASE.sol, sur = !m.sel && FRIO.includes(club(i)[F.prov]) ? 9 : 0; return a + (b - a) * h * h + sur; },
  /* El de esta jugada: k en km/h; x, y en metros por segundo. Las situaciones que hablan del viento lo traen fuerte y hacia el arco */
  para(P) {
    if (P.ent) return null; const f = P.nx?.vi; let k = Math.round(f ? rnd(38, 48) : Math.min(55, this.dia(P) * rnd(.45, 1.650))), a = f ? -Math.PI / 2 + rnd(-.3, .3) : rnd(0, 6.28318); if (!f && P.sor) [k, a] = CAP.viento(P, k, a); return this.de(k, a);
  },
  de: (k, a) => k < 3 ? { k: 0, x: 0, y: 0 } : { k, x: Math.cos(a) * k / 3.6, y: Math.sin(a) * k / 3.6 },
  parte(P) { const d = this.dia(P); return P.ent || d < 21 ? '' : d > 29 ? 'Hay un viento bárbaro: ya se voló un paraguas. Mirá el cartelito antes de pegarle.' : 'Está ventoso: fijate para dónde sopla antes de pegarle.'; },
  /* Para dónde va, visto desde la cámara: [a la derecha, hacia adelante] */
  vista(J, v, real) { const c = J.cam; let rx = c.rx, ry = c.ry; if (real) { const w = this._w ||= new T.Vector3(); w.set(1, 0, 0).applyQuaternion(J.p3.cam.quaternion); const l = Math.hypot(w.x, w.z); if (l > .2) { rx = w.x / l; ry = w.z / l; } } return [v.x * rx + v.y * ry, v.x * ry - v.y * rx]; },
  dice(J, v, real) { const [r, f] = this.vista(J, v, real), R = Math.abs(r), A = Math.abs(f), la = r > 0 ? 'derecha' : 'izquierda', ad = J.alto ? f > 0 ? 'hacia arriba' : 'hacia abajo' : f > 0 ? 'a favor' : 'en contra'; return R > A * 2.4 ? `hacia la ${la}` : A > R * 2.4 ? ad : `${ad} y a la ${la}`; },
  color: k => k < 16 ? '#ffffff' : k < 30 ? '#ffe04a' : '#ff8a5c',
  /* El cartelito: flecha que gira con la cámara, velocidad y hacia dónde sopla */
  pinta(J) {
    const v = J.sp.viento, f = J.fase; if (!v || J.rep || J.sal || J.espera || !['apunta', 'toque', 'vuela', 'ataja'].includes(f)) return; const c = J.c, y = 63, h = 36, k = this.color(v.k), q = v.k > 0, real = J.p3 && !J.alto && T3.listo; c.save(); c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    const a = q ? `${v.k} km/h` : 'Sin viento', b = q ? this.dice(J, v, real) : ''; c.font = '900 23px Big Shoulders, Impact, Arial'; const wa = c.measureText(a).width; c.font = '650 14px Figtree, Arial, sans-serif'; const wb = b ? c.measureText(b).width + 8 : 0, w = (q ? 38 : 14) + wa + wb + 14, x = J.W / 2 - w / 2;
    c.fillStyle = 'rgba(12,14,18,.8)'; c.beginPath(); c.roundRect(x, y - h / 2, w, h, h / 2); c.fill(); let tx = x + 14;
    if (q) { const [r, ad] = this.vista(J, v, real), an = Math.atan2(r, ad) + (J.calmo ? 0 : Math.sin(J.t * (3 + v.k * .12)) * .035 * Math.min(3, v.k / 12)); c.fillStyle = k; c.beginPath(); c.arc(x + 19, y, 14, 0, 7); c.fill(); c.save(); c.translate(x + 19, y); c.rotate(an); c.fillStyle = '#14161a'; c.beginPath(); c.moveTo(0, -10); c.lineTo(7, 0); c.lineTo(2.4, 0); c.lineTo(2.4, 9); c.lineTo(-2.4, 9); c.lineTo(-2.4, 0); c.lineTo(-7, 0); c.closePath(); c.fill(); c.restore(); tx = x + 39; }
    c.fillStyle = k; c.font = '900 23px Big Shoulders, Impact, Arial'; c.fillText(a, tx, y + 8); if (b) { c.fillStyle = '#e9edf0'; c.font = '650 14px Figtree, Arial, sans-serif'; c.fillText(b, tx + wa + 8, y + 5); } c.restore();
  },
  N: 14, M: 7,
  /* Ráfagas: cintas finitas que pasan alrededor de la jugada */
  trae(p3) {
    const { N, M } = this, G = new T.BufferGeometry(), I = []; G.setAttribute('position', new T.BufferAttribute(new Float32Array(N * M * 6), 3)); G.setAttribute('color', new T.BufferAttribute(new Float32Array(N * M * 8).fill(1), 4)); for (let n = 0; n < N; n++) for (let i = 0; i < M - 1; i++) { const a = (n * M + i) * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } G.setIndex(I);
    const m = p3.raf = new T.Mesh(G, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: 2 })); m.frustumCulled = false; m.renderOrder = 4; m.visible = false; p3.escena.add(m);
  },
  /* Al empezar cada jugada: banderas, lluvia y papelitos toman el viento nuevo */
  sopla(p3, v) { const E = p3.est, x = v?.x || 0, y = v?.y || 0; E.vto = [x, y]; if (v?.k) { const a = Math.atan2(-y, x); (E.baner || []).forEach((f, i) => { f.rotation.y = a + Math.sin(i * 7) * .16; }); } E.uLl?.vi.value.set(v?.k ? x : 1.6, y); p3.raf.visible = false; p3.rafL = null; },
  mueve(J, d) {
    const p3 = J.p3, m = p3.raf, v = J.sp.viento; if (!m) return; const ve = v && v.k >= 6 && !J.calmo && !J.rep && !J.sal && !J.espera && ['apunta', 'toque', 'vuela', 'ataja'].includes(J.fase); m.visible = !!ve; if (!ve) return;
    const { N, M } = this, al = J.desde, n = Math.min(N, Math.round(3 + v.k / 3.4)), P = m.geometry.attributes.position, K = m.geometry.attributes.color, cam = p3.cam, V = Math.hypot(v.x, v.y), ux = v.x / V, uy = v.y / V, D = this._d ||= new T.Vector3(), A = this._a ||= new T.Vector3(), L = this._l ||= new T.Vector3(), Z = Math.random; cam.getWorldDirection(D);
    const cx = al ? cam.position.x : cam.position.x + D.x * 9, cy = al ? cam.position.z : cam.position.z + D.z * 9, an = al ? 11 : 7, l = .5 + V * (al ? .32 : .16), g = al ? .07 : .011;
    p3.rafL ||= Array.from({ length: N }, () => ({ u: 9, T: 1, e: Z() * 1.4 })); p3.rafL.forEach((r, j) => {
      if (j < n) { r.u += d; if (r.u > r.T) { r.e -= d; if (r.e <= 0) { r.u = 0; r.T = .8 + Z() * .7; r.e = Z() * .5; r.x = cx + (Z() - .5) * 2 * an - ux * V * r.T * .5; r.y = cy + (Z() - .5) * 2 * an - uy * V * r.T * .5; r.z = al ? .5 : .3 + Z() * 3.4; r.f = Z() * 6; } } }
      const k = j < n && r.u <= r.T ? Math.sin(r.u / r.T * Math.PI) : 0, x0 = (r.x || 0) + ux * V * r.u, y0 = (r.y || 0) + uy * V * r.u;
      for (let i = 0; i < M; i++) { const s = i / (M - 1), o = Math.sin(r.u * 4 + (r.f || 0) + s * 3.2) * .13, q = (j * M + i) * 2; A.set(x0 - ux * l * s - uy * o * .6, (r.z || 0) + o * .5, y0 - uy * l * s + ux * o * .6); L.set(cam.position.x - A.x, cam.position.y - A.y, cam.position.z - A.z); const di = L.length(); L.set(L.y * uy, L.z * ux - L.x * uy, -L.y * ux).normalize().multiplyScalar(k ? g : 0); P.setXYZ(q, A.x + L.x, A.y + L.y, A.z + L.z); P.setXYZ(q + 1, A.x - L.x, A.y - L.y, A.z - L.z); const w = k * Math.sin(s * Math.PI) * .5 * clamp((di - 1.6) / 2, 0, 1); K.setW(q, w); K.setW(q + 1, w); }
    }); P.needsUpdate = K.needsUpdate = true;
  }
};
