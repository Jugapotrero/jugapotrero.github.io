/* Cómo se ve la patada: pasto alrededor de la pelota, carrera, pie que llega a la pelota, tierra que salta y estela.
   No cambia ni el control ni la física: eso sigue en js/jugada.js */
const GOLPE = {
  RB: .13,
  /* ¿Hay una línea pintada en este punto? Así el pasto de encima sale blanco y la línea no se tapa */
  linea(x, y) { const a = Math.abs(x), g = .085, c = (v, u) => Math.abs(v - u) < g; return c(a, 20.150) && y < 16.500 || c(y, 16.500) && a < 20.150 || c(a, 9.160) && y < 5.500 || c(y, 5.500) && a < 9.160 || c(y, 0) || c(a, 34) || c(y, 52.500) || y > 16.500 && c(Math.hypot(x, y - 11), 9.150) || Math.hypot(x, y - 11) < .17; },
  /* Un manchón de pasto de verdad que viaja con la cámara cercana. Solo se ve de cerca */
  pasto(p3) {
    if (p3.pas !== undefined) return p3.pas; const n = [0, 0, 8000, 16000][T3.nivel], est = p3.est, cl = est.clima; if (!n || cl === 'nieve') return p3.pas = null; const seca = est.o.niv >= 4 && !est.o.verde;
    /* cada mata son tres hojitas; el color sube de oscuro a claro */
    const P = [], K = [], R = semilla(77); for (let h = 0; h < 3; h++) { const a = h * 2.100 + R(), w = .0038 + R() * .002, c = Math.cos(a), s = Math.sin(a), ox = (R() - .5) * .022, oz = (R() - .5) * .022, ix = (R() - .5) * .026, iz = (R() - .5) * .026, al = .75 + R() * .5; P.push(ox - c * w, 0, oz - s * w, ox + c * w, 0, oz + s * w, ox + ix, al, oz + iz); K.push(.8, .8, .8, .8, .8, .8, 1.220, 1.220, 1.220); }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('color', new T.Float32BufferAttribute(K, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(Array.from({ length: 27 }, (_, i) => i % 3 === 1 ? 1 : 0), 3)); const m = new T.MeshLambertMaterial({ vertexColors: true, side: 2 }); m.onBeforeCompile = s => { s.uniforms.t = est.un.t; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float t;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat fz=instanceMatrix[3][0]*9.+instanceMatrix[3][2]*7.;transformed.x+=sin(t*1.700+fz)*.007*position.y;'); /* las hojas se iluminan igual de los dos lados: si no, la mitad sale negra */ s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); };
    const M = new T.InstancedMesh(G, m, n); M.frustumCulled = false; M.receiveShadow = true; M.visible = false; M.setColorAt(0, new T.Color(1, 1, 1)); p3.escena.add(M); return p3.pas = { M, n, seca, cl, x: 999, y: 999 };
  },
  /* Deja todo creado y compilado mientras carga el partido: así la primera patada no se traba */
  prepara(p3) { this.pasto(p3); this.efectos(p3); const A = p3.pas ? [p3.pas.M] : []; A.push(p3.chis.M, p3.ani, p3.cin, p3.raf); for (const o of A) o.visible = true; try { T3.r.compile(p3.escena, p3.cam); } catch { } for (const o of A) o.visible = false; },
  efectos(p3) {
    if (!p3.chis) { const mc = new T.MeshLambertMaterial({ side: 2 }); mc.onBeforeCompile = q => { q.vertexShader = q.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal=vec3(0.,1.,0.);').replace('#include <defaultnormal_vertex>', 'vec3 transformedNormal=normalMatrix*objectNormal;'); q.fragmentShader = q.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); }; const M = new T.InstancedMesh(new T.CircleGeometry(.013, 3).scale(.6, 2, 1), mc, 70); M.frustumCulled = false; M.setColorAt(0, new T.Color(1, 1, 1)); p3.escena.add(M); M.visible = false; M.setMatrixAt(0, new T.Matrix4()); p3.chis = { M, L: [], d: new T.Object3D() }; }
    if (!p3.ani) { const tx = T3.tex(128, 128, q => { const g = q.createRadialGradient(64, 64, 20, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.72, 'rgba(255,255,255,.1)'); g.addColorStop(.88, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, 128, 128); }); p3.ani = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, opacity: 0 })); p3.ani.visible = false; p3.anT = 9; p3.escena.add(p3.ani); }
    if (!p3.cin) { const N = 16, G = new T.BufferGeometry(), I = [], A = new Float32Array(N * 2 * 4); G.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 6), 3)); for (let i = 0; i < N; i++) for (const k of [0, 1]) { const q = (i * 2 + k) * 4; A[q] = A[q + 1] = A[q + 2] = 1; A[q + 3] = Math.pow(1 - i / (N - 1), 1.600); } G.setAttribute('color', new T.BufferAttribute(A, 4)); for (let i = 0; i < N - 1; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } G.setIndex(I); const m = p3.cin = new T.Mesh(G, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: 2, opacity: .5 })); m.frustumCulled = false; m.visible = false; p3.escena.add(m); }
  },
  siembra(p3, x, y) {
    const g = this.pasto(p3); if (!g || Math.hypot(g.x - x, g.y - y) < .05) return; g.x = x; g.y = y; const D = this._d ||= new T.Object3D(), c = this._c ||= new T.Color(), R = semilla(Math.round((x + 40) * 13 + y * 31)), A = (g.seca ? ['#557f3c', '#4a7536'] : ['#3f8537', '#33752f']).map(v => new T.Color(v)), bl = new T.Color(g.cl === 'lluvia' ? '#dfe4e0' : '#f4f6f1'), ti = new T.Color('#8a6a45');
    for (let i = 0; i < g.n; i++) { const r = 3 * Math.pow(R(), .8), a = R() * 6.28318, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r, li = this.linea(px, py); D.position.set(px, 0, py); D.rotation.set(0, R() * 6.280, 0); const al = (.020 + R() * .017) * (r > 1.800 ? 1 - (r - 1.800) * .75 : 1) * (li ? .62 : 1) * (g.seca ? .8 + R() * .5 : 1), an = 1 + R() * .7; D.scale.set(an, al, an); D.updateMatrix(); g.M.setMatrixAt(i, D.matrix); if (li) c.copy(bl).multiplyScalar(.82 + R() * .2); else { c.copy(A[Math.floor(py / 5.250) & 1]).multiplyScalar(.84 + R() * .42); if (g.seca && R() < .22) c.lerp(ti, .55); } g.M.setColorAt(i, c); }
    g.M.instanceMatrix.needsUpdate = true; if (g.M.instanceColor) g.M.instanceColor.needsUpdate = true;
  },
  /* Lo que salta del piso cuando le pegás: pasto, tierra, agua o nieve */
  salta(J, x, y, z, ux, uy, f) {
    const p3 = J.p3, est = p3.est, cl = est.clima; this.efectos(p3); const s = p3.chis;  const C = cl === 'nieve' ? ['#ffffff', '#e8f1f6'] : cl === 'lluvia' ? ['#cfe3ee', '#dfeef6', '#4b6b38'] : est.o.niv >= 4 && !est.o.verde ? ['#7a5c3a', '#8a6a45', '#5d7f3c'] : ['#3f8537', '#5aa24a', '#2f6a2c', '#6b5436'], n = Math.round(lerp(20, 70, f) * (T3.nivel > 1 ? 1 : .5) * (z > .4 ? 0 : 1)), c = new T.Color();
    s.L = Array.from({ length: 70 }, (_, i) => { if (i < n) { c.set(C[Math.floor(Math.random() * C.length)]); s.M.setColorAt(i, c); } const a = Math.random() * 6.280, v = Math.random(), ab = rndv(.35, 1.150); return i < n ? { x: x + Math.cos(a) * .07, y: .02, z: y + Math.sin(a) * .07, vx: ux * rndv(.6, 3.200) * (.5 + f) * ab + Math.cos(a) * .7 * v, vy: rndv(.7, 2.700) * (.55 + f * .7), vz: uy * rndv(.6, 3.200) * (.5 + f) * ab + Math.sin(a) * .7 * v, r: rndv(0, 6), w: rndv(-14, 14), e: rndv(.6, 1.500), v: rndv(.45, .95) } : null; }); s.t = 0; if (s.M.instanceColor) s.M.instanceColor.needsUpdate = true;
    /* anillo de aire del impacto */  p3.ani.position.set(x, Math.max(.13, z), y); p3.anT = 0; p3.anF = f;
  },
  vive(p3, d) {
    const s = p3.chis; if (s && s.L.length) { s.t += d; let viv = 0; s.M.visible = true; for (let i = 0; i < 70; i++) { const q = s.L[i], D = s.d; if (q && s.t < q.v) { viv = 1; q.vy -= 9.800 * d; q.x += q.vx * d; q.y += q.vy * d; q.z += q.vz * d; if (q.y < .01) { q.y = .01; q.vx *= .5; q.vz *= .5; q.vy = 0; } else q.r += q.w * d; D.position.set(q.x, q.y, q.z); D.rotation.set(q.r, q.r * .7, q.r * .4); D.scale.setScalar(q.e * Math.min(1, (q.v - s.t) * 6)); } else D.scale.setScalar(0); D.updateMatrix(); s.M.setMatrixAt(i, D.matrix); } s.M.instanceMatrix.needsUpdate = true; if (!viv) { s.L = []; s.M.visible = false; } }
    if (p3.ani) { p3.anT += d; const u = p3.anT / .17; p3.ani.visible = u < 1; if (u < 1) { p3.ani.scale.setScalar(lerp(.28, .75 + p3.anF * .7, 1 - (1 - u) ** 2)); p3.ani.material.opacity = (1 - u) * .8 * p3.anF; } }
  },
  /* Estela de los remates fuertes: una cinta fina que se afina hacia atrás */
  cinta(J, cam) {
    const N = 16, p3 = J.p3, on = J.fase === 'vuela' && J.P && J.res && (J.fuerza || 0) > .5 && !J.desde; let m = p3.cin; if (!on) { if (m) m.visible = false; return; } if (!m) { this.efectos(p3); m = p3.cin; } 
    const u = Math.min(J.t - J.t0, J.res.t), P = m.geometry.attributes.position, v = this._v ||= [0, 1, 2, 3].map(() => new T.Vector3()), [a, b, dir, lat] = v; m.visible = u > .03 && J.t - J.t0 < J.res.t + .12; if (!m.visible) return; m.material.opacity = lerp(.2, .55, clamp((J.fuerza - .5) * 2, 0, 1)) * (J.t - J.t0 > J.res.t ? .4 : 1);
    for (let i = 0; i < N; i++) { const t = Math.max(0, u - i * .013), q = FIS.en(J.P, t), r = FIS.en(J.P, Math.max(0, t - .013)); a.set(q[1], Math.max(.13, q[3]), q[2]); b.set(r[1], Math.max(.13, r[3]), r[2]); dir.copy(a).sub(b); if (dir.lengthSq() < 1e-7) dir.set(0, 0, 1); lat.copy(cam.position).sub(a).cross(dir).normalize().multiplyScalar(.105 * (1 - i / (N - 1) * .85)); P.setXYZ(i * 2, a.x + lat.x, a.y + lat.y, a.z + lat.z); P.setXYZ(i * 2 + 1, a.x - lat.x, a.y - lat.y, a.z - lat.z); } P.needsUpdate = true;
  },
  apaga(p3) { if (p3.pas) p3.pas.M.visible = false; if (p3.chis) { p3.chis.L = []; p3.chis.M.visible = false; } if (p3.ani) p3.ani.visible = false; if (p3.cin) p3.cin.visible = false; },
  /* De cuánto antes sale, a cuánto de la pelota y cuánto tarda. La carrera va en diagonal, como un derecho */
  CARR: { libre: [3.100, 1.700, 1.050], penal: [3.400, 1.500, 1.150], tiro: [1.700, 1, .62], mano: [1.500, .8, .58] },
  /* Dónde está el que patea. S es la posición de golpe: pie de apoyo al lado de la pelota */
  lugar(J, d) {
    const k = J.sp.k, zu = this.zu(J), C = this.CARR[k] || this.CARR.tiro, vu = J.fase === 'vuela', o = J.pel0 && vu ? J.pel0 : J.pel, t = J.tiro, d0 = J.dir0, ux = t ? t.ux : d0[0], uy = t ? t.uy : d0[1], en = (px, py, vx, vy, at, la) => [px - vx * at + vy * la, py - vy * at - vx * la], S = en(o.x, o.y, ux, uy, .39, .27 * zu), I = en(J.pun.x, J.pun.y, d0[0], d0[1], C[0], C[1] * zu); let q = J.yoP; if (!q || J.fase === 'apunta') q = J.yoP = [...I];
    if (J.fase === 'toque') { const f = J.falta(), u = clamp(1 - (f - .19) / (J.gest ? Math.min(C[2], GESTO.dur(J) - .19) : C[2]), 0, 1), e = u * u * (2.100 - 1.100 * u); q[0] = lerp(I[0], S[0], e); q[1] = lerp(I[1], S[1], e); } else if (vu) { const u = clamp((J.t - J.t0) / .55, 0, 1), a = .62 * u * (2 - u), z = 1 - Math.exp(-d * 26); q[0] += (S[0] + ux * a - q[0]) * z; q[1] += (S[1] + uy * a - q[1]) * z; } return [q[0], q[1], ux, uy, o];
  },
  D: .86, C: .45,
  /* 1 si le pega de derecha, -1 si es zurdo: todo el golpe se arma en espejo */
  zu: J => J.sp.zur ? -1 : 1,
  /* Con qué parte del pie: 0 empeine, 1 cara interna, 2 por abajo, 3 tres dedos. Sale de dónde tocaste la pelota y de la pierna:
     del lado de afuera del pie hábil la agarra de adentro, del otro lado sale de tres dedos */
  tipo(J) { const p = J.punto, l = p ? p.x * this.zu(J) : 0; if (l < -.26) return 3; if (l > .26) return 1; if (p && p.y > .5) return 2; return (J.fase === 'vuela' ? (J.fuerza || .5) < .6 : J.tiro && J.tiro.p < .45) ? 1 : 0; },
  NOM: ['de empeine', 'de cara interna', 'por abajo', 'de tres dedos'],
  /* Cómo llega el pie, en ejes del remate [adelante, hacia afuera del pie, arriba]: d hacia dónde apunta la punta, u hacia dónde mira
     el empeine, s a cuántos metros del tobillo está la parte que toca la pelota, at y al corrimiento del tobillo */
  APOYO: [{ d: [.52, .55, -.66], u: [.75, -.15, .6], s: .115, at: .165, al: 0 }, { d: [.20, .97, .06], u: [0, 0, 1], s: .085, at: .175, al: -.02 }, { d: [.90, .34, -.16], u: [.2, 0, 1], s: .16, at: .12, al: -.055 }, { d: [.60, -.60, -.48], u: [.5, .4, .7], s: .125, at: .165, al: 0 }],
  /* Lleva el pie hábil a la pelota: q es cuánto manda la posición, qr cuánto manda el giro del pie y av cuánto le falta (o ya pasó) en metros */
  apoya(m, o, vx, vy, g, q, qr, zu, av = 0) {
    const A = this.APOYO[g], [f, r, u, D, U, X, P] = this._a ||= Array.from({ length: 7 }, () => new T.Vector3()), M = this._m ||= new T.Matrix4(), Q = this._q ||= new T.Quaternion(), mez = (v, k) => v.copy(f).multiplyScalar(k[0]).addScaledVector(r, k[1]).addScaledVector(u, k[2]);
    f.set(vx, 0, vy).normalize(); r.set(-vy * zu, 0, vx * zu).normalize(); u.set(0, 1, 0); mez(D, A.d).normalize(); mez(U, A.u); U.addScaledVector(D, -U.dot(D)).normalize(); X.crossVectors(U, D); Q.setFromRotationMatrix(M.makeBasis(X, U, D));
    P.set(o.x, Math.max(GOLPE.RB, o.z || 0) + A.al, o.y).addScaledVector(f, av - A.at).addScaledVector(D, -A.s); P.y = Math.max(.085, P.y); m.pie(P, q, Q, qr);
  }
};
/* Lleva el pie hábil hasta la pelota en el momento del golpe (cadena muslo, pierna, tobillo) y lo gira para que pegue con la parte que va */
Muneco.prototype.huesoP = function () { const L = this.o.zur ? 'I' : 'D'; return [this.b[hi['mu' + L]], this.b[hi['ro' + L]], this.b[hi['pi' + L]]]; };
Figura.prototype.huesoP = function () { this.huesoB('r'); const N = this.nh, L = this.o.zur ? '_l' : '_r'; return [N['thigh' + L], N['calf' + L], N['foot' + L]]; };
Muneco.prototype.pie = function (P, q, R, qr = q) {
  this.raiz.updateMatrixWorld(true); const H = this.huesoP(), b = H[2]; if (q > 0) this.brazo(...H, P, q); if (!R || qr <= 0) return;
  const [w, p] = this._qp ||= [new T.Quaternion(), new T.Quaternion()], r = this.sk && J3.rep[b.name]; w.copy(R); if (r) w.multiply(r.q); b.parent.getWorldQuaternion(p); b.quaternion.slerp(w.premultiply(p.invert()), qr); b.updateMatrixWorld(true);
};
/* Los golpes están escritos para la derecha: el zurdo hace lo mismo en espejo */
const ZURDA = new Set(['patear', 'volea', 'taco', 'chilena']), PARES = ['mu', 'ro', 'pi', 'ho', 'co', 'ma'].map(h => [hi[h + 'I'] * 3, hi[h + 'D'] * 3]), EJES = ['cad', 'esp', 'pec', 'cue', 'cab'].map(h => hi[h] * 3);
const espeja = g => { for (const [a, b] of PARES) for (let i = 0; i < 3; i++) { const v = g[a + i], s = i ? -1 : 1; g[a + i] = g[b + i] * s; g[b + i] = v * s; } for (const a of EJES) { g[a + 1] *= -1; g[a + 2] *= -1; } g[54] *= -1; };
