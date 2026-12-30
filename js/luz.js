/* La luz de las canchas: ambiente frío y luces cálidas encima, con contraluz para despegar a los jugadores del fondo.
   Por hora (0 tarde, 1 atardecer, 2 noche): cielo arriba y abajo, color y fuerza del sol o los reflectores, ambiente de arriba y de abajo con su fuerza */
const LUZ = {
  fija: null, /* para probar: fuerza la hora */
  PAL: [['#3a8ad6', '#cfe8f4', 0xffe9c4, 3.150, 0x9cc2ff, 0x8f9a5c, .620], ['#4b4a9c', '#ff9d62', 0xffa860, 4.700, 0x8e80f4, 0x8a5c62, .720], ['#0a0c2a', '#38367a', 0xffe9c8, 2.750, 0x6470ff, 0x2c2674, .680]],
  DIR: [[-34, 46, 26], [-50, 25, 20], [-30, 46, 22]],
  /* contraluz: color, fuerza y de dónde viene */
  CON: [[0xbfe0ff, .900, [26, 7, -40]], [0xb49cff, 2.200, [34, 6, -40]], [0x86a2ff, 2.900, [28, 6, -42]]],
  GENTE: [0xe6e2da, 0xc79aa2, 0x7476bc],
  BEN: [[-15, 3.400, -9.500], [13.500, 4, -10], [-43, 4, 12], [43, 4, 20]],
  redondo: (N, L) => T3.tex(N, N, c => { const g = c.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2); for (const [p, q] of L) g.addColorStop(p, q); c.fillStyle = g; c.fillRect(0, 0, N, N); }),
  /* un club de colores apagados usa bengalas rojas */
  tono(k) { const c = new T.Color('#' + k[1]), h = {}; c.getHSL(h); const d = new T.Color('#' + k[2]), g = {}; d.getHSL(g); const q = h.s > .45 && h.l > .12 && h.l < .8 ? h : g.s > .45 && g.l > .12 && g.l < .8 ? g : { h: .99, s: .9 }; return new T.Color().setHSL(q.h, Math.max(.8, q.s), .56); },
  arma(E) {
    const e = E.escena, h = E.hora, n = E.o.niv, alta = T3.nivel > 2, [cc, cf, cd] = this.CON[h], gris = E.clima !== 'sol', l = new T.DirectionalLight(cc, cf * (gris ? .7 : 1)); l.position.set(cd[0], cd[1], 20 + cd[2]); l.target.position.set(0, 0, 30); e.add(l, l.target); l.target.updateMatrixWorld();
    /* el piso se apaga hacia los bordes, así la mirada va a la jugada */
    const oc = ['rgba(18,34,58,', 'rgba(46,20,72,', 'rgba(14,10,58,'][h], fu = [.34, .40, .60][h], pl = (w, d, x, z, m, y) => { const g = new T.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); const o = new T.Mesh(g, m); o.position.set(x, y, z); o.renderOrder = 1; o.userData.vivo = 1; e.add(o); return o; }, base = { transparent: true, depthWrite: false, fog: false };
    const bor = new T.MeshBasicMaterial({ ...base, map: this.redondo(256, [[0, oc + '0)'], [.22, oc + '0)'], [.62, oc + fu * .66 + ')'], [1, oc + fu + ')']]) }); for (const z of [16, 89]) pl(118, 61, 0, z, bor, .012);
    if (h) { /* manchones de luz cálida sobre el césped */ const c = h === 2 ? '255,226,170' : '255,150,70', m = new T.MeshBasicMaterial({ ...base, blending: T.AdditiveBlending, map: this.redondo(128, [[0, `rgba(${c},${h === 2 ? .055 : .12})`], [.5, `rgba(${c},${h === 2 ? .025 : .05})`], [1, `rgba(${c},0)`]]) }); for (const [x, z, w, d] of [[-9, 13, 40, 32], [11, 20, 38, 34], [0, 52, 46, 40], [0, 92, 44, 34]]) pl(w, d, x, z, m, .014); }
    /* bengalas en la tribuna: pintan el pasto, los carteles y la gente */
    E.ben = []; if (h && n <= 3 && !E.o.solo && T3.nivel > 1) {
      const co = this.tono(E.o.k), ha = this.redondo(128, [[0, 'rgba(255,255,255,1)'], [.10, 'rgba(255,255,255,.75)'], [.3, 'rgba(255,255,255,.20)'], [1, 'rgba(255,255,255,0)']]), pi = new T.MeshBasicMaterial({ ...base, map: ha, color: co, blending: T.AdditiveBlending, opacity: h === 2 ? .5 : .32 }), hu = this.redondo(64, [[0, 'rgba(255,255,255,.5)'], [.5, 'rgba(255,255,255,.2)'], [1, 'rgba(255,255,255,0)']]);
      E.un.bc.value.copy(co); for (const [i, [x, y, z]] of this.BEN.entries()) {
        const s = new T.Sprite(new T.SpriteMaterial({ map: ha, color: co, blending: T.AdditiveBlending, depthWrite: false, fog: false })), nu = new T.Sprite(new T.SpriteMaterial({ map: ha, color: 0xffffff, blending: T.AdditiveBlending, depthWrite: false, fog: false })); s.position.set(x, y, z); nu.position.set(x, y, z); s.scale.setScalar(11); nu.scale.setScalar(1.500); e.add(s, nu); const b = { s, nu, f: i * 1.700, hu: [] };
        if (i < 2) { pl(26, 15, x * .9, 1.500, pi, .016); if (alta) { b.l = new T.PointLight(co, 0, 26, 1.400); b.l.position.set(x, 3.200, -4.500); e.add(b.l); } }
        const nh = alta ? 6 : 3; for (let k = 0; k < nh; k++) { const q = new T.Sprite(new T.SpriteMaterial({ map: hu, color: co.clone().lerp(new T.Color(0xffffff), .25), transparent: true, depthWrite: false, opacity: 0 })); q.position.set(x, y, z); e.add(q); b.hu.push({ q, u: k / nh }); } E.ben.push(b);
      }
    }
  },
  /* La gente que está cerca de una bengala se tiñe con su color */
  tribuna(E, s) {
    s.uniforms.bc = E.un.bc; s.uniforms.bi = E.un.bi; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vG;').replace('#include <project_vertex>', '#include <project_vertex>\nvG=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vG;uniform vec3 bc;uniform float bi;').replace('#include <color_fragment>', `#include <color_fragment>\nfloat gz=0.;vec3 gd;${this.BEN.map(p => `gd=vG-vec3(${p.map(v => v.toFixed(1)).join()});gz+=exp(-dot(gd,gd)/70.);`).join('')}diffuseColor.rgb=mix(diffuseColor.rgb,(diffuseColor.rgb*.9+.16)*bc*2.4,min(1.,gz*bi));`);
  },
  vive(E, dt) {
    if (!E.ben?.length) return; const t = E.t, f0 = E.hora === 2 ? 1 : .65; E.un.bi.value = f0 * (.62 + .08 * Math.sin(t * 11) + .06 * Math.sin(t * 27)); for (const b of E.ben) { const f = f0 * (.82 + .12 * Math.sin(t * 13 + b.f) + .1 * Math.sin(t * 31 + b.f * 2)); b.s.material.opacity = .62 * f; b.nu.material.opacity = f; b.nu.scale.setScalar(1.300 + f * .5); if (b.l) b.l.intensity = 46 * f; for (const h of b.hu) { h.u = (h.u + dt / 5.500) % 1; const u = h.u; h.q.position.set(b.s.position.x + Math.sin(u * 5 + b.f) * 1.200 + u * 2.500, b.s.position.y + u * 8, b.s.position.z); h.q.scale.setScalar(2 + u * 8); h.q.material.opacity = .34 * f0 * Math.min(1, u * 6) * (1 - u); } }
  },
  /* sombra de contacto suave, además de la sombra de verdad: asienta a los jugadores en el piso */
  apoya(p3) { if (p3.bs) return; p3.sombras(); p3.bs.material.opacity = lerp(.62, .85, HONDO.k); }
};
