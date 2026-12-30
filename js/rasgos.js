/* Rasgos: caras, peinados, barbas, cuerpos, vinchas y tatuajes. Todo sale del mismo modelo: se deforman o suman piezas una sola
   vez y los jugadores las comparten. Medidas en metros, con la cabeza entre 1,53 y 1,81 de alto y la nariz hacia z positivo */
const RAS = {
  /* an ancho de cara, ma mandíbula, la largo del mentón, me mentón hacia adelante, na nariz, nb ancho de nariz, po pómulos, al frente, oj separación de ojos, ce cejas, or orejas */
  CARAS: [
    { ce: .85 }, { an: -.075, la: .012, na: .005, al: .009, ce: .5 }, { an: .065, ma: .110, me: .005, nb: .38, ce: 1.150 }, { ma: -.170, po: .006, na: -.004, oj: .002, or: .005, ce: .6 }, { an: .02, ma: .05, na: .0125, nb: .16, la: .006, ce: 1 },
    { an: -.02, ma: .09, me: .010, la: .009, po: .005, ce: .8 }, { an: .095, ma: .03, la: -.008, nb: .55, na: -.003, al: -.006, ce: .7 }, { an: -.05, ma: -.09, al: .016, oj: -.002, na: .005, or: .008, ce: .45 }
  ],
  PELO: ['pelo_corto', 'pelo_rulos', 'pelo_raya', 'pelo_cresta', '', 'pelo_rodete', 'pelo_rapado', 'pelo_afro', 'pelo_cubana', 'pelo_trenzas', 'pelo_largo'],
  BARBA: ['', 'pelo_barba', 'barba_candado', 'barba_bigote', 'barba_larga', 'barba_corta'], BARBAS: ['Sin barba', 'Completa', 'Candado', 'Bigote', 'Larga', 'De tres días'],
  VINCHA: ['', '#f4f4ef', '#17191f', 'club'], VINCHAS: ['Sin vincha', 'Blanca', 'Negra', 'Del club'], TATUS: ['Sin tatuajes', 'Brazo derecho', 'Brazo izquierdo', 'Los dos brazos'],
  ALTO: [.945, 1, 1.050], ALTOS: ['Petiso', 'Normal', 'Alto'], PIERNAS: ['Derecho', 'Zurdo'], CUERPO: [[1, 0], [.945, 0], [1.065, 0], [1.055, .09]], ge: new Map(),
  s: (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, g: (x, m, s) => Math.exp(-(((x - m) / s) ** 2)),
  /* Copia una malla cambiando solo las posiciones: lo demás se comparte */
  copia(g, f) { const o = new T.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, k === 'position' ? g.attributes[k].clone() : g.attributes[k]); if (g.index) o.setIndex(g.index); const P = o.attributes.position, N = g.attributes.normal; for (let i = 0; i < P.count; i++) { const r = f(P.getX(i), P.getY(i), P.getZ(i), i, N); if (r) P.setXYZ(i, r[0], r[1], r[2]); } return o; },
  de(key, f) { let g = this.ge.get(key); if (!g) this.ge.set(key, g = f()); return g; },
  /* La misma deformación para la piel, los ojos, las cejas, el pelo y la barba, así todo sigue encajando */
  cabeza(n, ca) {
    const b = J3.malla[n], v = this.CARAS[ca]; if (!v || !b) return b; const { s, g } = this; return this.de(n + ca, () => this.copia(b, (x, y, z) => {
      if (y < 1.530) return null; const k = s(1.530, 1.585, y), fr = s(-.03, .05, z), sg = Math.sign(x), ax = Math.abs(x), baj = 1 - s(1.600, 1.665, y); let X = x * (1 + k * ((v.an || 0) + (v.ma || 0) * baj * lerp(.4, 1, fr))), Y = y, Z = z;
      Y -= k * fr * (v.la || 0) * (1 - s(1.580, 1.655, y)); Z += k * fr * (v.me || 0) * g(y, 1.580, .02) * g(x, 0, .034); Y += (v.al || 0) * s(1.725, 1.800, y); const na = g(x, 0, .019) * g(y, 1.660, .023) * s(.07, .098, z); Z += (v.na || 0) * na; Y -= (v.na || 0) * .35 * na; X += x * (v.nb || 0) * g(y, 1.654, .014) * s(.078, .098, z) * g(x, 0, .026);
      X += sg * (v.po || 0) * g(y, 1.668, .022) * fr * s(.03, .055, ax); X += sg * (v.oj || 0) * g(y, 1.700, .03) * s(.004, .02, ax) * s(.03, .06, z); X += sg * (v.or || 0) * s(.066, .078, ax) * g(y, 1.675, .035); if (n === 'cejas' && v.ce) Y = 1.710 + (Y - 1.710) * v.ce; return [X, Y, Z];
    }));
  },
  /* La panza empuja la camiseta hacia adelante y un poco a los costados */
  torso(n, pa) { const b = J3.malla[n]; if (!pa || !b) return b; const { s, g } = this; return this.de(n + 'p' + pa, () => this.copia(b, (x, y, z) => { if (y < .86 || y > 1.420) return null; const k = g(y, 1.090, .13) * s(-.06, .06, z) * (1 - s(.17, .24, Math.abs(x))); return [x * (1 + .9 * pa * g(y, 1.080, .14)), y, z + pa * k]; })); },
  /* Junta una base con piezas sueltas pegadas al hueso de la cabeza */
  pega(base, L, uv = [.3, .3]) {
    const A = { position: [], normal: [], uv: [], skinIndex: [], skinWeight: [] }, n = { position: 3, normal: 3, uv: 2, skinIndex: 4, skinWeight: 4 }, mete = (g, propio) => { const q = g.index ? g.toNonIndexed() : g, c = q.attributes.position.count; for (const k in n) { const a = q.attributes[k]; for (let i = 0; i < c; i++) for (let m = 0; m < n[k]; m++) A[k].push(propio || k === 'position' || k === 'normal' ? a.getComponent(i, m) : k === 'uv' ? uv[m] + (m ? (i % 7) * .02 : (i % 5) * .02) : k === 'skinIndex' ? (m ? 0 : 14) : m ? 0 : 1); } };
    if (base) mete(base, true); L.forEach(g => mete(g)); const o = new T.BufferGeometry(); for (const k in n) o.setAttribute(k, new T.BufferAttribute(k === 'skinIndex' ? new Uint16Array(A[k]) : new Float32Array(A[k]), n[k])); return o;
  },
  /* Mechones que salen del cuero cabelludo y caen: sirven para trenzas y para la cubana */
  mechones(c, R, cuantos, ok, largo, r) {
    const P = c.attributes.position, N = c.attributes.normal, L = [], ya = []; for (let v = 0; v < 9000 && L.length < cuantos; v++) {
      const i = Math.floor(R() * P.count), x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (!ok(x, y, z) || ya.some(q => (q[0] - x) ** 2 + (q[1] - y) ** 2 + (q[2] - z) ** 2 < r * r * 2.600)) continue; ya.push([x, y, z]); const l = largo(y, z) * (.85 + R() * .3), nx = N.getX(i), nz = N.getZ(i), ny = N.getY(i), pu = [new T.Vector3(x, y, z)]; let px = x, py = y, pz = z;
      for (let k = 1; k <= 4; k++) { const u = k / 4, sa = (1 - u) * .016 + .002; px += nx * sa; pz += nz * sa - (z < 0 ? .002 : 0); py += ny * .012 * (1 - u) - l / 4 * u * 1.500; const a = Math.hypot(px / .092, (pz + .012) / .112); if (a < 1 && py < 1.780) { px /= a; pz = (pz + .012) / a - .012; } pu.push(new T.Vector3(px, py, pz)); }
      const g = new T.TubeGeometry(new T.CatmullRomCurve3(pu), 5, r, 5); { const q = g.attributes.position; for (let s = 4; s <= 5; s++) for (let j = 0; j <= 5; j++) { const w = s * 6 + j, e = s === 5 ? .25 : .8, o = pu[4], m = new T.CatmullRomCurve3(pu).getPointAt(s / 5); q.setXYZ(w, m.x + (q.getX(w) - m.x) * e, m.y + (q.getY(w) - m.y) * e, m.z + (q.getZ(w) - m.z) * e); } } L.push(g);
    } return L;
  },
  /* Se corre una vez, cuando baja el modelo */
  arma() {
    this.blanco = T3.tex(4, 4, c => { c.fillStyle = '#fff'; c.fillRect(0, 0, 4, 4); });
    const M = J3.malla, c = M.pelo_corto, R = semilla(23), mv = (g, x, y, z, sx = 1, sy = sx, sz = sx) => g.scale(sx, sy, sz).translate(x, y, z), P = c.attributes.position, N = c.attributes.normal, infla = (g, f) => this.copia(g, (x, y, z, i, n) => { const [k, dy = 0] = f(x, y, z); return [x + n.getX(i) * k, y + n.getY(i) * k + dy, z + n.getZ(i) * k]; });
    M.pelo_rapado = infla(c, () => [-.0009]); M.pelo_rodete = this.pega(M.pelo_raya, [mv(new T.IcosahedronGeometry(1, 2), 0, 1.785, -.112, .036, .033, .034), mv(new T.TorusGeometry(.021, .006, 6, 14), 0, 1.772, -.088)]);
    { const L = [], ya = []; for (let v = 0; v < 9000 && L.length < 105; v++) { const i = Math.floor(R() * P.count), x = P.getX(i), y = P.getY(i), z = P.getZ(i), u = (y - 1.644) / .17; if (N.getY(i) < -.3 || z > .05 && u < .45 || ya.some(q => (q[0] - x) ** 2 + (q[1] - y) ** 2 + (q[2] - z) ** 2 < .00046)) continue; ya.push([x, y, z]); const h = .010 + .022 * Math.min(1, Math.max(0, u) * 1.500), r = .0235 + R() * .007; L.push(mv(new T.IcosahedronGeometry(1, 1), x + N.getX(i) * h, y + N.getY(i) * h + .004, z + N.getZ(i) * h, r)); } M.pelo_afro = this.pega(c, L); }
    M.pelo_trenzas = this.pega(M.pelo_corto, this.mechones(c, R, 64, (x, y, z) => z < .045, (y, z) => clamp((y - 1.600) * .75 + .05, .05, .16), .0068)); M.pelo_cubana = this.pega(c, this.mechones(c, R, 46, (x, y, z) => z < -.035 && y < 1.735, () => .075, .0092)); M.pelo_largo = this.pega(M.pelo_raya, this.mechones(c, R, 120, (x, y, z) => z < .004 && y < 1.770, (y, z) => clamp((y - 1.600) * .9 + .15, .13, .27), .0125));
    const b = M.pelo_barba, X = b.attributes.position, solo = f => { const I = [], ix = b.index; for (let t = 0; t < ix.count; t += 3) { const a = [0, 1, 2].map(k => ix.getX(t + k)), m = q => a.reduce((s, i) => s + X[q](i), 0) / 3; if (f(Math.abs(m('getX')), m('getY'), m('getZ'))) I.push(...a); } const o = this.copia(b, () => null); o.setIndex(I); return o; };
    M.barba_candado = solo((x, y, z) => x < .031 && z > .05); M.barba_bigote = solo((x, y, z) => x < .036 && y > 1.622 && y < 1.652 && z > .06); M.barba_corta = infla(b, () => [-.0012]); M.barba_larga = infla(b, (x, y, z) => { const k = 1 - this.s(1.560, 1.625, y); return [.002 + .007 * k, -.030 * k * this.s(.0, .06, z)]; });
    /* la vincha: una sobre el pelo y otra más ajustada para las cabezas rapadas */
    for (const [n, k] of [['vincha', 0], ['vincha_r', .0030]]) { const g = new T.TorusGeometry(1, .034, 6, 40); g.rotateX(Math.PI / 2); g.scale(.0830 - k, .290, .1040 - k); g.rotateX(-.16); g.translate(0, 1.750 - k * .5, -.012 + k * .3); M[n] = this.pega(null, [g]); }
  },
  /* Los tatuajes se dibujan sobre la zona de cada brazo en la piel. Una textura por combinación, compartida */
  tx: {},
  /* La misma piel con piernas y brazos de tela oscura: con la ropa del mismo color parece un buzo y un pantalón largo (el DT) */
  pantalon() {
    if (this.tx.pan) return this.tx.pan; const g = J3.malla.cuerpo, uv = g.attributes.uv, si = g.attributes.skinIndex, ix = g.index, N = 512, J = J3.m.J, H = J.skins[0].joints.map((j, i) => /^(thigh|calf|foot|ball|upperarm|lowerarm|clavicle)/.test(J.nodes[j].name || '') ? i : -1).filter(i => i >= 0), tx = T3.tex(N, N, c => { c.drawImage(J3.tx.piel.image, 0, 0, N, N); c.fillStyle = c.strokeStyle = '#151b27'; c.lineWidth = 3; for (let k = 0; k < ix.count; k += 3) { const a = [0, 1, 2].map(j => ix.getX(k + j)); if (!a.every(i => H.includes(si.getX(i)) || H.includes(si.getY(i)))) continue; c.beginPath(); a.forEach((i, j) => c[j ? 'lineTo' : 'moveTo'](uv.getX(i) * N, uv.getY(i) * N)); c.closePath(); c.fill(); c.stroke(); } }, { an: 4 }); tx.flipY = false; tx.needsUpdate = true; return this.tx.pan = tx;
  },
  piel(t) {
    if (!t) return J3.tx.piel; if (this.tx[t]) return this.tx[t]; const g = J3.malla.cuerpo, uv = g.attributes.uv, si = g.attributes.skinIndex, ix = g.index, N = 1024, R = semilla(40 + t), tx = T3.tex(N, N, c => {
      c.drawImage(J3.tx.piel.image, 0, 0, N, N); for (const [bit, H, z] of [[1, [10, 11], [.735, .350, .265, .275]], [2, [6, 7], [.735, .632, .265, .275]]]) {
        if (!(t & bit)) continue; c.save(); c.beginPath(); for (let k = 0; k < ix.count; k += 3) { const a = [0, 1, 2].map(j => ix.getX(k + j)); if (!a.every(i => H.includes(si.getX(i)) || H.includes(si.getY(i)))) continue; a.forEach((i, j) => c[j ? 'lineTo' : 'moveTo'](uv.getX(i) * N, uv.getY(i) * N)); c.closePath(); } c.clip(); const [x0, y0, w, h] = z.map(v => v * N); c.fillStyle = 'rgba(24,34,44,.20)'; c.fillRect(x0, y0, w, h); c.strokeStyle = c.fillStyle = 'rgba(18,27,36,.80)'; c.lineCap = 'round';
        for (const q of bit === 1 ? [.93, .87] : [.07, .13]) { c.lineWidth = 7; c.beginPath(); c.moveTo(x0, y0 + h * q); c.lineTo(x0 + w, y0 + h * q); c.stroke(); }
        for (let i = 0; i < 46; i++) { const x = x0 + ((i * .618) % 1) * w, y = y0 + (.08 + .84 * R()) * h, s = 9 + R() * 13, k = i % 5; c.save(); c.translate(x, y); c.rotate(R() * 6.300); c.lineWidth = 2.600; c.beginPath();
          if (k === 0) { for (let p = 0; p < 6; p++) { const a = p * 1.047; c.moveTo(0, 0); c.ellipse(Math.cos(a) * s * .55, Math.sin(a) * s * .55, s * .5, s * .24, a, 0, 6.300); } c.stroke(); c.beginPath(); c.arc(0, 0, s * .2, 0, 7); c.fill(); } else if (k === 1) { for (let p = 0; p < 10; p++) { const a = p * .628, r = p % 2 ? s * .4 : s; c[p ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); } else if (k === 2) { c.lineWidth = 4; for (let p = -1; p < 2; p++) { c.moveTo(-s, p * 7); c.bezierCurveTo(-s * .4, p * 7 - s, s * .4, p * 7 + s, s, p * 7); } c.stroke(); } else if (k === 3) { c.moveTo(0, -s); c.quadraticCurveTo(s, 0, 0, s); c.quadraticCurveTo(-s, 0, 0, -s); c.moveTo(0, -s); c.lineTo(0, s); c.stroke(); } else { c.font = `900 ${Math.round(s * 1.700)}px Georgia, serif`; c.textAlign = 'center'; c.fillText(['10', 'M', '♥', '✝', 'V'][i % 5 ? i % 4 : 4], 0, s * .5); }
          c.restore(); }
        c.restore(); }
    }, { an: 4 }); tx.flipY = false; tx.needsUpdate = true; return this.tx[t] = tx;
  },
  mezcla(a, b, k) { const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), f = s => Math.round(lerp(x >> s & 255, y >> s & 255, k)); return '#' + ((1 << 24) + (f(16) << 16) + (f(8) << 8) + f(0)).toString(16).slice(1); },
  /* Un aspecto por persona, siempre el mismo. No busca parecido con nadie */
  nuevo(i, n) {
    const az = k => Math.abs(Math.sin(i * 12.9898 + n * 78.233 + k * 37.719) * 43758.5453) % 1, el = (L, u) => { let t = u * L.reduce((a, b) => a + b, 0), k = 0; while (k < L.length - 1 && (t -= L[k]) > 0) k++; return k; }, p = Math.floor(az(0) * 6), osc = p === 3 || p === 4; let q = Math.floor(az(1) * 6); if (q > 3 && osc) q -= 4;
    /* corto, rulos, raya, cresta, pelado, rodete, rapado, afro, cubana, trenzas */ let pe = el(osc ? [14, 14, 3, 7, 11, 4, 22, 10, 2, 13] : [24, 12, 17, 8, 7, 6, 14, 1.500, 8, .7], az(2)); const vi = [1, 2, 5, 9].includes(pe) && az(3) < .28 ? 1 + Math.floor(az(4) * 3) : 0;
    return { piel: PIELES[p], pelo: PELOS[q], pe, barba: el([44, 16, 10, 4, 5, 21], az(5)), ca: Math.floor(az(6) * 8), vi, tat: el([58, 14, 13, 15], az(7)), al: +(.945 + (az(8) + az(9)) * .052).toFixed(3), cp: el([54, 26, 20, 0], az(10)), zur: az(11) < .24 ? 1 : 0 };
  },
  /* Lo que se elige para tu jugador. Las carreras viejas no tienen los campos nuevos y quedan como estaban */
  mio(m = S.me) { return { piel: m.piel, pelo: m.pelo, pe: m === S?.me ? peinado() : m.pe, barba: +m.barba || 0, ca: m.ca || 0, vi: m.vi || 0, tat: m.tat || 0, al: this.ALTO[m.alt ?? 1], cp: m.cp || 0, zur: m.zur ? 1 : 0 }; },
  clave: o => [o.ca || 0, o.vi || 0, o.tat || 0, +o.barba || 0, o.al || 1, o.cp || 0].join('.'),

  /* ---------- elegir el look ---------- */
  COLP: ['#1d1712', '#4b2f1c', '#a8743a', '#e5c46a', '#b9bcc2', '#c2482c', '#e9e4d8', '#3f6fd1'], COLS: ['#f1c9a8', '#e0a982', '#c98f68', '#9a6440', '#6b432a'],
  html(c, k) {
    const cara = (ex, op) => FOTO.cara({ k, n: 0, ...this.mio(c), ...ex }, 'pei', op), gr = (t, L, campo, ex) => `<section><h3>${t}</h3><div class="ags loo">${L.map(([v, n]) => `<button class="act ${(c[campo] || 0) === v ? 'sel' : ''}" data-l="${campo}" data-x="${v}" aria-pressed="${(c[campo] || 0) === v}" aria-label="${n}">${cara({ [campo]: v, ...ex }, { z: .86 })}</button>`).join('')}</div></section>`, seg = (t, campo, L, def = 0) => `<section><h3>${t}</h3><div class="seg">${L.map((n, v) => `<button data-l="${campo}" data-x="${v}" aria-pressed="${(c[campo] ?? def) === v}">${n}</button>`).join('')}</div></section>`, bol = (t, campo, L) => `<section><h3>${t}</h3><div class="bols">${L.map((x, i) => `<button data-l="${campo}" data-x="${x}" aria-label="${t} ${i + 1}" aria-pressed="${c[campo] === x}" style="background:${x}"></button>`).join('')}</div></section>`;
    return seg('Pierna hábil', 'zur', this.PIERNAS) + gr('Cara', this.CARAS.map((_, i) => [i, `Cara ${i + 1}`]), 'ca') + bol('Piel', 'piel', this.COLS) + gr('Peinado', PEINADOS.map((n, i) => [i, n]), 'pe') + bol('Color de pelo', 'pelo', this.COLP) + gr('Barba', this.BARBAS.map((n, i) => [i, n]), 'barba') + seg('Vincha', 'vi', this.VINCHAS) + seg('Tatuajes', 'tat', this.TATUS) + seg('Altura', 'alt', this.ALTOS, 1);
  },
  ata(r, c, f) { $$('[data-l]', r).forEach(b => b.onclick = () => { const x = b.dataset.x; c[b.dataset.l] = x[0] === '#' ? x : +x; f(); }); }
};
