/* Motor 3D: carga three.js, un solo renderer que se muda de pantalla en pantalla y calidad que se adapta.
   Coordenadas del juego (x lateral, y profundidad, z altura) → three (x, z, y). */
let T = null;
const T3 = {
  URL: 'https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.min.js', listo: false, r: null, v: null, fall: 0, nivel: 2, ms: 16, n: 0,
  mem: navigator.deviceMemory || 8,
  pref() { try { return localStorage.getItem('potrero:graf') || 'auto'; } catch { return 'auto'; } },
  setPref(p) { try { localStorage.setItem('potrero:graf', p); } catch { } this.aplicar(p); },
  aplicar(p) { const movil = matchMedia('(pointer:coarse)').matches; this.nivel = p === 'alta' ? 3 : p === 'baja' ? 1 : movil ? this.mem <= 3 ? 1 : 2 : 3; /* los celulares con poca memoria arrancan más livianos, sin esperar a que vayan a los tirones */ this.dpr = [1, 1, 1.600, 2][this.nivel]; if (p === 'auto' && movil && this.mem <= 4) this.dpr = 1.250; this.ms = 16; this.n = 0; if (this.r) { this.r.shadowMap.enabled = this.nivel > 1; this.size(); } },
  /* Si pasan 20 segundos a la vista sin 3D, lo dice. A veces el navegador se queda sin la placa gráfica y solo la recupera cerrándolo del todo */
  sinPlaca() { try { const g = document.createElement('canvas').getContext('webgl2'); if (!g || g.isContextLost()) return true; g.getExtension('WEBGL_lose_context')?.loseContext(); return false; } catch { return true; } },
  mira3() {
    let u = 0, n = 0; const t = setInterval(() => { if (this.listo || this.pref() === '2d' || document.hidden) { u = 0; return; } if (++u < 10) return; u = -20; const d = document.createElement('div'); d.className = 'aviso'; d.textContent = this.perdido || this.sinPlaca() ? 'El 3D no arrancó. Cerrá el navegador del todo y volvé a abrirlo: tu carrera está guardada.' : 'El 3D todavía está bajando. Podés jugar igual, aparece solo.'; document.querySelector('#avisos')?.append(d); setTimeout(() => d.remove(), 9000); if (++n > 2) clearInterval(t); }, 2000);
  },
  get activo() { return this.listo && this.pref() !== '2d'; },
  /* Si algo falla (sin señal, el celular ocupado) no se rinde: vuelve a probar solo, y cada jugada lo intenta de nuevo con asegura() */
  vez: 0, perdido: 0, vis: 0, cortes: [],
  init() { return this._ini ||= this.prepara().then(ok => { this._ini = null; if (!ok && this.pref() !== '2d' && ++this.vez < 6) setTimeout(() => this.init(), 5000 * this.vez); return ok; }); },
  /* Si el servidor del motor falla o en seis segundos no contestó, arranca también la copia propia (js/lib) y gana la primera que llega */
  trae() { return this._imp ||= new Promise((ok, no) => { let f = 0, ya = 0; const mal = e => { propia(); if (++f > 1) no(e); }, propia = () => { if (ya) return; ya = 1; clearTimeout(tm); import(new URL('js/lib/three.module.min.js' + (this.nImp ? '?r=' + this.nImp : ''), document.baseURI).href).then(ok, mal); }, tm = setTimeout(propia, 6000); import(this.URL + (this.nImp ? '?r=' + this.nImp : '')).then(m => { clearTimeout(tm); ok(m); }, mal); }).catch(e => { this._imp = null; this.nImp = (this.nImp || 0) + 1; throw e; }); },
  async prepara() {
    if (this.listo) return true; if (this.pref() === '2d') return false; if (this.r) return this.listo;
    try {
      if (!window.WebGL2RenderingContext) return false;
      T = await Promise.race([this.trae(), new Promise((_, n) => setTimeout(() => n(new Error('tiempo')), 25000))]);
      /* Las camisetas y los carteles se pintan una sola vez: antes tienen que estar las letras */
      await Promise.race([Promise.all(['900 40px "Big Shoulders"', '800 40px "Big Shoulders"', '700 20px Figtree'].map(f => document.fonts.load(f, 'Aá9'))), new Promise(r => setTimeout(r, 4000))]).catch(() => { });
      await Promise.race([J3.baja(), new Promise(r => setTimeout(r, 20000))]).catch(e => console.warn('Sigo con el jugador simple:', e.message));
      this.crea(); this.listo = true; window.dispatchEvent(new Event('tres')); return true;
    } catch (e) { console.warn('Sin 3D por ahora:', e.message); return false; }
  },
  crea() {
      const r = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: matchMedia('(pointer:coarse)').matches ? 'default' : 'high-performance' }); HONDO.tono(); r.toneMapping = T.CustomToneMapping; r.toneMappingExposure = 1.150; r.shadowMap.type = T.PCFShadowMap; r.autoClear = false; this.r = r;
      const cv = this.cv = r.domElement; this.cv.className = 'gl'; this.cv.setAttribute('aria-hidden', 'true'); this.ro = new ResizeObserver(() => this.size());
      cv.addEventListener('webglcontextlost', e => { if (this.cv !== cv) return; e.preventDefault(); const n = performance.now(); this.listo = false; this.perdido = n; if (!document.hidden && n - this.vis > 3000) /* con el juego a la vista: le falta aire */ this.cortes = this.cortes.filter(t => n - t < 240000).concat(n); this.vigila(); });
      cv.addEventListener('webglcontextrestored', () => { if (this.cv === cv) this.vuelve(); });
      this.W = 0; this.aplicar(this.pref());
  },
  /* Al salir a otra aplicación el celular puede sacarle la placa gráfica al juego. Casi siempre la devuelve solo; si tarda, se arma un lienzo nuevo */
  vigila(ms = 1300) { clearTimeout(this._vg); this._vg = setTimeout(() => this.rescate(), ms); },
  rescate() {
    if (!this.perdido || document.hidden) return; if (!this.r.getContext().isContextLost()) return this.vuelve();
    const r = this.r, cv = this.cv; try { this.crea(); if (this.r.getContext().isContextLost()) throw new Error('sigue cortada'); cv.replaceWith(this.cv); if (this.cv.parentNode) this.ro.observe(this.cv.parentNode); try { r.dispose(); } catch { } this.vuelve(); } catch (e) { console.warn('La placa sigue ocupada:', e.message); if (this.r !== r) try { this.r.dispose(); } catch { } this.r = r; this.cv = cv; this.vigila(2500); }
  },
  vuelve() { clearTimeout(this._vg); this.perdido = 0; this.listo = true; this.W = 0; this.aplicar(this.pref()); if (this.cortes.length > 1 && this.pref() === 'auto') this.alivia(); this.size(); if (this.v) this.arranca(); window.dispatchEvent(new Event('tres')); },
  /* Si se corta seguido es que no da más: menos resolución y sin sombras */
  alivia() { this.dpr = 1; if (this.r.shadowMap.enabled) { this.r.shadowMap.enabled = false; this.v?.escena?.traverse(o => { if (o.material) for (const m of [].concat(o.material)) m.needsUpdate = true; }); } },
  /* La jugada espera quieta mientras vuelve la imagen, hasta nueve segundos */
  get corte() { return !!this.perdido && this.pref() !== '2d' && performance.now() - this.perdido < 9000; },
  async asegura(ms = 9000) { if (this.pref() === '2d') return false; const t = performance.now(); while (!this.listo && performance.now() - t < ms) { if (!this.perdido) this.init(); if (!this.listo) await new Promise(r => setTimeout(r, 200)); } return this.listo; },
  /* Pone el lienzo dentro de un contenedor y anima la vista: {escena, cam, paso(dt), size(w,h)} */
  montar(el, v) { if (!this.activo || !el) return false; this.soltar(); el.prepend(this.cv); this.ro.disconnect(); this.ro.observe(el); this.v = v; this.size(); this.arranca(); return true; },
  soltar() { this.v?.fin?.(); this.v = null; },
  size() { const p = this.cv?.parentNode; if (!p) return; const w = Math.max(60, p.clientWidth), h = Math.max(60, p.clientHeight); if (w !== this.W || h !== this.H || this.dpr !== this._d) { this.W = w; this.H = h; this._d = this.dpr; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, this.dpr)); this.r.setSize(w, h, false); } this.v?.size?.(w, h); if (this.v?.cam?.isPerspectiveCamera && !this.v.propia) { this.v.cam.aspect = w / h; this.v.cam.updateProjectionMatrix(); } },
  arranca() { if (this.corre) return; this.corre = true; let l = performance.now(); const f = n => { const v = this.v; if (!v || !this.listo || !this.cv.isConnected) { this.corre = false; return; } const d = Math.min(.05, (n - l) / 1000); this.mide(n - l); l = n; if (!v.manual) { v.paso(d); this.pinta(v.escena, v.cam); } requestAnimationFrame(f); }; requestAnimationFrame(f); },
  pinta(e, c) { this.r.clear(); this.r.render(e, c); },
  repinta() { const v = this.v; if (v && this.cv.isConnected && v.escena && v.cam) this.pinta(v.escena, v.cam); },
  /* Foto chica con fondo transparente, sacada en una esquina del mismo lienzo */
  foto(e, c, w, h) { const r = this.r, cv = this.cv; if (cv.width < w || cv.height < h) { r.setPixelRatio(1); r.setSize(Math.max(w, 300), Math.max(h, 300), false); this.W = 0; } const pr = r.getPixelRatio(), so = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; r.setViewport(0, 0, w / pr, h / pr); r.setScissor(0, 0, w / pr, h / pr); r.setScissorTest(true); r.setClearColor(0x000000, 0); r.clear(); r.render(e, c); const k = this._fc ||= document.createElement('canvas'); k.width = w; k.height = h; const x = lapiz(k); x.clearRect(0, 0, w, h); x.drawImage(cv, 0, cv.height - h, w, h, 0, 0, w, h); r.setScissorTest(false); r.setViewport(0, 0, cv.width / pr, cv.height / pr); r.shadowMap.autoUpdate = so; if (!this.W) this.size(); return k.toDataURL('image/webp', .92); },
  /* Si el equipo no llega, baja la resolución y después las sombras */
  mide(ms) { if (ms > 200 || document.hidden) return; this.ms = this.ms * .96 + ms * .04; if (++this.n < 120 || this.pref() !== 'auto') return; if (this.ms > 27) { this.n = 0; this.ms = 18; if (this.dpr > 1) this.dpr = Math.max(1, this.dpr - .35); else if (this.r.shadowMap.enabled) { this.r.shadowMap.enabled = false; this.v?.escena?.traverse(o => { if (o.material) for (const m of [].concat(o.material)) m.needsUpdate = true; }); } else this.v?.escena?.userData.est?.liviano(); this.size(); } },
  tex(w, h, f, op = {}) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = lapiz(c), pi = () => { x.save(); f(x, w, h); x.restore(); }; pi(); const t = new T.CanvasTexture(c); t.repinta = () => { x.setTransform(1, 0, 0, 1, 0, 0); pi(); t.needsUpdate = true; }; t.colorSpace = op.lin ? T.NoColorSpace : T.SRGBColorSpace; t.anisotropy = op.an || 4; if (op.rep) t.wrapS = t.wrapT = T.RepeatWrapping; return t; },
  mat(o) { return new T.MeshStandardMaterial({ roughness: .85, metalness: 0, ...o }); },
  caja(w, h, d, m, x = 0, y = 0, z = 0) { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m.isMaterial ? m : this.mat({ color: m })); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; },
  tubo(r1, r2, h, m, x = 0, y = 0, z = 0, s = 14) { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, s), m.isMaterial ? m : this.mat({ color: m })); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; },
  libera(o) { o.traverse(x => { if (x.isLight || x.isInstancedMesh) x.dispose?.(); if (x.isSkinnedMesh) x.skeleton.dispose(); if (x.userData.fijo) { x.material.dispose(); return; } x.geometry?.dispose(); for (const m of [].concat(x.material || [])) { if (m.map !== this._tp) m.map?.dispose(); m.dispose(); } }); },
  /* Pelota: 12 pentágonos negros y costuras, calculado sobre un icosaedro */
  texPelota() {
    if (this._tp) return this._tp; const p = (1 + Math.sqrt(5)) / 2, V = [], C = []; for (const a of [-1, 1]) for (const b of [-p, p]) V.push([0, a, b], [a, b, 0], [b, 0, a]); const N = V.map(v => { const l = Math.hypot(...v); return v.map(q => q / l); });
    for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) { const d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; if (d(N[i], N[j]) > .4 && d(N[j], N[k]) > .4 && d(N[i], N[k]) > .4) { const s = [0, 1, 2].map(q => N[i][q] + N[j][q] + N[k][q]), l = Math.hypot(...s); C.push(s.map(q => q / l)); } }
    /* para cada punto alcanza con los dos paneles más cercanos de cada tipo; el relieve sale de la misma cuenta */
    const W = this.nivel > 2 ? 1024 : 512, H = W / 2, B = document.createElement('canvas'); B.width = W; B.height = H; const bc = lapiz(B), bi = bc.createImageData(W, H), ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, Q = [...N, ...C], nq = Q.length, QX = Q.map(q => q[0]), QY = Q.map(q => q[1]), QZ = Q.map(q => q[2]);
    this._tp = this.tex(W, H, c => { const im = c.createImageData(W, H), D = im.data, E = bi.data; for (let y = 0; y < H; y++) { const th = y / H * Math.PI, st = Math.sin(th), Y = Math.cos(th); for (let x = 0; x < W; x++) { const ph = x / W * 6.28318, X = st * Math.cos(ph), Z = st * Math.sin(ph); let p1 = -2, p2 = -2, h1 = -2, h2 = -2; for (let n = 0; n < nq; n++) { const q = QX[n] * X + QY[n] * Y + QZ[n] * Z; if (n < 12) { if (q > p1) { p2 = p1; p1 = q; } else if (q > p2) p2 = q; } else if (q > h1) { h2 = h1; h1 = q; } else if (q > h2) h2 = q; }
      const a = 1 - Math.acos(Math.min(1, p1)) / .82, b = 1 - Math.acos(Math.min(1, h1)) / 1.060, ip = a > b, e = ip ? a - Math.max(b, 1 - Math.acos(Math.min(1, p2)) / .82) : b - Math.max(a, 1 - Math.acos(Math.min(1, h2)) / 1.060), i = (y * W + x) * 4; let v = ip ? 26 : 247; if (e < .09) { v *= .9 + .1 * ss(.01, .09, e); if (e < .02) v = lerp(58, v, ss(.006, .02, e)); } D[i] = D[i + 1] = v; D[i + 2] = v + (ip ? 3 : 1); D[i + 3] = 255; E[i] = E[i + 1] = E[i + 2] = e < .045 ? 40 + 215 * ss(0, .045, e) : 255; E[i + 3] = 255; } } c.putImageData(im, 0, 0); });
    bc.putImageData(bi, 0, 0); this._tb = new T.CanvasTexture(B); this._tb.anisotropy = 4; this._tp.anisotropy = 8; return this._tp;
  },
  pelota(r = .115) { const m = new T.Mesh(new T.SphereGeometry(r, 48, 32), new T.MeshStandardMaterial({ map: this.texPelota(), bumpMap: this._tb, bumpScale: 1.600, roughness: REFLE.va() ? .3 : .42 })); m.material.userData.re = .75; m.castShadow = true; return m; },
  copa(h = 1, col = 0xd9a520) { const p = [[0, 0], [.3, 0], [.3, .08], [.2, .12], [.07, .2], [.06, .38], [.12, .46], [.3, .62], [.36, .85], [.37, 1], [.33, 1], [.3, .84], [0, .6]].map(([x, y]) => new T.Vector2(x * h, y * h)), m = new T.MeshStandardMaterial(REFLE.va() ? { color: col === 0xd9a520 ? 0xffc64a : 0xe6ebf0, metalness: 1, roughness: .16, emissive: col, emissiveIntensity: .03 } : { color: col, metalness: .85, roughness: .24, emissive: col, emissiveIntensity: .14 }), g = new T.Group(), c = new T.Mesh(new T.LatheGeometry(p, 28), m); c.castShadow = true; g.add(c); for (const s of [-1, 1]) { const a = new T.Mesh(new T.TorusGeometry(.16 * h, .03 * h, 8, 18, 3.300), m); a.position.set(s * .37 * h, .78 * h, 0); a.rotation.z = s > 0 ? -1.650 : 1.500; g.add(a); } const b = this.caja(.62 * h, .16 * h, .62 * h, 0x2a1c14, 0, -.08 * h, 0); g.add(b); REFLE.viste(g, 'int|||8fa4c0'); return g; }
};
document.addEventListener('visibilitychange', () => { if (document.hidden) return; T3.vis = performance.now(); if (T3.perdido) { T3.perdido = performance.now(); T3.vigila(900); } });
