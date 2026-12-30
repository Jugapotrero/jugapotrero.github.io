/* Lo que se refleja: un cielo con su tribuna y sus reflectores, o el vestuario, armado por código y desenfocado según la rugosidad (PMREM).
   Solo suma brillo: la luz pareja del entorno se deja afuera, así no cambia la iluminación que ya estaba ajustada.
   Cada material que refleja lo dice en userData.re (cuánto) o por ser metálico. En gráficos livianos no se usa, y en el celular solo lo llevan tu jugador, la pelota y las copas. */
const REFLE = {
  va: () => T3.nivel > 1 && T3.listo, C: new Map(), n: 0,
  /* k: tipo|hora|clima|color → textura lista para usar */
  de(k) { let t = this.C.get(k); if (t) return t.texture; const [tipo, h, cl, col] = k.split('|'), g = new T.PMREMGenerator(T3.r), e = tipo === 'est' ? this.estadio(+h, cl, col) : this.interior(col), tm = T3.r.toneMapping; T3.r.toneMapping = T.NoToneMapping; t = g.fromScene(e, .03, .1, 200, { size: T3.nivel > 2 ? 256 : 128 }); T3.r.toneMapping = tm; g.dispose(); T3.libera(e); T3.W = 0; T3.size(); this.C.set(k, t); while (this.C.size > 4) { const [q, x] = this.C.entries().next().value; x.dispose(); this.C.delete(q); } return t.texture; },
  B(e, w, H, d, c, f, x, y, z) { const m = new T.Mesh(new T.BoxGeometry(w, H, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(f), side: 2 })); m.position.set(x, y, z); e.add(m); return m; },
  estadio(h, cl, col) {
    const e = new T.Scene(), A = LUZ.PAL[h], gris = cl !== 'sol', c0 = new T.Color(gris ? ['#7f8d98', '#5d6675', '#141b29'][h] : A[0]), c1 = new T.Color(gris ? ['#c3cbd0', '#b09c92', '#2a3446'][h] : A[1]), s = new T.SphereGeometry(100, 40, 24), P = s.attributes.position, K = [], pi = new T.Color(h === 2 ? '#10240f' : '#2c5524'), q = new T.Color(); const fu = h === 2 ? .8 : 1.150;
    for (let i = 0; i < P.count; i++) { const y = P.getY(i) / 100; if (y < 0) q.copy(pi).multiplyScalar(lerp(1, .5, -y)); else q.copy(c1).lerp(c0, Math.min(1, y * 1.700)).multiplyScalar(fu); K.push(q.r, q.g, q.b); } s.setAttribute('color', new T.Float32BufferAttribute(K, 3)); e.add(new T.Mesh(s, new T.MeshBasicMaterial({ vertexColors: true, side: 1 })));
    /* la tribuna, una franja del color del club con la gente moteada */ const tx = T3.tex(256, 32, (c, W, H) => { c.fillStyle = '#' + col; c.fillRect(0, 0, W, H); const R = semilla(9); for (let i = 0; i < 1500; i++) { c.fillStyle = ['#e8d5c0', '#20242c', '#ffffff', '#' + col][Math.floor(R() * 4)]; c.fillRect(R() * W, R() * H, 2, 2); } }), a = new T.Mesh(new T.CylinderGeometry(80, 66, 26, 40, 1, true), new T.MeshBasicMaterial({ map: tx, side: 1, color: new T.Color(h === 2 ? .3 : .55, h === 2 ? .3 : .55, h === 2 ? .34 : .55) })); a.position.y = 13; e.add(a);
    /* sol o reflectores */ const [x, y, z] = LUZ.DIR[h], l = Math.hypot(x, y, z); if (h === 2) for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) for (let i = 0; i < 6; i++) this.B(e, 2.200, 1.500, .5, 0xfff4dc, 90, u * 54 + (i % 3 - 1) * 4 * -u * v, 44 + (i > 2 ? 3 : 0), v * 60 + (i % 3 - 1) * 4).lookAt(0, 0, 0); else if (!gris) { const m = this.B(e, 13, 13, 1, h ? 0xffb066 : 0xfff2d8, h ? 48 : 60, x / l * 90, y / l * 90, z / l * 90); m.lookAt(0, 0, 0); } else this.B(e, 60, 60, 1, 0xdfe8ee, 1.500, 0, 88, 0).lookAt(0, 0, 0);
    return e;
  },
  interior(col) { const e = new T.Scene(); this.B(e, 60, 24, 60, 0x2c313a, .8, 0, 8, 0); this.B(e, 60, .5, 60, 0x4a4238, .7, 0, -4, 0); for (const x of [-16, 0, 16]) this.B(e, 5, .4, 34, 0xfff8ec, 11, x, 19, 0); this.B(e, 40, 4, .5, '#' + col, 1.600, 0, 6, -29); this.B(e, .5, 6, 24, 0xbfd6ff, 1.700, 29, 6, 4); return e; },
  /* Al estadio de un partido le toca su hora, su clima y su color */
  clave: E => ['est', E.hora || 0, E.clima || 'sol', E.o.k?.[1] || '8899aa'].join('|'),
  /* Sin la parte pareja: se saca la línea que suma luz difusa del entorno */
  corta: s => { s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_maps>', T.ShaderChunk.lights_fragment_maps.replace(/iblIrradiance \+= getIBLIrradiance\([^)]*\);/, '')); },
  pon(m, k, f) { m.envMap = this.de(k); m.envMapIntensity = f; m.userData.ent = k; if (!m.userData.corta && !m.userData.filo && !Object.hasOwn(m, 'onBeforeCompile')) { m.onBeforeCompile = this.corta; m.userData.corta = 1; } m.needsUpdate = true; },
  viste(raiz, k) { if (!this.va()) return; raiz.traverse(o => { for (const m of [].concat(o.material || [])) { if (!m.isMeshStandardMaterial) continue; const f = m.userData.re ?? (m.metalness >= (T3.nivel > 2 ? .3 : .8) ? 1 : 0); if (f && m.userData.ent !== k) this.pon(m, k, f); } }); raiz.userData.ent = k; },
  /* Si la placa se cortó, los reflejos se perdieron: se arman de nuevo */
  rehace() { this.C.clear(); T3.v?.escena?.traverse(o => { for (const m of [].concat(o.material || [])) if (m.userData?.ent) m.envMap = this.de(m.userData.ent); }); }
};
addEventListener('tres', () => { if (REFLE.ya) REFLE.rehace(); REFLE.ya = 1; });
/* El pasto: todo sale de una sola baldosa que se repite. Rojo y verde son el relieve de las hojas, azul su altura y la transparencia, manchas suaves.
   Reemplaza las cuentas de ruido que antes se hacían en cada píxel, así que no pesa más que el pasto anterior. En el celular la baldosa es de la mitad y lleva una capa menos */
