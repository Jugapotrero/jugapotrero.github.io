/* Luz horneada: las sombras suaves que no cambian se calculan una vez y quedan pintadas, así no le cuestan nada a la placa.
   Vestuario: imágenes de data/luz.js, hechas con tools/hornea.js (una tanda por cada uno de los tres vestuarios). Si se cambia la forma del
   vestuario hay que volver a hornear. Tribunas: cada estadio es distinto, así que se calcula al armarlo, sobre el perfil de la tribuna. */
const HORNO = {
  no: 0, tx: {},
  /* Superficies del vestuario: esquina, ancho, alto, hacia dónde mira y tamaño de la imagen. Z es la pared del fondo */
  sup(tipo) {
    const W = 6.800, Z = -2.450, H = 3.300, S = {
      piso: [[-W, 0, 4.300], [W * 2, 0, 0], [0, 0, -6.800], [0, 1, 0], 272, 136, .014], fondo: [[-W, 0, Z], [W * 2, 0, 0], [0, H, 0], [0, 0, 1], 272, 66, .006],
      izq: [[-W, 0, 4.500], [0, 0, -7], [0, H, 0], [1, 0, 0], 112, 54, .006], der: [[W, 0, -2.500], [0, 0, 7], [0, H, 0], [-1, 0, 0], 112, 54, .006], techo: [[-W, H, -2.500], [W * 2, 0, 0], [0, 0, 6.800], [0, -1, 0], 136, 68, .006], banco: [[-3.450, .535, Z + .670], [6.900, 0, 0], [0, 0, -.500], [0, 1, 0], 276, 20, .003]
    }; if (tipo < 2) { const z = Z + .020; Object.assign(S, { lock: [[-.450, .190, z + .035], [.900, 0, 0], [0, 2.100, 0], [0, 0, 1], 36, 84, .003], ladI: [[-.445, .140, z + .560], [0, 0, -.560], [0, 2.200, 0], [1, 0, 0], 22, 84, .003], ladD: [[.445, .140, z], [0, 0, .560], [0, 2.200, 0], [-1, 0, 0], 22, 84, .003] }); } return S;
  },
  /* Los lockers son siete iguales: comparten imagen */
  VECES: { lock: 1, ladI: 1, ladD: 1 },
  imagen(k) { if (this.tx[k]) return this.tx[k]; const t = this.tx[k] = new T.Texture(), im = new Image(); t.colorSpace = T.NoColorSpace; t.pide = im.decode ? (im.src = window.HORNEADO[k], im.decode().then(() => { t.image = im; t.needsUpdate = true; t.ok = 1; })) : Promise.reject(); t.pide.catch(() => { }); return t; },
  malla([o, u, v, n, , , d], xs) { const P = [], U = [], c = (a, b, x) => { P.push(o[0] + u[0] * a + v[0] * b + n[0] * d + x, o[1] + u[1] * a + v[1] * b + n[1] * d, o[2] + u[2] * a + v[2] * b + n[2] * d); U.push(a, b); }; for (const x of xs) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 0], [1, 1], [0, 1]]) c(a, b, x); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); return g; },
  /* tipo: 0 de primera, 1 del medio, 2 de barrio. vivo es el color de las tiras de luz */
  vestuario(e, tipo, vivo) {
    if (this.no || !window.HORNEADO) return; const S = this.sup(tipo), pon = (k, m, xs, ord) => { const o = new T.Mesh(this.malla(S[k.split('_')[0]], xs), m); o.renderOrder = ord; o.castShadow = o.receiveShadow = false; o.visible = false; m[m.alphaMap ? 'alphaMap' : 'map'].pide.then(() => o.visible = true).catch(() => { }); e.add(o); return o; }, X = [0, 1, 2, 3, 4, 5, 6].map(i => (i - 3) * .960);
    for (const k in S) { const id = tipo + k; if (window.HORNEADO[id]) pon(k, new T.MeshBasicMaterial({ color: tipo === 2 ? 0x160c06 : 0x05070c, alphaMap: this.imagen(id), transparent: true, depthWrite: false, opacity: [.900, .680, .780][tipo] }), this.VECES[k] ? X : [0], 1);
      const lu = id + '_luz'; if (window.HORNEADO[lu]) { const mat = c => new T.MeshBasicMaterial({ color: c, map: this.imagen(lu), transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: ({ piso: .130, banco: .300 }[k] ?? .420) * (tipo ? .600 : 1) }); if (this.VECES[k]) { pon(k, mat(vivo), X.filter((_, i) => i !== 4), 2); pon(k, mat(0xffffff), [X[4]], 2); } else pon(k, mat(vivo), [0], 2); } }
  },
  /* ---------- tribunas ---------- */
  /* Cuánto cielo se ve desde un punto del perfil (d hacia afuera de la cancha, y altura), con los techos y bandejas que lo tapan: [d0, y0, d1, y1] */
  cielo(d, y, L) { if (!L.length) return 1; let s = 0, t = 0; for (let i = 0; i < 18; i++) { const a = (i + .5) / 18 * Math.PI, x = -Math.cos(a), z = Math.sin(a), w = z; t += w; let tapa = 0; for (const [a0, b0, a1, b1] of L) { const ex = a1 - a0, ey = b1 - b0, q = x * ey - z * ex; if (Math.abs(q) < 1e-6) continue; const u = ((a0 - d) * ey - (b0 - y) * ex) / q, v = ((a0 - d) * z - (b0 - y) * x) / q; if (u > .150 && v >= 0 && v <= 1) { tapa = 1; break; } } if (!tapa) s += w; } return s / t; },
  /* De cuánto cielo ve a cuánta luz le queda. De noche los reflectores entran de costado y abajo del techo queda más oscuro */
  luz(c, hora) { return lerp([.340, .340, .400][hora], 1.060, Math.pow(c, 1.150)); }
};
