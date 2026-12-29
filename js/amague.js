/* El uno a uno. En la corrida (gambeta), cuando un rival te encara, la cámara baja atrás tuyo y aparece un stick a la derecha: el amague se dibuja ahí.
   Cada amague tiene su movimiento (AMAG.F[k].g) y le sirve a un rival según cómo esté parado (va). Si sale, la cámara vuelve a subir y seguís la corrida.
   Todo el estado vive en this.duo y la fase es 'uno'. En pantalla y acá, la derecha es x positiva y vos atacás hacia y = 0 */
const AMAG = {
  R2: Math.PI / 2,
  /* n: nombre · ar: con artículo, para el relato · q: dificultad y premio (1 a 4) · la: sale para un costado elegido · f: cuánto dura el engaño · v: a qué velocidad seguís mientras engañás
     va: qué tan bien le va si el rival abrió las piernas, te cierra un lado (vale para el lado libre), se te viene o te espera plantado · g(s): el dibujo, s = 1 sale a la derecha */
  F: {
    enganche: { n: 'Enganche', ar: 'un enganche', q: 1, la: 1, f: .24, v: 2.4, va: { abre: .6, lado: 1, viene: .62, planta: .35 }, g: s => [[0, 0], [s, 0]], c: 'al costado' },
    cano: { n: 'Caño', ar: 'un caño', q: 1, f: .22, v: 2.4, va: { abre: 1, lado: .2, viene: .4, planta: .12 }, g: () => [[0, 0], [0, -1]], c: 'para arriba' },
    pisada: { n: 'Pisada', ar: 'una pisada', q: 2, la: 1, f: .52, v: .5, va: { abre: .55, lado: .72, viene: 1, planta: .45 }, g: s => [[0, 0], [0, 1], ...AMAG.arco(1, s > 0 ? 0 : 2)], c: 'abajo y cuarto de vuelta al costado' },
    sombrero: { n: 'Sombrero', ar: 'un sombrero', q: 2, f: .3, v: 1.8, va: { abre: .55, lado: .5, viene: 1, planta: .35 }, g: () => [[0, 0], [0, 1], [0, -1]], c: 'abajo y arriba' },
    elastica: { n: 'Elástica', ar: 'una elástica', q: 2, la: 1, f: .42, v: 2.2, va: { abre: .9, lado: 1, viene: .6, planta: .7 }, g: s => [[0, 0], [-s, 0], [s, 0]], c: 'a un lado y al otro' },
    bicicleta: { n: 'Bicicleta', ar: 'una bicicleta', q: 2, la: 1, f: .55, v: 2, va: { abre: .6, lado: .8, viene: .4, planta: 1 }, g: s => [[0, 0], [-s, 0], ...AMAG.arco(s > 0 ? -2 : 0, s > 0 ? 0 : -2)], c: 'medio círculo por arriba' },
    boba: { n: 'La boba', ar: 'la boba', q: 3, la: 1, f: .66, v: .8, va: { abre: .7, lado: .88, viene: .7, planta: 1 }, g: s => [[0, 0], [-s, 0], ...AMAG.arco(s > 0 ? 2 : 0, s > 0 ? 0 : 2)], c: 'medio círculo por abajo' },
    ruleta: { n: 'Ruleta', ar: 'una ruleta', q: 3, la: 1, f: .2, v: 2.2, va: { abre: .7, lado: .9, viene: 1, planta: .72 }, g: s => [[0, 0], [0, -1], ...AMAG.arco(-1, s > 0 ? 1 : -3)], c: 'arriba y medio círculo' },
    doble: { n: 'Doble bicicleta', ar: 'una doble bicicleta', q: 3, la: 1, f: .95, v: 1.7, va: { abre: .75, lado: 1, viene: .4, planta: 1 }, g: s => [[0, 0], [s, 0], ...AMAG.arco(s > 0 ? 0 : -2, s > 0 ? -2 : 0), ...AMAG.arco(s > 0 ? -2 : 0, s > 0 ? 0 : -2)], c: 'medio círculo por arriba, ida y vuelta', es: 1 },
    calesita: { n: 'La calesita', ar: 'la calesita', q: 4, la: 1, f: .6, v: 1.3, va: { abre: .9, lado: .88, viene: 1, planta: .88 }, g: s => [[0, 0], [0, -1], ...AMAG.arco(-1, s > 0 ? 3 : -5)], c: 'arriba y la vuelta entera', es: 1 }
  },
  EST: { abre: 'Abrió las piernas', lado: ['Te cierra la izquierda', 'Te cierra la derecha'], viene: 'Se te viene encima', planta: 'Te espera plantado' },
  su: u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); },
  /* De un cuarto de vuelta a otro: 0 derecha, 1 abajo, 2 izquierda, -1 arriba */
  arco(a, b) { const n = Math.ceil(Math.abs(b - a) * 8), o = []; for (let i = 1; i <= n; i++) { const r = lerp(a, b, i / n) * AMAG.R2; o.push([Math.cos(r), Math.sin(r)]); } return o; },
  largo(p) { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; },
  parte(p, n = 32) { const L = this.largo(p), o = [p[0]], k = L / (n - 1); let ac = 0, i = 1, a = p[0]; while (o.length < n && i < p.length) { const b = p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l && ac + l >= k - 1e-9) { const u = (k - ac) / l; a = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; o.push(a); ac = 0; } else { ac += l; a = b; i++; } } while (o.length < n) o.push(p[p.length - 1]); return o; },
  moldes() { if (this._m) return this._m; const L = []; for (const k in this.F) for (const s of this.F[k].la ? [1, -1] : [0]) { const g = this.F[k].g(s); L.push({ k, s, p: this.parte(g), l: this.largo(g) }); } return this._m = L; },
  /* Qué amague es el dibujo: el molde más parecido, punto por punto, contando también el largo. null si no se parece a ninguno */
  lee(p) {
    const l = this.largo(p); if (l < .55) return null; /* un golpe seco para un solo lado: con el pulso de cualquiera */ const u = p[p.length - 1], R = Math.hypot(...u), an = Math.atan2(u[1], u[0]); if (R > .5 && p.every(([x, y]) => { const h = Math.hypot(x, y), d = Math.atan2(y, x) - an; return h < .4 || Math.cos(d) > .8; })) { if (u[1] < -R * .72) return { k: 'cano', s: 0, e: 0 }; if (Math.abs(u[0]) > R * .72) return { k: 'enganche', s: u[0] > 0 ? 1 : -1, e: 0 }; if (u[1] > R * .72) return null; }
    const q = this.parte(p); let m = null, e = 9; for (const x of this.moldes()) { let s = 0; for (let i = 0; i < 32; i++) s += Math.hypot(q[i][0] - x.p[i][0], q[i][1] - x.p[i][1]); s = s / 32 + .32 * Math.abs(Math.log(l / x.l)); if (s < e) { e = s; m = x; } } return e < .5 ? { k: m.k, s: m.s, e } : null; },
  /* Cuántas veces usaste cada uno en este partido: el rival aprende */
  usos() { const k = typeof S !== 'undefined' && S ? S.w.y + '/' + S.w.wk : ''; if (this._u?.k !== k) this._u = { k, n: {} }; return this._u.n; },
  valor(k, s, D) { const f = this.F[k]; return f.va[D.est] * (D.est === 'lado' && f.la && s === D.lado ? .3 : 1); },
  chance(k, s, D, sp) { const b = this.valor(k, s, D), r = this.usos()[k] || 0, v = b >= .85 ? .97 : b + (sp.q - .5) * .4 - (sp.d - .45) * .35; return clamp(v - [0, .1, .28][Math.min(r, 2)] - (r > 2 ? .2 : 0), .04, .97); },
  /* Tres que le entran a este rival, de la más simple a la más linda. Las que ya te vio quedan para el final */
  sugiere(D) { const u = this.usos(), L = []; for (const k in this.F) { const f = this.F[k], s = f.la ? D.est === 'lado' ? -D.lado : chance(.5) ? 1 : -1 : 0; if (this.valor(k, s, D) >= .85) L.push({ k, s, q: f.q, o: (u[k] || 0) * 3 + f.q + Math.random() * .8 }); } L.sort((a, b) => a.o - b.o); const r = L.slice(0, 2), z = L.slice(2); if (z.length) r.push(pick(z)); return r.sort((a, b) => a.q - b.q); },
  vistos(x) { try { const n = +(localStorage.getItem('potrero:uno') || 0); if (x && n < 9) localStorage.setItem('potrero:uno', n + 1); return n; } catch { return 9; } },
  /* ---------- el dibujo del stick ---------- */
  trazo(c, k, s, x, y, r, col, t, w = 4) {
    const f = this.F[k], p = this.parte(f.g(s), 48).map(([a, b], i) => { const z = f.es ? lerp(1.2, .55, i / 47) : 1; return [x + a * r * z, y + b * r * z]; }); c.save(); c.lineCap = c.lineJoin = 'round'; if (k === 'sombrero' || k === 'elastica') /* va y vuelve por la misma línea: se separan un poco para que se lea */ { const v = p.map((_, i) => clamp((i / 47 - .33) / .1, 0, 1) * r * .3); p.forEach((q, i) => { if (k === 'sombrero') q[0] += v[i]; else q[1] += v[i]; }); }
    c.strokeStyle = 'rgba(12,14,18,.75)'; c.lineWidth = w + 3; c.beginPath(); p.forEach(q => c.lineTo(...q)); c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); const [ex, ey] = p[47], [bx, by] = p[44], a = Math.atan2(ey - by, ex - bx), z = w * 2.5; c.fillStyle = col; c.beginPath(); c.moveTo(ex + Math.cos(a) * z, ey + Math.sin(a) * z); c.lineTo(ex + Math.cos(a + 2.3) * z, ey + Math.sin(a + 2.3) * z); c.lineTo(ex + Math.cos(a - 2.3) * z, ey + Math.sin(a - 2.3) * z); c.closePath(); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(p[0][0], p[0][1], w * .8, 0, 7); c.fill(); if (t !== undefined) { const i = Math.min(47, Math.floor((t % 1.9) / 1.3 * 47)), [qx, qy] = p[i]; c.fillStyle = '#fff'; c.strokeStyle = '#14161a'; c.lineWidth = 2; c.beginPath(); c.arc(qx, qy, w * 1.5, 0, 7); c.fill(); c.stroke(); } c.restore();
  },
  estrellas(c, x, y, n, r = 4) { for (let i = 0; i < n; i++) { const cx = x + (i - (n - 1) / 2) * r * 2.5; c.beginPath(); for (let j = 0; j < 10; j++) { const a = j * Math.PI / 5 - Math.PI / 2, z = j % 2 ? r * .45 : r; c.lineTo(cx + Math.cos(a) * z, y + Math.sin(a) * z); } c.closePath(); c.fill(); } },
  /* ---------- la cámara baja y sube ---------- */
  /* La altura y el aumento van juntos en escala pareja, así tu jugador no pega saltos de tamaño */
  cam3(J, A, f, cy, near) {
    const x = J.mx, z = J.my, tc = J.tcam; if (tc && tc.de) { const u = clamp((J.t - tc.t) / tc.d, 0, 1), e = this.su(u), o = tc.de; if (u >= 1) J.tcam = null; else { const g = (a, b) => Math.exp(lerp(Math.log(a), Math.log(b), e)), y = g(o.y, A.position.y), w = Math.abs(A.position.y - o.y) < .01 ? e : (y - o.y) / (A.position.y - o.y); const b = this.mide3(J, A.position.x - x, A.position.y, A.position.z - z, A.quaternion, f), rz = lerp(o.z, A.position.z - z, w); f = g(o.f, f); /* gira lo justo para que tu jugador no se salga del cuadro */ A.position.set(x + lerp(o.x, A.position.x - x, w), y, z + rz); A.quaternion.setFromEuler((J.e3 ||= new T.Euler(0, 0, 0, 'YXZ')).set(Math.atan(lerp(o.px, b.px, e) / f) - Math.atan2(y, rz), lerp(o.gi, b.gi, e), 0)); cy = lerp(o.cy, cy, e); near = clamp(y * .16, .1, 14); } }
    J.c9 = { x: A.position.x - x, y: A.position.y, z: A.position.z - z, f, cy, ...this.mide3(J, A.position.x - x, A.position.y, A.position.z - z, A.quaternion, f) }; return [f, cy, near];
  },
  /* Hacia dónde gira la cámara (gi) y cuánto más abajo del centro queda tu jugador (px) */
  mide3(J, x, y, z, q, f) { const v = J.v3[0].set(0, 0, -1).applyQuaternion(q), p = Math.asin(clamp(-v.y, -1, 1)), al = p > 1.500; return { gi: al ? 0 : Math.atan2(-v.x, -v.z), px: f * Math.tan(Math.atan2(y, z) - (al ? Math.PI / 2 : p)) }; },
  /* Desde arriba los muñecos se dibujan más grandes: acompaña el cambio */
  escala(J) { const tc = J.tcam, v = J.fase === 'uno' ? 1 : 2.150; if (!tc) return v; const e = this.su((J.t - tc.t) / tc.d); return lerp(v === 1 ? 2.150 : 1, v, e); },
  viaja(J, d) { J.tcam = J.p3 && J.c9 ? { t: J.t, d, de: J.c9 } : null; },
  /* ---------- teclado: flechas o WASD, de a una o combinadas ---------- */
  TEC: { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] },
  teclas(J, on) {
    if (J.kU) { removeEventListener('keydown', J.kU, true); removeEventListener('keyup', J.kU, true); J.kU = null; } if (!on) return; const H = new Set();
    J.kU = ev => { const k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key, v = this.TEC[k], D = J.duo; if (!v || !D || D.m || J.ay || Jugada.pausa) return; ev.preventDefault(); if (ev.type === 'keydown') { if (ev.repeat) return; H.add(k); } else if (!H.delete(k)) return; let x = 0, y = 0; for (const h of H) { x += this.TEC[h][0]; y += this.TEC[h][1]; } const l = Math.hypot(x, y); if (l) { const p = D.pt ||= [[0, 0]], a = p[p.length - 1]; x /= l; y /= l; if (Math.hypot(a[0] - x, a[1] - y) > .1) p.push([x, y]); D.st = [x, y]; D.te = 1; D.tq = 0; D.ve = this.lee(p); } else { D.st = [0, 0]; if (D.pt) D.tq = J.t; } };
    addEventListener('keydown', J.kU, true); addEventListener('keyup', J.kU, true);
  }
};
Object.assign(Jugada.prototype, {
  /* ---------- empieza y termina ---------- */
  encaraU(a) {
    const est = wpick([['abre', 1.1], ['lado', 1.4], ['viene', 1], ['planta', 1]], x => x[1])[0], s = this.sp, lento = this.calmo || !this.enTres ? 1.35 : 1, nu = AMAG.vistos(), D = this.duo = { a, est, lado: chance(.5) ? 1 : -1, t0: this.t, g: this.my - a.y, v: Math.max(2.3, -this.vy), pt: null, st: [0, 0], cx: this.mx };
    /* las primeras veces hay más tiempo para mirar el dibujo */ D.T = (.45 + lerp(3, 2.200, clamp(s.d, 0, 1)) * (est === 'viene' ? .88 : 1)) * lento * (nu < 3 ? 1.7 : nu < 6 ? 1.3 : 1); D.L = AMAG.sugiere(D); this.fase = 'uno'; this.fz = null; a.u1 = 1; a.vx = a.vy = 0; AMAG.vistos(1); AMAG.viaja(this, .48); this.alto = null; this.camU(1); AMAG.teclas(this, 1); SND.toca(); vib(15);
  },
  camU(d) { const D = this.duo; D.cx += (this.mx - D.cx) * (1 - Math.exp(-d * 5)); const x = D.cx * .92; this.camara(x + 1.250, this.my + 5.700, 2.700, x + .550, this.my - 9, .215, 1.040); },
  saleU() {
    const D = this.duo, m = D.m, a = D.a, f = AMAG.F[m.k]; a.st = 'cae'; a.t = 1.500; a.u2 = 1; a.ole = 1; a.vx = a.vy = 0; for (const q of this.df) if (q !== a) { q.en = Math.max(q.en, .9); if (q.st === 'barre') q.st = 'va'; } this.pelV = { t: this.t, x: this.pel.x - this.mx, y: this.pel.y - this.my }; this.pasados = (this.pasados || 0) + 1; this.ole = this.t; this.oleT = { t: this.t, s: `¡${f.n}!` }; (this.amL ||= []).push(m.k); this.tu = (this.tu || 0) + this.t - D.t0; AMAG.teclas(this, 0); this.duo = null; this.fase = 'gamb'; this.vx = 0; this.vy = -7.400; this.hx = 0; this.hy = -1; AMAG.viaja(this, .42); this.camGamb(); if (this.p3) this.p3.yo.ac = null;
    /* si el otro dedo seguía apoyado, sigue llevando al jugador */ const q = [...(this.ded || [])][0]; if (q) { this.pid = q[0]; this.fz = { x: q[1][0], y: q[1][1] }; }
  },
  pierdeU(msg) { const D = this.duo, a = D.a; this.per = this.t; this.msg = msg; this.bueno = 0; D.px = this.pel.x; D.py = this.pel.y; D.sd = D.m?.s || (chance(.5) ? 1 : -1); AMAG.teclas(this, 0); SND.kick(.400); SND.uh(); vib([40, 40, 80]); if (this.enTres) this.vo3 = { t: this.t, x: this.mx, y: this.my, em: [-D.sd * rnd(.400, 1), 2.200], a: (chance(.5) ? 1 : -1) * rnd(.900, 1.250) }; a.x = clamp(a.x, this.mx - 1.200, this.mx + 1.200); },
  /* ---------- el stick ---------- */
  lugarU() { const R = clamp(Math.min(this.W * .155, this.H * .190), 46, 74); return { x: this.W - R - Math.max(20, this.W * .055), y: this.H - R - 50, r: R }; },
  /* n: 0 apoya, 1 mueve, 2 suelta. Podés empezar en el stick o en cualquier lugar de la mitad derecha */
  palanca(x, y, n) {
    const D = this.duo; if (!D || D.m || this.per) return; const b = this.lugarU(); if (n === 0) { const en = Math.hypot(x - b.x, y - b.y) < b.r * 1.250; if (!en && x < this.W * .400) return; D.o = en ? [b.x, b.y] : [x, y]; D.pt = [[0, 0]]; D.ve = null; D.te = 0; D.tq = 0; } if (!D.o) return;
    let u = (x - D.o[0]) / (b.r * .800), v = (y - D.o[1]) / (b.r * .800); const l = Math.hypot(u, v); if (l > 1) { u /= l; v /= l; } if (n < 2) { D.st = [u, v]; const p = D.pt, a = p[p.length - 1]; if (Math.hypot(u - a[0], v - a[1]) > .060) { p.push([u, v]); const q = D.ve?.k; D.ve = AMAG.lee(p); if (D.ve && D.ve.k !== q) vib(8); } return; } D.o = null; this.sueltaU();
  },
  sueltaU() { const D = this.duo; if (!D || D.m || !D.pt) return; const p = D.pt, r = AMAG.lee(p); D.pt = null; D.st = [0, 0]; D.ve = null; D.tq = 0; if (r) return this.hazU(r.k, r.s); if (AMAG.largo(p) > .550) { D.no = this.t; SND.tick?.(); vib(30); } },
  /* ---------- el amague ---------- */
  hazU(k, s) {
    const D = this.duo, F = AMAG.F[k], u = AMAG.usos(); if (!D || D.m || this.per || this.t - D.t0 < .300) return; const sd = s || (D.est === 'lado' ? -D.lado : D.a.x > this.mx ? -1 : 1), p = AMAG.chance(k, s, D, this.sp), ok = Math.random() < p, v = AMAG.valor(k, s, D), rep = u[k] || 0; u[k] = rep + 1;
    D.m = { k, s: sd, F, ok, t: this.t, x: this.mx, ax: D.a.x, ay: D.a.y, bx: this.pel.x, by: this.pel.y, pq: rep > 1 && v >= .500 ? 'Esa ya te la había visto' : v < .500 ? { abre: 'No era para esa: no compró', lado: s && s === D.lado ? 'Saliste justo para donde él estaba' : 'No era para esa: no compró', viene: 'Se te vino encima igual', planta: 'Ni se movió: te la sacó' }[D.est] : 'Te leyó la jugada' }; D.pt = null; D.st = [0, 0]; AMAG.teclas(this, 0); SND.toca(); vib(20);
  },
  /* Un cuadro del uno a uno */
  pasoU(d) {
    const D = this.duo, a = D.a, t = this.t, u = t - D.t0, su = AMAG.su; for (const q of this.df) if (q !== a) { q.vx = q.vy = 0; const dx = q.x - this.mx, dy = q.y - (this.my - 3); if (Math.hypot(dx, dy) < 6.500) { q.x = clamp(q.x + (dx < 0 ? -1 : 1) * 2.400 * d, -31, 31); } }
    if (this.per) { const w = t - this.per; this.pel = { x: D.px + w * (2.600 - w) * D.sd, y: D.py + w * (1.600 - w * .600), z: .110 }; if (w > this.dura3(1.300)) return this.fin({ r: 'gambetaMal', am: D.m?.k || '' }); return; }
    const m = D.m;
    if (!m) {
      /* te medís con él: vos la llevás corta y él retrocede sin sacarte los ojos */ const vq = this.my < 21 ? .700 : 2.300; D.v += (vq - D.v) * (1 - Math.exp(-d * 5)); this.my -= D.v * d; const gt = D.est === 'viene' ? lerp(3.700, 2.700, clamp(u / D.T, 0, 1)) : 3.500; D.g += (gt - D.g) * (1 - Math.exp(-d * 4.500)); a.y = this.my - D.g; const ob = this.mx + (D.est === 'lado' ? D.lado * .620 : Math.sin(t * 2.200) * .100); a.x += clamp((ob - a.x) * (1 - Math.exp(-d * 6)), -7 * d, 7 * d); this.vy = -D.v;
      if (D.tq && t - D.tq > .240) this.sueltaU(); if (!D.m && u > D.T) { if (D.pt && D.ve) { this.sueltaU(); } if (!D.m) { this.pelU(); return this.pierdeU('Lo pensaste mucho: te la sacó'); } }
    } else {
      const F = m.F, w = t - m.t, P = m.P;
      if (!P) { /* el engaño */ const vf = Math.min(F.v, Math.max(0, (this.my - a.y - 2.100) * 6)); D.v += (vf - D.v) * (1 - Math.exp(-d * 9)); this.my -= D.v * d; const q = clamp(w / F.f, 0, 1); this.mx = m.k === 'doble' ? m.x + m.s * .300 * Math.sin(q * Math.PI * 1.950) * (q < .500 ? 1 : 1.200) : m.x - m.s * .340 * Math.sin(q * Math.PI * .900) * (m.k === 'cano' ? .500 : 1); if (m.ok && !['cano', 'sombrero'].includes(m.k)) a.x = m.ax - m.s * .550 * su((q - .250) / .750) + (m.k === 'doble' ? m.s * .260 * Math.sin(clamp((q - .150) / .600, 0, 1) * Math.PI) : 0); if (D.est === 'viene') a.y += 1.100 * d;
        if (w >= F.f) { const cor = m.k === 'cano' || m.k === 'sombrero', L = this.my - (a.y - 1.700), v2 = 7.600; m.P = { t, x: this.mx, y: this.my, v: D.v, v2, L, T: 2 * L / (D.v + v2), X: clamp(a.x + m.s * (cor ? 1.050 : 1.450), -30.500, 30.500), ax: a.x, ay: a.y, bx: this.pel.x, by: this.pel.y }; SND.kick(.200); SND.bote(.300); vib(m.ok ? [15, 25, 15] : 15); if (m.ok) { SND.aplauso(.250 + .150 * F.q); this.p3?.est.alienta(.300 + .150 * F.q); } }
      } else { /* la salida: del paso corto a toda velocidad */ const z = t - P.t, q = clamp(z / P.T, 0, 1); this.my = P.y - (P.v * z + (P.v2 - P.v) * z * z / (2 * P.T)); this.vy = -lerp(P.v, P.v2, q); this.mx = lerp(P.x, P.X, su(q / .620));
        if (m.ok) { if (D.est === 'viene' && !['cano', 'sombrero'].includes(m.k)) a.y = P.ay + 2.200 * (1 - Math.exp(-z * 3.500)); else if (!['cano', 'sombrero'].includes(m.k)) a.x = P.ax - m.s * .450 * (1 - Math.exp(-z * 4)); if (z >= P.T) { this.pelU(); return this.saleU(); } } else { a.x = lerp(P.ax, this.mx + m.s * .100, su(q / .420)); a.y = P.ay + .700 * su(q / .420); if (this.my - a.y < 1.050 || q > .600) { this.pelU(); return this.pierdeU(m.pq); } } }
    }
    this.pelU(); const pa = Math.floor(t * 2.700); if (pa !== this.tp) { this.tp = pa; SND.bote(.130); } this.camU(d);
  },
  /* La pelota en cada amague. b: de costado · l: cuánto adelante del pie */
  pelU() {
    const D = this.duo, t = this.t, m = D.m, su = AMAG.su; let b = Math.sin(t * 8) * .060, l = .720 + .200 * Math.abs(Math.sin(t * 7)), z = .110; if (!m) { this.pel = { x: this.mx + b, y: this.my - l, z }; return; } const k = m.k, s = m.s, P = m.P, q = P ? 1 : clamp((t - m.t) / m.F.f, 0, 1), w = P ? clamp((t - P.t) / P.T, 0, 1) : 0, on = Math.sin(w * Math.PI); l = lerp(l, .780, .500);
    if (k === 'enganche') { b = -s * .250 * Math.sin(q * Math.PI); b += s * .350 * on; }
    else if (k === 'pisada') { const j = su(q / .600); l = lerp(l, .280, j) + .500 * su(w / .500); b = s * (.450 * su((q - .600) / .400) * (1 - su((w - .500) / .500))); }
    else if (k === 'elastica') { b = q < .620 ? -s * .520 * su(q / .620) : lerp(-s * .520, s * .550, su((q - .620) / .380)); b *= 1 - su((w - .200) / .800); }
    else if (k === 'bicicleta' || k === 'doble') { b = s * .400 * on; l = .820; }
    else if (k === 'boba') { l = lerp(l, .450, su(q * 3)) + .320 * su(w / .500); b = lerp(-s * .480, s * .520, su((q - .250) / .700)) * su(q * 4) * (1 - su((w - .300) / .700)); }
    else if (k === 'ruleta' || k === 'calesita') { const g = k === 'ruleta' ? w : (q + w) / 2, n = k === 'ruleta' ? 1 : 2; b = Math.sin(g * 6.283 * n) * .360 * s; l = .620 - .250 * Math.sin(g * Math.PI) + .100 * w; }
    this.pel = { x: this.mx + b, y: this.my - l, z };
    if (k === 'cano' || k === 'sombrero') { if (!P) { if (k === 'sombrero') this.pel.y = this.my - lerp(l, .420, su(q)); return; } const yF = P.y - P.L - .800, y = lerp(P.by, yF, 1 - Math.pow(1 - w, 1.500)), ya = m.ok ? P.ay : D.a.y + .300, e = P.by > ya ? clamp((P.by - y) / Math.max(.300, P.by - ya), 0, 1) : 1, x = y > ya ? lerp(P.bx, P.ax, e) : lerp(P.ax, this.mx, su((ya - y) / Math.max(.300, ya - yF))); this.pel = { x, y: m.ok ? y : Math.max(y, ya), z: k === 'sombrero' ? .110 + 2.750 * Math.sin(Math.PI * Math.pow(w, .850)) * (m.ok ? 1 : .550) : .110 }; }
  },
  listaU() { const D = [], s = this.sp; for (const a of this.df) D.push({ id: a, x: a.x, y: a.y, k: s.rk, n: a.n, run: 0, frente: 1, st: 'va' }); D.push({ id: this.arq0, x: this.mx * .120, y: .900, k: s.gk, n: 1, gk: 1, frente: 1 }, { id: 'yo', x: this.mx, y: this.my, k: s.kit, n: s.num, run: !this.per, yo: 1, caido: this.per ? .900 : 0 }); return D; },
  /* ---------- en pantalla ---------- */
  hudU() {
    const c = this.c, W = this.W, H = this.H, D = this.duo, t = this.t; if (!D || this.vo3 || this.per) return; const u = t - D.t0, b = this.lugarU(), en = clamp((u - .120) / .250, 0, 1), m = D.m;
    if (m) { this.cartel(`¡${m.F.n}!`, H * .240 - (t - m.t) * 14, 1, m.P && m.ok ? '#7dff6a' : '#ffe04a'); return; } c.save(); c.globalAlpha = en;
    /* cómo está parado el rival */ if (!this.tcam) { const p = this.pr(D.a.x, D.a.y, 2.200), s = D.est === 'lado' ? AMAG.EST.lado[D.lado > 0 ? 1 : 0] : AMAG.EST[D.est]; c.font = '800 16px Figtree, Arial, sans-serif'; const w = c.measureText(s).width + 22, x = clamp(p.x, w / 2 + 6, W - w / 2 - 6), y = Math.max(p.y - 12, W > H * 1.150 ? 64 : 150); c.fillStyle = '#ffe04a'; c.beginPath(); c.roundRect(x - w / 2, y - 27, w, 27, 7); c.fill(); c.beginPath(); c.moveTo(x - 8, y - 1); c.lineTo(x + 8, y - 1); c.lineTo(x, y + 9); c.fill(); c.fillStyle = '#14161a'; c.textAlign = 'center'; c.fillText(s, x, y - 8); }
    /* las que le entran */ /* arriba y en fila; con la pantalla acostada, en columna a la izquierda */ const n = D.L.length, co = W > H * 1.150, ch = co ? Math.min(92, (H - 74) / 3 - 6) : 92, cw = co ? 128 : Math.min(150, (W - 24) / 3 - 6), y1 = co ? (H - n * (ch + 6)) / 2 : 48 + (this.sp.arr || 0), x0 = co ? 14 : W / 2 - (n * (cw + 6) - 6) / 2, kz = ch / 92; D.L.forEach((q, i) => { const x = co ? x0 : x0 + i * (cw + 6), y0 = co ? y1 + i * (ch + 6) : y1, es = D.ve?.k === q.k && (D.ve.s === q.s); c.fillStyle = es ? 'rgba(31,157,58,.94)' : 'rgba(12,14,18,.82)'; c.beginPath(); c.roundRect(x, y0, cw, ch, 9); c.fill(); if (es) { c.strokeStyle = '#7dff6a'; c.lineWidth = 2.500; c.stroke(); } AMAG.trazo(c, q.k, q.s, x + cw / 2, y0 + 34 * kz, 20 * kz, '#ffe04a', t + i * .300, 3); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '800 14px Figtree, Arial, sans-serif'; c.fillText(AMAG.F[q.k].n, x + cw / 2, y0 + ch - 19, cw - 10); c.fillStyle = es ? '#fff' : '#ffe04a'; AMAG.estrellas(c, x + cw / 2, y0 + ch - 9, q.q, 4); });
    /* el stick y el tiempo que queda */ const mal = D.no && t - D.no < .450, sx = mal ? Math.sin(t * 60) * 5 : 0, k = clamp(1 - (u - .350) / (D.T - .350), 0, 1), [vx, vy] = D.st, X = b.x + sx, Y = b.y; c.fillStyle = 'rgba(12,14,18,.62)'; c.strokeStyle = 'rgba(255,255,255,.550)'; c.lineWidth = 3; c.beginPath(); c.arc(X, Y, b.r, 0, 7); c.fill(); c.stroke(); c.strokeStyle = mal || k < .250 ? '#ff5446' : k < .500 ? '#ffb03a' : '#7dff6a'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.arc(X, Y, b.r + 9, -Math.PI / 2, -Math.PI / 2 + k * 6.283); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.400)'; for (let i = 0; i < 4; i++) { c.save(); c.translate(X, Y); c.rotate(i * Math.PI / 2); c.beginPath(); c.moveTo(0, -b.r * .860); c.lineTo(b.r * .120, -b.r * .700); c.lineTo(-b.r * .120, -b.r * .700); c.fill(); c.restore(); }
    if (D.pt?.length > 1) { c.strokeStyle = D.ve ? 'rgba(125,255,106,.850)' : 'rgba(255,224,74,.850)'; c.lineWidth = 6; c.lineJoin = 'round'; c.beginPath(); for (const [a, q] of D.pt) c.lineTo(X + a * b.r * .720, Y + q * b.r * .720); c.stroke(); } const kx = X + vx * b.r * .720, ky = Y + vy * b.r * .720, g = c.createRadialGradient(kx - 6, ky - 8, 2, kx, ky, b.r * .420); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#c9ccd2'); c.fillStyle = g; c.strokeStyle = '#14161a'; c.lineWidth = 3; c.beginPath(); c.arc(kx, ky, b.r * .400, 0, 7); c.fill(); c.stroke();
    /* qué estás dibujando */ const s = mal ? 'Ese no lo conozco' : D.ve ? AMAG.F[D.ve.k].n : ''; if (s) { c.font = '900 22px "Big Shoulders", Impact, Arial'; c.textAlign = 'center'; const w = c.measureText(s).width / 2 + 8, x = Math.min(b.x, W - w); c.lineWidth = 5; c.lineJoin = 'round'; c.strokeStyle = 'rgba(12,14,18,.900)'; c.strokeText(s, x, b.y - b.r - 22); c.fillStyle = mal ? '#ff8a7d' : '#7dff6a'; c.fillText(s, x, b.y - b.r - 22); }
    c.restore(); this.cartel(PC ? 'Dibujá el amague con el stick, o con las flechas' : 'Dibujá el amague con el stick y soltá', H - 14);
  }
});
Object.assign(Jugada3D.prototype, {
  /* El gesto de cada uno. Devuelve hacia dónde mira */
  actU(m, q, x, y) {
    const D = this.duo, a = D.a, M = D.m, t = this.t; m.lean = 0;
    if (q.id === 'yo') {
      if (this.per) { if (this.vo3) m.hace('caer', { d: .600, em: this.vo3.em }); else m.hace('lamento', { w: 1 }); return null; } if (!M) { if (m.ac) m.ac = null; return [x, y - 9]; } const k = M.k, s = M.s, F = M.F, P = M.P, w = t - M.t, z = P ? t - P.t : 0;
      if (k === 'ruleta' && P || k === 'calesita') { const v = k === 'ruleta' ? AMAG.su(z / (P.T * .800)) : AMAG.su(w / (F.f + (P ? P.T * .700 : .600))) * 2, g = Math.PI + 6.283 * v * s; m.rum = g; m.hace('quiebra', { l: s, d: k === 'ruleta' ? .700 : 1.200, f: .550 }); return [x + Math.sin(g) * 5, y + Math.cos(g) * 5]; }
      if (!P) { if (k === 'bicicleta' || k === 'doble') m.hace('bici', { d: F.f + .060, ve: k === 'doble' ? 2 : 1, l: k === 'doble' ? s : -s }); else if (k === 'pisada' || k === 'boba') m.hace('pisa', { d: F.f + .080, l: k === 'boba' ? s : 0 }); else if (k === 'sombrero') m.hace('cuchara', { d: .480 }); else m.lean = s * .200 * Math.sin(clamp(w / F.f, 0, 1) * Math.PI); return [x - s * 1.200, y - 9]; }
      if (k === 'sombrero' && z < .180) return [x, y - 9]; const on = Math.sin(Math.pow(clamp(z / .520, 0, 1), .700) * Math.PI); m.hace('quiebra', { l: s, d: .520, f: k === 'cano' ? .600 : 1 }); m.lean = -s * .330 * on; return [x + s * 4.500 * on, y - 9];
    }
    if (q.id.e === 'g') { m.hace('lista'); return [this.mx, this.my]; } if (q.id !== a) { m.hace('alerta'); return [this.mx, this.my]; }
    const yo = [this.mx, this.my]; if (this.per) { m.hace('estira', { d: .260, w: 0 }); return yo; } const P = M?.P, z = P ? t - P.t : 0, ab = D.est === 'abre' ? 1 : 0;
    if (!M || !P) { const s = M?.ok ? -M.s : 0; m.hace('marca', { w: ab, l: D.est === 'lado' ? D.lado : 0 }); m.lean = -s * .160 * clamp((M ? t - M.t : 0) / .250, 0, 1); /* perfilado: el cuerpo de costado, tapando un lado */ return D.est === 'lado' ? [this.mx - D.lado * 1.600, this.my] : yo; }
    if (!M.ok) { if (z < .080) m.hace('marca', {}); else m.hace('estira', { d: .260, w: 0 }); return yo; }
    if (M.k === 'cano') { if (z < .620) { m.hace('estira', { d: .200, w: 1 }); return [a.x, a.y + 9]; } m.hace('lamento', { w: 0 }); return [this.pel.x, this.pel.y]; }
    if (M.k === 'sombrero') { if (z < .620) { m.hace('salto', { d: .620 }); return [a.x, a.y + 9]; } m.hace('lamento', { w: 1 }); return [this.pel.x, this.pel.y]; }
    if (D.est === 'viene') { m.hace('barrer', { d: .350 }); return [a.x, a.y + 9]; } if (M.F.q > 2) { m.hace('caer', { d: .500, em: [-M.s * 1.150, 1.200] }); return null; }
    if (z < .420) { m.hace('quiebra', { l: -M.s, d: .460, f: 1.100 }); return [a.x - M.s * 6, a.y + 5]; } m.hace('estira', { d: .300, w: 0 }); return yo;
  }
});