const PASTO = {
  baldosa() {
    const N = T3.nivel > 2 ? 512 : 256; if (this.t?.N === N) return this.t.t; const e = N / 512, c = document.createElement('canvas'); c.width = c.height = N; const x = lapiz(c), R = semilla(77), n = N > 256 ? 7000 : 3600; x.fillStyle = '#000'; x.fillRect(0, 0, N, N);
    /* hojas finas y casi derechas, peinadas para un lado con algunas cruzadas; las de arriba van más claras y tapan a las de abajo */
    for (let i = 0; i < n; i++) { const u = i / n, px = R() * N, py = R() * N, a = R() < .72 ? -1.570 + (R() - .5) * 1.300 : R() * 6.283, l = (N > 256 ? 10 + R() * 20 : 14 + R() * 24) * e, cu = (R() - .5) * .5, ux = Math.cos(a), uy = Math.sin(a), fx = Math.cos(a + cu), fy = Math.sin(a + cu), w = (N > 256 ? .9 + R() * .9 : 1.500 + R() * 1.200) * e, b = 40 * e; x.fillStyle = 'rgb(' + (34 + 205 * u * (.5 + .5 * R()) | 0) + ',0,0)'; for (const ox of [0, px < b ? N : px > N - b ? -N : 0]) for (const oy of [0, py < b ? N : py > N - b ? -N : 0]) { const X = px + ox, Y = py + oy; x.beginPath(); x.moveTo(X - uy * w, Y + ux * w); x.quadraticCurveTo(X + ux * l * .5 - uy * w, Y + uy * l * .5 + ux * w, X + fx * l, Y + fy * l); x.quadraticCurveTo(X + ux * l * .5 + uy * w, Y + uy * l * .5 - ux * w, X + uy * w, Y - ux * w); x.fill(); } }
    const S = x.getImageData(0, 0, N, N).data, D = new Uint8Array(N * N * 4), m = N - 1, g = (i, j) => S[((j & m) * N + (i & m)) * 4], q = [8, 16].map(k => Array.from({ length: k * k }, () => R())), ru = (k, G, u, v) => { const i = Math.floor(u * k), j = Math.floor(v * k); let a = u * k - i, b = v * k - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const h = (p, r) => G[(r % k) * k + p % k]; return lerp(lerp(h(i, j), h(i + 1, j), a), lerp(h(i, j + 1), h(i + 1, j + 1), a), b); };
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = (j * N + i) * 4; D[k] = clamp(128 + (g(i - 1, j) - g(i + 1, j)) * .590, 0, 255); D[k + 1] = clamp(128 + (g(i, j - 1) - g(i, j + 1)) * .590, 0, 255); D[k + 2] = g(i, j); D[k + 3] = 255 * (ru(8, q[0], i / N, j / N) * .68 + ru(16, q[1], i / N, j / N) * .32); }
    this.t?.t.dispose(); const t = new T.DataTexture(D, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = N > 256 ? 8 : 4; t.needsUpdate = true; this.t = { N, t }; return t;
  },
  /* El material de la cancha. Mojada no espeja parejo como un plástico: brilla de a hojas y en parches, y se apaga donde sería más fuerte */
  arma(m, E) {
    const moj = E.clima === 'lluvia', alta = T3.nivel > 2, ba = this.baldosa(), r = moj ? .42 : .8; m.roughness = 1;
    return s => {
      s.uniforms.pasto = { value: ba }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform sampler2D pasto;').replace('#include <map_fragment>', `#include <map_fragment>
vec4 pa=texture2D(pasto,vW.xz*.62);float ce=1.-smoothstep(5.,30.,length(vW-cameraPosition)),lar=texture2D(pasto,vW.xz*.021+.3).a;
${alta ? 'vec4 pb=texture2D(pasto,mat2(.8,-.6,.6,.8)*vW.xz*.23);pa.xyz=mix(pb.xyz,pa.xyz,.62);' : ''}
diffuseColor.rgb*=mix(1.,.46+pa.z*1.25,ce*.9)*(.86+.28*lar);${HONDO.pasto(E)}diffuseColor.rgb*=mix(vec3(1.),vec3(1.16,1.05,.72),smoothstep(.55,.95,pa.z)*ce*.55);`)
        .replace('#include <roughnessmap_fragment>', `float roughnessFactor=mix(${moj ? '.50,.36' : '.95,.66'},pa.z*ce);`)
        .replace('#include <normal_fragment_maps>', `normal=normalize((viewMatrix*vec4((pa.x*2.-1.)*ce*${r},1.,(pa.y*2.-1.)*ce*${r},0.)).xyz);`)
        .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nfloat punta=mix(1.,smoothstep(.34,.86,pa.z)*2.1,ce);' + (moj ? `float pch=smoothstep(.44,.66,texture2D(pasto,vW.xz*vec2(.11,.068)).a),fib=${alta ? 'texture2D(pasto,vW.xz*vec2(.95,.4)).a' : 'pa.a'};vec3 br=reflectedLight.directSpecular*(.05+.5*pch)*(.25+1.300*fib*fib)*punta;reflectedLight.directSpecular=br/(1.+br*2.2)*mix(vec3(1.),diffuseColor.rgb*5.,.4);` : 'reflectedLight.directSpecular*=.4*punta;'));
    };
  }
};
