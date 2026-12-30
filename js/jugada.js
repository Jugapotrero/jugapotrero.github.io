/* Jugadas clave: cancha en perspectiva, física de pelota y cuatro minijuegos.
   Mundo en metros: línea de gol en y=0, el campo crece hacia y+, z es la altura. */
/* Momento del golpe justo, en el que el aro calza con la pelota */
const UT = 1.2 / 1.75;
/* Una vez que movió la cámara no hace falta seguir explicándolo */
let camV = null; const camUsada = x => { try { if (x && !camV) { camV = 1; localStorage.setItem('potrero:cam', '1'); } return camV ??= +(localStorage.getItem('potrero:cam') || 0); } catch { return camV || 0; } };
/* La explicación del aro se muestra solo en los primeros tres remates */
let patV = null; const pateo = x => { try { patV ??= +(localStorage.getItem('potrero:pat') || 0); if (x && patV < 8) localStorage.setItem('potrero:pat', ++patV); } catch { } return patV ?? 0; };
/* Vista desde arriba: la cámara mira derecho al piso, lejos y con mucho aumento, para que casi no haya perspectiva.
   CENIT queda un pelo por debajo de 90° para que se sepa para dónde es arriba en la pantalla */
const LEJOS = 90, CENIT = Math.PI / 2 - .0008;
const G9 = 9.8, POSTE = 3.66, TRAV = 2.44;
/* El arquero rival. nivel: depende de lo bueno que es el equipo de ellos y de la dificultad, y apenas de vos. r: lo que tarda en reaccionar. v: a cuánto se mueve. m: hasta dónde se estira.
   Cada tanto reacciona tarde: menos cuanto mejor es. Así la pelota pegada al palo siempre tiene chance */
const ARQU = {
  nivel: (riv, at, dif = 1) => clamp(.62 + (riv - at) / 95 + (riv - 64) / 130 + [-.2, 0, .15][dif], .2, .97),
  r: (k, pen) => .285 - k * .1 + (!pen && chance(.2 - k * .14) ? rnd(.1, .26) : 0), v: k => 3.200 + k * 2.850, m: k => 2.380 + k * .52
};
class Jugada {
  constructor(cv, sp, cb) {
    this.cv = cv; this.c = cv.getContext('2d'); this.sp = sp; this.cb = cb; this.t = 0; this.orb = { a: 0, p: 0 }; this.cd = null; this.pid = null; this.fase = 'intro'; this.vivo = true; this.msg = ''; this.part = [];
    this.calmo = matchMedia('(prefers-reduced-motion: reduce)').matches; this.mod = typeof GESTO !== 'undefined' && GESTO.on();
    this.gente = Array.from({ length: 1100 }, () => [Math.random() * 76 - 38, Math.random(), Math.random(), Math.random() * 6]);
    this.on = {}; for (const [e, f] of [['pointerdown', 'down'], ['pointermove', 'move'], ['pointerup', 'up'], ['pointercancel', 'cancel']]) { this.on[e] = ev => { /* dónde está cada dedo, aunque mande otro */ const ds = this.ded ||= new Map(); if (e === 'pointerdown' || e === 'pointermove' && ds.has(ev.pointerId)) { const q = cv.getBoundingClientRect(); ds.set(ev.pointerId, [(ev.clientX - q.left) * this.W / (q.width || this.W), (ev.clientY - q.top) * this.H / (q.height || this.H)]); } else if (e !== 'pointermove') ds.delete(ev.pointerId); if (e === 'pointerdown') { if (this.pid !== null && this.pid !== ev.pointerId) this.cancel(); this.pid = ev.pointerId; } else if (this.pid !== null && this.pid !== ev.pointerId) return; else if (e !== 'pointermove') this.pid = null; const r = cv.getBoundingClientRect(), x = (ev.clientX - r.left) * this.W / (r.width || this.W), y = (ev.clientY - r.top) * this.H / (r.height || this.H); if (e === 'pointerdown') { try { cv.setPointerCapture(ev.pointerId); } catch { } SND.init(); } ev.preventDefault(); if (this.ant) { if (e === 'pointerdown') this.ant.salta(); return; } this[f]?.(x, y); }; cv.addEventListener(e, this.on[e]); }
    this.kd = ev => { if (['ArrowLeft', 'ArrowRight', 'ArrowUp', ' ', 'Enter'].includes(ev.key)) { ev.preventDefault(); if (this.ant) return this.ant.salta(); if (ev.repeat && this.fase === 'quite') return; this.key(ev.key); } }; addEventListener('keydown', this.kd);
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(cv); this.size(); this.armar(); /* Las que corren contra el reloj no arrancan hasta que apoyás el dedo */ this.te = 0; this.nace = performance.now(); this.espera = ['gamb', 'quite', 'ataja', 'qte'].includes(this.fase) && !['vel', 'fis'].includes(sp.ej) && !sp.i; if (typeof AYU !== 'undefined') AYU.toca(this);
    let l = performance.now(), mal = 0; const f = n => { /* un error en un cuadro no congela la jugada: se avisa, se sigue y, si no se recupera, termina sola */ try { cuadro(n); mal = 0; } catch (e) { globalThis.reportError?.(e); if (!this.vivo) return; if (++mal > 25) this.fin(this.salva()); else requestAnimationFrame(f); } }, cuadro = n => { if (!this.vivo) return; if (Jugada.pausa || this.p3 && T3.corte) { if (!Jugada.pausa) this.vuelve3(); l = n; requestAnimationFrame(f); return; } const d = clamp((n - l) / 1000, 0, .05); l = n; if (this.ant) { this.ant.paso(d); requestAnimationFrame(f); return; } if (this.espera) { this.te += d; this.dt = this.ds = d; this.dibujar(); requestAnimationFrame(f); return; } this.t += d; this.paso(d); if (this.vivo) { this.dibujar(); requestAnimationFrame(f); } }; requestAnimationFrame(f);
  }
  /* Cómo termina una jugada que se rompió: lo más neutro para cada una */
  salva() { return this.res?.r ? this.res : { r: { quite: 'lateral', atajada: 'ataja', penalAtaja: 'golEnContra', gambeta: 'gambetaMal', apila: 'gambetaMal', dos: 'robada', pase: 'robada', centro: 'robada' }[this.sp.k] || 'afuera' }; }
  size() { const d = Math.min(2, devicePixelRatio || 1), r = this.cv; /* sin las animaciones: mientras la jugada entra agrandada, el rectángulo en pantalla mide de más */ this.W = Math.max(200, r.clientWidth); this.H = Math.max(200, r.clientHeight); this.cv.width = this.W * d; this.cv.height = this.H * d; this.c.setTransform(d, 0, 0, d, 0, 0); if (this.cam) this.camara(...this.camA); }
  vuelve3() { const c = this.c; c.fillStyle = '#0c1118'; c.fillRect(0, 0, this.W, this.H); c.fillStyle = '#f2efe4'; c.textAlign = 'center'; c.font = '800 24px "Big Shoulders",sans-serif'; c.fillText('Volviendo a la cancha…', this.W / 2, this.H / 2); }
  fin(r) { if (!this.vivo) return; this.ant = null; if (this.kU) AMAG.teclas(this, 0); if (this.sp.v === 'olimpico') r.oli = 1; this.vivo = false; this.ay?.saca(); this.ay = null; this.ro.disconnect(); removeEventListener('keydown', this.kd); for (const e in this.on) this.cv.removeEventListener(e, this.on[e]); this.cb(r); }

  /* ---------- cámara ---------- */
  camara(x, y, z, tx, ty, pit, zoom = 1) {
    this.camA = [x, y, z, tx, ty, pit, zoom]; const l = Math.hypot(tx - x, ty - y) || 1, fx = (tx - x) / l, fy = (ty - y) / l;
    this.cam = { x, y, z, fx, fy, rx: -fy, ry: fx, cp: Math.cos(pit), sp: Math.sin(pit), f: Math.min(this.W * 1.420, this.H * 1.180) * zoom, cy: this.H * (this.fase === 'ataja' ? .5 : .43) }; this.dir0 = [fx, fy]; const al = this.alto;
    if (al) { this.cam.f = LEJOS * Math.min(this.W * .98 / al.w, this.H * .8 / (al.l * Math.sin(pit)), 40); this.cam.cy = this.H * .5; const q = this.pan0; if (q) { this.cam.x += this.cam.rx * q[0] + fx * q[1]; this.cam.y += this.cam.ry * q[0] + fy * q[1]; } return; }
    this.encuadra();
    /* Lo que el usuario giró arrastrando: la cámara da vueltas alrededor de la pelota, que queda quieta en la pantalla */
    const { a, p } = this.orb, o = this.pun, c = this.cam; if (!o || !a && !p) return; const ca = Math.cos(a), sa = Math.sin(a), gx = fx * ca - fy * sa, gy = fx * sa + fy * ca, dx = x - o.x, dy = y - o.y, F = dx * fx + dy * fy, L = -dx * fy + dy * fx, Z = z - o.z, q = clamp(p, .1 - pit, 1.300 - pit), F2 = F * Math.cos(q) + Z * Math.sin(q), Z2 = Z * Math.cos(q) - F * Math.sin(q);
    Object.assign(c, { x: clamp(o.x + gx * F2 - gy * L, -36, 36), y: Math.max(-3.200, o.y + gy * F2 + gx * L), z: Math.max(.6, o.z + Z2), fx: gx, fy: gy, rx: -gy, ry: gx, cp: Math.cos(pit + q), sp: Math.sin(pit + q) });
  }
  /* La pelota, los pies del que patea y el arco entero tienen que entrar en cualquier pantalla: si no, se aleja lo justo y se corre.
     Arriba quedan libres los carteles y abajo, lugar para arrastrar. Se mide con node tools/encuadre.js */
  encuadra() {
    const c = this.cam, o = this.pun, H = this.H; if (!o || this.alto || this.fase === 'ataja') return; const a0 = clamp(92 / H, .12, .24), b0 = .78, y = (...p) => { const [, Y, Z] = this.cs(...p); return Y / Math.max(.3, Z); }, arco = [-POSTE, POSTE].map(x => [x, 0, TRAV]), ar = Math.max(...arco.map(p => y(...p))), ab = Math.min(y(o.x, o.y, o.z), y(o.x + (c.x - o.x) * .1, o.y + (c.y - o.y) * .1, 0));
    const la = Math.max(...arco.map(p => { const [X, , Z] = this.cs(...p); return Math.abs(X) / Math.max(.3, Z); })); c.f = Math.min(c.f, (b0 - a0) * H / Math.max(.01, ar - ab), .475 * this.W / Math.max(.01, la)); c.cy = Math.max(c.cy, a0 * H + c.f * ar); c.cy = Math.min(c.cy, b0 * H + c.f * ab);
  }
  /* Vista desde arriba para el juego lejos del área, con el ataque hacia arriba de la pantalla. Encuadra w × l metros alrededor de (cx, cy) */
  arriba(cx, cy, ux, uy, w, l, pit = CENIT) { this.alto = { w, l }; this.sube = [ux, uy]; const h = LEJOS * Math.cos(pit); this.camara(cx - ux * h, cy - uy * h, LEJOS * Math.sin(pit), cx, cy, pit); }
  /* Arrastre fuera de la pelota: gira y sube o baja la cámara */
  gira(dx, dy) {
    if (this.alto) { /* desde arriba la cancha se corre con el dedo, sin inclinarse */ const s = this.cam.f / LEJOS, q = this.pan0 ||= [0, 0]; q[0] = clamp(q[0] - dx / s, -14, 14); q[1] = clamp(q[1] + dy / s, -16, 16); return this.camara(...this.camA); }
    const o = this.orb, k = 2.600 / Math.min(700, Math.max(320, this.W)); o.a = clamp(o.a + dx * k, -1.400, 1.400); o.p = clamp(o.p + dy * k * .8, -.35, .95); if (this.camA) this.camara(...this.camA); }
  enBola(x, y) { const r = Math.max(64, Math.min(this.W, this.H) * .16), u = this.pun, cerca = o => { const p = this.pr(o.x, o.y, o.z); return Math.hypot(p.x - x, p.y - y) < r; }; return cerca(u) || cerca(this.pel); }
  /* En estas la pelota está quieta; en el resto llega moviéndose */
  get quieta() { return this.sp.k === 'libre' || this.sp.k === 'penal'; }
  cs(x, y, z) { const c = this.cam, dx = x - c.x, dy = y - c.y, X = dx * c.rx + dy * c.ry, Z0 = dx * c.fx + dy * c.fy, Y = z - c.z; return [X, Y * c.cp + Z0 * c.sp, Z0 * c.cp - Y * c.sp]; }
  pr(x, y, z = 0) { const [X, Y, Z] = this.cs(x, y, z), q = Math.max(.3, Z), c = this.cam; return { x: this.W / 2 + c.f * X / q, y: c.cy - c.f * Y / q, s: c.f / q, z: Z }; }
  suelo(sx, sy) { const c = this.cam, X = (sx - this.W / 2) / c.f, Y = (c.cy - sy) / c.f, up = Y * c.cp - c.sp, fo = Y * c.sp + c.cp; const k = up < -.004 ? -c.z / up : 400; return { x: c.x + (c.fx * fo + c.rx * X) * k, y: c.y + (c.fy * fo + c.ry * X) * k }; }
  plano(sx, sy, y0 = 0) { const c = this.cam, X = (sx - this.W / 2) / c.f, Y = (c.cy - sy) / c.f, up = Y * c.cp - c.sp, fo = Y * c.sp + c.cp, vy = c.fy * fo + c.ry * X, k = (y0 - c.y) / vy; return { x: c.x + (c.fx * fo + c.rx * X) * k, z: c.z + up * k }; }
  poli(pts, col, borde, an) {
    const N = .4, q = pts.map(p => this.cs(p[0], p[1], p[2] || 0)), o = []; const cer = !borde || an;
    for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; if (a[2] >= N) o.push(a); if ((a[2] >= N) !== (b[2] >= N) && (cer || i < q.length - 1)) { const t = (N - a[2]) / (b[2] - a[2]); o.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t), N]); } }
    if (o.length < 2) return; const c = this.c, k = this.cam; c.beginPath(); o.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](this.W / 2 + k.f * p[0] / p[2], k.cy - k.f * p[1] / p[2])); if (cer) c.closePath(); if (borde) { c.strokeStyle = col; c.lineWidth = borde; c.stroke(); } else { c.fillStyle = col; c.fill(); }
  }

  /* ---------- escenarios ---------- */
  armar() {
    const s = this.sp, k = s.k; this.at = []; this.pel = { x: 0, y: 18, z: .11 }; this.gk = null; this.objetivo = '';
    const def = (x, y, o = {}) => this.at.push({ e: 'd', x, y, n: ri(2, 6), ...o }), tm = (x, y, vx = 0, vy = -2.600, o = {}) => this.at.push({ e: 't', x, y, vx, vy, n: ri(7, 11), ...o });
    const arq = (x = 0, y = .7) => { this.gk = { e: 'g', x, y, n: 1 }; this.at.push(this.gk); };
    const sd = chance(.5) ? 1 : -1; let bx = 0, by = 18, cb = 9, cz = 5.200, tx = 0, ty = 0, pit = .34, zm = 1;
    if (k === 'tiro') { bx = rnd(-9, 9); by = rnd(13, 23); def(bx * .55 + rnd(-1.700, 1.700), by - rnd(4, 6)); def(bx * .4 + rnd(-5, 5), by - rnd(6, 10)); if (chance(.5 + s.d * .4)) def(rnd(-6, 6), rnd(5, 9)); if (s.mas) def(bx * .3 + rnd(-3.500, 3.500), rnd(3.500, 7)); tm(-sd * rnd(5, 9), rnd(8, 13), sd * .8, -1.500); tm(sd * rnd(7, 10), rnd(10, 16), -sd * .5, -2); arq(bx * .16); tx = bx * .3; zm = 1.220; this.objetivo = 'Pateá al arco o buscá un compañero'; }
    if (k === 'mano') { bx = rnd(-6, 6); by = rnd(11, 16); def(bx + sd * rnd(2, 4), by + rnd(1, 3)); def(bx - sd * rnd(4, 7), by - rnd(0, 3)); tm(-sd * rnd(5, 8), by - rnd(0, 3), 0, -2); arq(bx * .35, rnd(2.500, 4.500)); tx = bx * .4; zm = 1.200; this.objetivo = 'Mano a mano: definí'; }
    if (k === 'libre') { bx = rnd(-10, 10); by = rnd(19, 27); const l = Math.hypot(bx, by), ux = -bx / l, uy = -by / l, sx = Math.sign(bx || 1) * 1.600; for (let i = 0; i < 4; i++) { const w = (i - 1.500) * .68; def(bx + ux * 9.150 + sx * .3 - uy * w, by + uy * 9.150 + ux * w, { barr: 1 }); } tm(sd * rnd(6, 9), rnd(8, 11)); arq(-Math.sign(bx || 1) * .5); tx = bx * .25; cb = 8; zm = 1.220; this.objetivo = 'Tiro libre: por arriba de la barrera o con comba'; }
    if (k === 'penal') { bx = 0; by = 11; arq(0, .3); cb = 7.500; cz = 4; pit = .27; zm = 1.220; this.objetivo = 'Penal: elegí el palo y respirá'; }
    if (k === 'pase') { bx = rnd(-8, 8); by = rnd(30, 37); tm(-rnd(6, 10), by - rnd(10, 15), 1, -3.600); tm(rnd(-3, 3), by - rnd(9, 13), .4, -3); tm(rnd(6, 10), by - rnd(10, 16), -1, -3.600); def(rnd(-7, -3), by - rnd(12, 16)); def(rnd(3, 7), by - rnd(12, 16)); def(bx + rnd(-3, 3), by - rnd(4.500, 7)); def(rnd(-3, 3), by - rnd(16, 20)); if (s.mas) def(rnd(-5, 5), by - rnd(9, 14)); arq(0, 2.500); cz = 9.500; cb = 10; tx = bx * .4; ty = by - 24; pit = .42; zm = .95; this.objetivo = 'Metela entre los defensores para el que pica'; }
    if (k === 'centro') { bx = sd * rnd(19, 25); by = rnd(5, 12); tm(-sd * rnd(1, 4), rnd(8, 11), 0, -1.600); tm(sd * rnd(1, 4), rnd(6, 9), 0, -1); tm(-sd * rnd(5, 8), rnd(6, 10), sd * .4, -1); def(sd * rnd(2, 5), rnd(4, 6)); def(-sd * rnd(1, 3), rnd(4, 6)); def(bx * .62, by * .8 + 1); if (s.mas) def(rnd(-3, 3), rnd(5, 9)); arq(sd * .7, .8); tx = -sd * 1; ty = 7; cb = 9; cz = 6; pit = .36; this.objetivo = 'Centro: levantala a la cabeza de un compañero'; }
    if (k === 'cabezazo') { bx = rnd(-4, 4); by = rnd(6, 9.500); def(bx + sd * 1.200, by - rnd(.6, 1.200)); def(-bx - sd * 3, rnd(3, 5)); tm(-sd * 5, 7, 0, -1); arq(bx * .3); this.objetivo = 'De cabeza: dirigila lejos del arquero'; cb = 7.500; cz = 4.600; pit = .32; zm = 1.150; this.pel.z = 2.050; this.lc = -sd; }
    if (k === 'volea') { bx = rnd(-8, 8); by = rnd(11, 16.500); def(bx * .5 + rnd(-2, 2), by - rnd(4, 6)); def(rnd(-5, 5), rnd(4, 8)); if (s.mas) def(bx * .3 + rnd(-3, 3), rnd(4, 7)); tm(-sd * rnd(5, 8), rnd(7, 11), 0, -1.200); arq(bx * .2); this.pel.z = .8; this.lc = sd; tx = bx * .3; zm = 1.220; this.objetivo = 'De volea: enganchala en el aire'; }
    if (k === 'taco') { bx = sd * rnd(1.300, 4.200); by = rnd(4, 6.200); def(bx + sd * rnd(1.700, 2.200), by + rnd(-.2, .5)); def(-sd * rnd(2.500, 4), rnd(3, 5)); tm(-sd * rnd(4, 6), rnd(6, 8), 0, -.8); arq(bx * .75, .7); this.lc = -sd; tx = bx * .3; cb = 7.500; cz = 4.300; pit = .33; zm = 1.150; this.objetivo = 'De taco: estás de espaldas, elegí el palo'; }
    if (k === 'chilena') { bx = rnd(-4.500, 4.500); by = rnd(7.500, 11); def(bx + sd * 1.600, by - rnd(.8, 1.600)); def(-bx - sd * 2.500, rnd(3, 5.500)); tm(-sd * 5.500, 8, 0, -1); arq(bx * .3); this.pel.z = 1.750; this.lc = -sd; tx = bx * .3; cb = 8; cz = 3.900; pit = .26; zm = 1.180; this.objetivo = '¡De chilena! Elegí el palo'; }
    { const V = VARI.de(s); if (V) { this.objetivo = s.cart || V.n; if (V.f) { this.at = []; this.gk = null; const o = V.f({ def, tm, arq, sd, s }); ({ bx = bx, by = by, cb = cb, cz = cz, tx = 0, ty = 0, pit = pit, zm = zm } = o); if (k === 'cabezazo' || k === 'volea' || k === 'chilena') this.lc = Math.abs(bx) > 3 ? -Math.sign(bx) : this.lc; } } }
    if (k === 'apila') return this.armarApila(); if (k === 'dos') return this.armarDos(); if (k === 'gambeta') return this.armarGambeta(); if (k === 'quite') return this.armarQuite(); if (k === 'atajada' || k === 'penalAtaja') return this.armarAtajada();
    /* La figura de ellos te marca de cerca: es el defensor que tenés más a mano */
    if (s.fig?.pos === 'DEF') { const q = this.at.filter(a => a.e === 'd' && !a.barr).sort((a, b) => Math.hypot(a.x - bx, a.y - by) - Math.hypot(b.x - bx, b.y - by))[0]; if (q) q.fig = s.fig; } if (s.fig?.pos === 'ARQ' && this.gk) this.gk.fig = s.fig;
    this.pel.x = bx; this.pel.y = by; this.pun = { ...this.pel }; this.lc ||= chance(.5) ? 1 : -1; for (const a of this.at) if (a.e === 't') { const dx = a.x - bx, dy = a.y - by, m = Math.hypot(dx, dy); if (m < 4.500) { a.x = bx + (dx < 0 ? -1 : 1) * 4.500; a.y = Math.max(3, by + Math.min(dy, -1)); } } this.ordena(); const l = Math.hypot(tx - bx, ty - by), ux = (tx - bx) / l, uy = (ty - by) / l;
    if (k === 'pase') this.arriba(bx * .1, by - 7, 0, -1, 26, 31); else if (k === 'centro') { const m = Math.sign(bx); const L = Math.abs(bx) > 26, cy = by > 13 ? by - 7 : 8; if (this.W > this.H) this.arriba(bx * .45, cy + 1, 0, -1, 42, 27); else this.arriba(bx * (L ? .41 : .5), cy, -m, 0, 22, L ? 45 : 36); } else this.camara(bx - ux * cb, by - uy * cb, cz, tx, ty, pit, zm); this.yo = { x: bx - ux * .7 + uy * .35, y: by - uy * .7 - ux * .35 }; this.fase = 'apunta'; this.drag = null; this.llega();
  }
  /* ---------- offside ---------- */
  /* La línea: el anteúltimo rival (el último suele ser el arquero) o la pelota, lo que esté más cerca del arco */
  linea() { const o = this.at.filter(a => a.e !== 't').map(a => a.y).sort((a, b) => a - b); return Math.min(o[1] ?? 0, this.pel.y); }
  fuera(a) { return a.e === 't' && a.y < this.linea() - .15; }
  /* Todos arrancan habilitados, salvo uno que a veces entra y sale de posición: hay que dársela justo */
  ordena() {
    const k = this.sp.k, n = this.linea(), T = this.at.filter(a => a.e === 't'); for (const a of T) if (a.y < n + .5) a.y = n + rnd(.5, 1.100);
    if (T.length && chance(k === 'pase' ? .55 : k === 'centro' ? .4 : 0)) { const a = pick(T); a.osc = { b: Math.max(2.400, n - .2), w: rnd(1.050, 1.400), f: rnd(6) }; if (k === 'centro') a.vy = Math.max(a.vy, -.6); }
  }
  /* Antes del pase no se avisa nada. Cuando lo cobran, queda marcada la línea y dónde estaba el adelantado */
  marcaOff() {
    const c = this.c; if (this.res?.r !== 'offside' || !this.sal || this.p3 && !this.alto) return; const cam = this.cam, mv = this.pan; if (mv) this.cam = { ...cam, x: cam.x + mv[0], y: cam.y + mv[1] }; const y = this.lk; this.poli([[-34, y], [34, y]], 'rgba(255,84,70,.95)', 3);
    { const a = this.res.a, q = this.pr(a.x, a.y), al = this.alto; c.strokeStyle = '#ff5446'; c.lineWidth = 3; c.beginPath(); c.ellipse(q.x, q.y, q.s * (al ? .95 : .55), q.s * (al ? .95 : .22), 0, 0, 7); c.stroke(); c.font = '800 12px Figtree, Arial, sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(12,14,18,.85)'; const ty = q.y + q.s * (al ? .95 : .3) + 14, tx = clamp(q.x, 34, this.W - 34); c.strokeText('Offside', tx, ty); c.fillStyle = '#ff8a7e'; c.fillText('Offside', tx, ty); }
    this.cam = cam;
  }
  /* Dónde está la pelota antes del golpe: el centro viene por el aire, en juego rueda y a pelota parada no se mueve */
  llega() {
    const u = this.pun, b = this.pel, k = this.sp.k, x0 = b.x, y0 = b.y, z0 = b.z; for (const a of this.at) if (a.osc) a.y = a.osc.b + 1.500 * Math.sin(this.t * a.osc.w + a.osc.f); if (this.quieta) return;
    if (k === 'volea' || k === 'taco') { const w = this.fase === 'toque' ? this.uT() / UT : Math.sin(this.t * 1.300) * .045, q = 1 - w; if (k === 'taco') { b.x = u.x + this.lc * 3.400 * q; b.y = u.y + .5 * q; b.z = .11; this.giro = [0, 0, this.lc * 9]; } else { b.x = u.x + this.lc * 2.400 * q; b.y = u.y - 1.600 * q; b.z = Math.max(.11, w <= 1 ? .8 + 1.700 * q + 1.300 * w * q : .8 - 3.200 * (w - 1) - 3 * (w - 1) * (w - 1)); this.giro = [4, 0, this.lc * 5]; } }
    else if (k === 'cabezazo' || k === 'chilena') { const w = this.fase === 'toque' ? this.uT() / UT : Math.sin(this.t * 1.300) * .045, q = 1 - w; b.x = u.x + this.lc * 1.750 * q; b.y = u.y - 2.300 * q; b.z = Math.max(.3, w <= 1 ? u.z + 1.050 * q + 1.500 * w * q : u.z - 2.700 * (w - 1) - 4 * (w - 1) * (w - 1)); this.giro = [5, 0, this.lc * 3]; }
    else if (this.fase === 'toque') { const w = this.uT() / UT, a = this.tiro, d = .75 * w * (1.350 - .35 * w); b.x = u.x + a.ux * d; b.y = u.y + a.uy * d; b.z = .11 + (k === 'tiro' ? Math.abs(Math.sin(w * Math.PI * 1.500 + Math.PI / 2)) * .16 * Math.max(0, 1.150 - w) : 0); }
    this.vis = Math.hypot(b.x - x0, b.y - y0, b.z - z0);
  }
  /* Arranca la jugada que estaba esperando. Ese mismo toque ya maneja al jugador */
  larga() { if (!this.espera) return false; if (this.ay) return true; if (performance.now() - this.nace < 350) return true; this.espera = false; this.largo = this.t; SND.toca(); vib(15); return false; }
  down(x, y) {
    const es = this.espera; if (this.larga()) return; /* el toque de arrancar no empieza el trazo */ if (es && this.fase === 'qte') return; if (this.fase === 'uno') return this.palanca(x, y, 0);
    if (this.fase === 'apunta') { if (this.enBola(x, y)) this.drag = { x0: x, y0: y, x, y, L: this.mod ? [[x, y, performance.now()]] : null }; else this.cd = { x, y, m: 0 }; } else if (this.fase === 'toque') { if (this.gest || !this.tocar(x, y)) this.cd = { x, y, m: 0 }; } else if (this.fase === 'vuela') this.cd = { x, y, m: 0 };
    else if (this.fase === 'gamb') { if (this.mate && this.enPase(x, y)) return this.pasa(); this.fz = { x, y }; } else if (this.fase === 'quite') this.stickM(x, y, 0); else if (this.fase === 'ataja') this.mano(x, y); else if (this.fase === 'qte') this.toqueQ(x, y);
  }
  move(x, y) { if (this.fase === 'qte') return this.trazaQ(x, y); if (this.fase === 'uno') return this.palanca(x, y, 1); if (this.fase === 'quite') return this.stickM(x, y, 1); if (this.fase === 'ataja' && this.espera) return; const k = this.cd; if (k) { const dx = x - k.x, dy = y - k.y; k.m += Math.hypot(dx, dy); k.x = x; k.y = y; if (k.m > 6) { this.gira(dx, dy); if (k.m > 60) camUsada(1); } } if (this.drag) { this.drag.x = x; this.drag.y = y; this.drag.L?.push([x, y, performance.now()]); } if (this.fase === 'ataja') this.mano(x, y); if (this.fz) this.fz = { x, y }; }
  up(x, y) {
    if (this.fase === 'qte') { this.apl.tz = 0; return; }
    if (this.fase === 'uno') return this.palanca(x, y, 2); if (this.fase === 'quite') return this.stickM(x, y, 2);
    if (this.cd) { const k = this.cd; this.cd = null; if (k.m < 10) this.toque1(); return; }
    this.fz = null; if (!this.drag) return; if (this.drag.L) { this.drag.L.push([x, y, performance.now()]); return GESTO.suelta(this); } this.drag.x = x; this.drag.y = y; const a = this.apuntar(); this.drag = null; if (!a || a.p < .1) return;
    this.tiro = a; if (this.aire) { this.fase = 'toque'; this.t0 = this.t; this.sinPunto = 1; } else { this.fase = 'toque'; this.t0 = this.t; }
  }
  cancel() { if (this.apl) this.apl.tz = 0; if (this.duo && !this.duo.te) { this.duo.o = this.duo.pt = this.duo.ve = null; this.duo.st = [0, 0]; } if (this.mar) { this.mar.o = null; this.mar.st = [0, 0]; } this.drag = null; this.fz = null; this.cd = null; }
  /* Toque corto sin arrastrar (en 3D saltea el festejo o la repetición) */
  toque1() { }
  key(k) { if (this.ay) return k.startsWith('Arrow') ? 0 : this.ay.sigue(); if (this.espera) { this.larga(); return; } if (this.fase === 'uno') return; if (this.fase === 'qte') { if (k === ' ' || k === 'Enter') { if (this.apl.f === 'ver') this.toqueQ(); else if (this.apl.ti > 4) this.lanzaQ(); } return; } if (this.fase === 'quite') return this.meteM(k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : 0); if (k === 'ArrowUp') return; if (this.fase === 'gamb' && k.startsWith('Arrow')) { this.kx = k === 'ArrowLeft' ? -1 : 1; this.kt = this.t + .22; } if (this.mate && (k === ' ' || k === 'Enter')) return this.pasa(); if ((k === ' ' || k === 'Enter') && this.fase === 'toque' && !this.gest) this.tocar(this.W / 2, this.bola().y + this.bola().r * .3); }
  apuntar() { const d = this.drag, dx = d.x0 - d.x, dy = d.y0 - d.y, l = Math.hypot(dx, dy); if (l < 8) return null; const o = this.pun, b = this.pr(o.x, o.y, 0), g = this.suelo(b.x + dx / l * 30, b.y + dy / l * 30), vx = g.x - o.x, vy = g.y - o.y, m = Math.hypot(vx, vy) || 1; /* si abajo hay poco lugar, la fuerza entera se alcanza antes del borde */ return { ux: vx / m, uy: vy / m, p: clamp(l / Math.min(Math.min(this.W, this.H) * .36, Math.max(70, (this.H - d.y0) * .9)), 0, 1) }; }
  /* En estas el lugar del golpe no se elige: solo dirección y momento */
  get aire() { return ['cabezazo', 'chilena', 'taco'].includes(this.sp.k); }
  bola0() { const c = this.aire && this.sp.k !== 'taco'; return { x: this.W / 2, y: this.H * (c ? .5 : .79), r: Math.min(this.W, this.H) * (c ? .12 : .145) }; }
  /* Avance del golpe, de 0 a 1. El aro coincide con la pelota en UT */
  uT() { if (this.gest) return (this.t - this.t0) / GESTO.dur(this) * UT; const e = this.t - this.t0, L = this.lento(); return (e < L ? e * .35 : e - L * .65) / this.durT(); }
  durT() { return (1.150 + this.sp.q * .75) * (this.sp.calma || 1) * (this.quieta ? 1 : 1.120); }
  /* Al principio el golpe va en cámara lenta, para que dé tiempo a elegir dónde pegarle: estos segundos corren a un tercio. Los primeros remates tienen más */
  lento() { const k = (this.sp.dif === 0 ? 1.700 : this.sp.dif === 2 ? .8 : 1.250) + (pateo() < 8 ? .6 : 0); return Math.min(this.aire ? k * .6 : k, Math.max(0, UT * this.durT() - .55) / .35); }
  /* Segundos que faltan para el golpe justo */
  falta() { if (this.gest) return GESTO.dur(this) - (this.t - this.t0); return this.lento() * .65 + UT * this.durT() - (this.t - this.t0); }
  /* La pelota grande: quieta en tiros libres y penales, rodando en juego y bajando del aire en los centros */
  bola() {
    const b = this.bola0(), k = this.sp.k, s = this.lc, r = b.r; if (this.quieta || this.fase !== 'toque') return b; const d = this.uT() - UT;
    if (k === 'taco') b.x += s * 3 * d * r; else if (k === 'volea') { b.x += s * 2.300 * d * r; b.y += ((d + .5) * (d + .5) - .25) * 5.500 * r; b.r *= clamp(1 + d * .4, .6, 1.150); }
    else if (k === 'cabezazo' || k === 'chilena') { b.x += s * 2.700 * d * r; b.y += ((d + .5) * (d + .5) - .25) * 7 * r; b.r *= clamp(1 + d * .62, .5, 1.200); }
    else if (k === 'tiro') { b.x -= s * 2.300 * d * r; b.y += (.35 * d - Math.abs(Math.sin((d + .06) / .4 * Math.PI)) * .55 * clamp(-d * 2, 0, 1)) * r; }
    else if (k === 'mano') { b.x += s * .7 * d * r; b.y -= 1.500 * d * r; b.r *= 1 - d * .22; }
    else if (k === 'pase') { b.x += s * 1.300 * d * r; b.y += 1.100 * d * r; b.r *= 1 + d * .22; }
    else { b.x -= Math.sign(this.pun.x) * 2.100 * d * r; b.y -= .8 * d * r; b.r *= 1 - d * .12; }
    return b;
  }
  anillo() { return 2.200 - this.uT() * 1.750; }
  /* Vale tocar la pelota o cerca: abajo, arriba o a los costados. Lo que manda es hacia qué lado del centro cae el dedo */
  tocar(x, y) {
    const b = this.bola(); let nx = (x - b.x) / b.r, ny = (y - b.y) / b.r; const l = Math.hypot(nx, ny); if (l > 3.200) return false; if (l > .95) { nx *= .95 / l; ny *= .95 / l; }
    pateo(1); this.patear(this.sinPunto ? 0 : nx, this.sinPunto ? 0 : ny, clamp(Math.abs(this.anillo() - 1) * 1.100, 0, 1)); return true;
  }

  /* ---------- física ---------- */
  patear(nx, ny, err) {
    if (this.gest) return GESTO.patea(this);
    const s = this.sp, a = this.tiro, q = s.q, cab = !!this.sinPunto, rad = Math.PI / 180; const K = s.k, chi = K === 'chilena', tac = K === 'taco', dif = chi ? 2.300 : tac ? 3 : K === 'volea' ? 1.900 : cab ? 1.500 : 1; if ((cab || K === 'volea') && this.pun) this.pel = { x: this.pun.x, y: this.pun.y, z: chi ? 1.750 : tac ? .11 : K === 'volea' ? clamp(this.pel.z, .55, 1.050) : clamp(this.pel.z, 1.900, 2.100) };
    /* Altura según dónde le pegás: arriba rasa, al medio fuerte y baja, abajo se levanta y bien abajo es un globo.
       Con poca fuerza se levanta más ángulo, así siempre se nota; cuanto más abajo, más sube y menos corre */
    const hon = Math.max(0, ny - .2) / .75, sube = ny < -.15 ? .6 : (.6 + Math.pow((ny + .15) / 1.100, 1.150) * 33 + 12 * Math.pow(Math.max(0, ny - .3) / .65, 1.500)) * (ny > .1 ? lerp(1, 1.450 - .550 * a.p, clamp((ny - .1) / .25, 0, 1)) : 1);
    let v = (chi ? 8.500 + a.p * 9.500 : tac ? 5 + a.p * 6.500 : cab ? 8.300 + a.p * 6.800 : (K === 'volea' ? 1.060 : 1) * (7.200 + a.p * 24.700) * (1 - .4 * Math.pow(hon, 1.400)) * (ny < -.15 ? 1.050 : 1)) * (1 - err * .22 + gauss(0, .025)), el = chi ? lerp(-4, 7, a.p) + gauss(0, 3.300 + err * 9) : tac ? lerp(0, 4, a.p) + gauss(0, .7) : cab ? lerp(-9, 3, a.p) + gauss(0, 2) : sube + gauss(0, .5 + (1 - q) * 1.700 + err * 3); el = clamp(el, cab ? -14 : 0, 52); this.alta = !cab && ny > .3;
    const an = Math.atan2(a.uy, a.ux) + (gauss(0, .5 + (1 - q) * 2.100 + err * 4.200) * dif + nx * 4.500) * rad, c = Math.cos(an), n = Math.sin(an), vh = v * Math.cos(el * rad);
    /* Giro: rasante sale casi rodando; por abajo toma efecto hacia atrás; al costado, comba */
    const top = cab ? 0 : ny < -.15 ? .5 * vh / PEL.r : lerp(22, -42, clamp((ny + .15) / 1.100, 0, 1));
    if (!cab) { this.punto = { x: nx, y: ny, t: this.t }; const lado = Math.abs(nx) > .22 ? `: dobla a la ${nx * a.uy < 0 ? 'izquierda' : 'derecha'}` : '', pi = K === 'volea' ? 0 : GOLPE.tipo(this); this.aviso1 = { t: this.t, s: (ny < -.3 ? 'Rasante' : ny < .22 ? 'Fuerte y baja' : ny < .55 ? 'Por arriba' : 'Globo') + (pi === 1 || pi === 3 ? ', ' + GOLPE.NOM[pi] : '') + lado }; }
    this.fuerza = clamp(v / 30, .1, 1); vib(Math.round(12 + 26 * this.fuerza)); this.prec = err; this.vuelo(vh * c, vh * n, v * Math.sin(el * rad), [n * top, nx * 92 * (.6 + .4 * Math.min(1, v / 22)), -c * top]); SND.kick(cab ? .25 : clamp(v / 30, .1, 1)); this.fase = 'vuela'; this.t0 = this.t;
  }
  /* Rastro de la pelota: deja ver la curva cuando va con efecto */
  estela(f) { const u = this.t - this.t0, r = this.res; if (!this.P || !r || Math.abs(this.efecto || 0) < 18 && !this.alta) return; for (let i = 1; i <= 16; i++) { const t = u - i * .03; if (t < 0) break; if (t > r.t) continue; const p = FIS.en(this.P, t); f(p[1], p[2], p[3], 1 - i / 17, i); } }
  /* El piso cambia con el clima: mojado corre y patina, embarrado se frena, con nieve pica menos */
  suelo3() { const w = this.sp.viento, vi = w?.k ? [w.x, w.y] : null, b = this.sp.niv <= 3 ? { vi, muro: -3.750, alto: 1.020 } : { vi, muro: -9.200, alto: 2.500, roza: 2.200 }, c = this.sp.clima; if (c === 'lluvia') return this.sp.niv <= 3 ? { ...b, roza: .9, mu: .24 } : { ...b, roza: 3.400, mu: .5, pica: .62 }; if (c === 'nieve') return { ...b, roza: 2.700, pica: .6 }; return b; }
  /* De cerca dobla más rápido, para que la comba se vea en cualquier distancia */
  aire0() { return { ...this.suelo3(), cur: this.gest?.cur, comba: clamp(25 / Math.max(6, Math.hypot(this.pel.x, this.pel.y)), .85, 2.100) * (VARI.de(this.sp)?.comba || 1), vf: clamp(25 / Math.max(6, Math.hypot(this.pel.x, this.pel.y)), .8, 1.700) }; }
  vuelo(vx, vy, vz, w) { this.efecto = w[1];
    const f = FIS.vuelo(this.pel, [vx, vy, vz], w, this.aire0()); this.P = f.P; this.red0 = f.red; this.lk = this.linea(); for (const a of this.at) a.fs = this.fuera(a); this.res = this.quien(f.P, f.fin); this.hechos = false; this.sigue(); }
  /* Lo que hace la pelota después de tocar a alguien: rebota, queda en los pies o sale el remate del compañero */
  sigue() {
    const r = this.res, o = this.suelo3(), p = { x: r.x, y: r.y, z: r.z }, z = FIS.az; this.P2 = null; if (!r.a) return; const a = FIS.en(this.P, Math.max(0, r.t - .02)), b = FIS.en(this.P, r.t), v = [1, 2, 3].map(i => (b[i] - a[i]) / .02), [ax, ay] = this.posA(r.a, r.t);
    if (r.r === 'atajado') { if (r.fuerte) { const s = Math.sign(r.x - ax) || 1, adentro = !this.sp.tanda && Math.random() < .5; this.P2 = FIS.rebote(p, i => adentro ? [s * z(-1, 4.500), z(5, 9.500), z(.5, 3.500)] : [s * z(5, 9), z(-1, 3) + i * 1.200, z(2.500, 5.500)], o).P; if (!this.sp.tanda) this.rebote(r, o); } }
    else if (r.r === 'bloqueado') { let nx = r.x - ax, ny = r.y - ay; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; const q = v[0] * nx + v[1] * ny; this.P2 = FIS.rebote(p, i => [(v[0] - 1.700 * q * nx) * .36 + z(-1.500, 1.500), Math.abs(v[1] - 1.700 * q * ny) * .3 + i, z(1, 4)], o).P; }
    else if (r.sig) { const g = r.sig, s = Math.sign(g.x), T = g.T = clamp(Math.hypot(r.x - g.x, r.y) / (g.cabz ? 14 : 22), .32, 1.100), f = FIS.hacia(p, { x: g.gol ? g.x : g.x + s * 1.900, y: 0, z: g.z }, T, [0, g.cabz ? 0 : z(-25, 25), 0], o); this.P2 = f.P; this.red0 = f.red === undefined ? undefined : f.red + r.t + .26; }
    else this.P2 = FIS.vuelo(p, [v[0] * .08, r.r === 'recibe' || r.r === 'offside' ? -1.300 : 1.600, 0], [0, 0, 0], o).P;
  }
  /* Rebote del arquero: corren todos y gana el que llega antes. Si es de los tuyos, le pega solo; si es rival, la revienta */
  rebote(r, o) {
    const P2 = this.P2, s = this.sp, z = FIS.az, t = this.tiro, b0 = this.pel, L = []; for (const a of this.at) { if (a.e === 'g' || a.barr || a.fs) continue; let [x, y] = this.posA(a, r.t); if (a.e === 'd') { const k = Math.min(r.t, 1) * 1.300, dx = r.x - a.x, dy = r.y - a.y, l = Math.hypot(dx, dy); if (l > 2.500) { x += dx / l * k; y += dy / l * k; } } L.push({ id: a, x, y, v: a.e === 't' ? 6.300 : 5.300 + s.d * 1.100, re: a.e === 't' ? .22 : .32 }); }
    L.push({ id: 'yo', x: b0.x - t.ux * .62, y: b0.y - t.uy * .62, v: 6 + s.q, re: .1 }); let g = null, U = 9; for (const c of L) for (let i = 12; i < P2.length; i += 2) { const p = P2[i]; if (p[0] >= U || p[2] < .5 || Math.abs(p[1]) > 26) break; if (p[3] > .9) continue; if (Math.hypot(p[1] - c.x, p[2] - c.y) - .7 <= c.v * Math.max(0, p[0] - c.re)) { g = c; U = p[0]; break; } }
    if (!g || U > 2.600) return; const q = FIS.en(P2, U), p = { x: q[1], y: q[2], z: Math.max(PEL.r, q[3]) }, mio = g.id === 'yo' || g.id.e === 't', d = Math.hypot(p.x, p.y), R = r.reb = { q: g.id, u: U, d, mio, mov: new Map() };
    if (mio) { const cerca = L.filter(c => c.id.e === 'd' && Math.hypot(c.x - p.x, c.y - p.y) < 3).length, k = clamp(.64 - d * .022 - cerca * .08 + (g.id === 'yo' ? (s.q - .5) * .35 : (s.tm - s.riv) / 90), .15, .85), gx = this.gk ? Math.sign(r.x - this.gk.x) || 1 : 1; R.gol = Math.random() < k; const x = -gx * z(1.300, 3.100), al = R.gol ? z(.3, 1.700) : z(.4, 3.400); R.tx = R.gol ? x : x + Math.sign(x) * z(1.700, 3); R.T = clamp(d / 21, .28, .9); const f = FIS.hacia(p, { x: R.tx, y: 0, z: al }, R.T, [0, z(-20, 20), 0], o); this.P3 = f.P; if (f.red !== undefined) this.red0 = f.red + r.t + U; if (R.gol && f.fin?.r !== 'gol') R.gol = false; }
    else { R.tx = p.x + (p.x < 0 ? -14 : 14); R.T = .55; this.P3 = FIS.vuelo(p, [(p.x < 0 ? -1 : 1) * z(7, 12), z(13, 19), z(5, 8)], [z(-20, 20), 0, 0], o).P; }
    const ux = (mio ? R.tx : p.x) - p.x, uy = (mio ? 0 : p.y - 8) - p.y, l = Math.hypot(ux, uy) || 1; for (const c of L) { const yo = c === g, dx = p.x - c.x, dy = p.y - c.y, m = Math.hypot(dx, dy) || 1, e = yo ? 0 : Math.min(m, 1.700); R.mov.set(c.id, { x: c.x, y: c.y, x1: yo ? p.x - ux / l * .6 : p.x - dx / m * e, y1: yo ? p.y - uy / l * .6 : p.y - dy / m * e, v: c.v, re: c.re, u: yo ? U : 0 }); }
  }
  /* Dónde va cada uno mientras corre al rebote */
  va(id, tt) { const r = this.res, c = r.reb.mov.get(id); if (!c) return null; const u = Math.max(0, tt - r.t), dx = c.x1 - c.x, dy = c.y1 - c.y, l = Math.hypot(dx, dy) || 1, k = c.u ? clamp((u - c.re) / Math.max(.05, c.u - c.re), 0, 1) : Math.min(1, c.v * .92 * Math.max(0, u - c.re) / l); return [c.x + dx * k, c.y + dy * k]; }
  posA(a, t) { return [a.x + (a.vx || 0) * Math.min(t, 2.200), a.y + (a.vy || 0) * Math.min(t, 2.200)]; }
  /* Medio ancho de un rival a la altura z, contando la pelota: piernas, torso y cabeza. En la barrera saltan, el mismo salto que se ve */
  salta(t) { return .26 * Math.sin(clamp(t / .7, 0, 1) * Math.PI); }
  cuerpo(a, z, t) { const h = z - (a.barr ? this.salta(t) : 0), w = h < .95 ? .4 : h < 1.5 ? .43 : h < 1.920 ? .27 : 0; /* visto desde arriba los muñecos se dibujan más grandes */ return this.alto ? w * 1.550 : w; }
  quien(P, fin) {
    const s = this.sp, b0 = this.pel; let best = fin ? { ...fin } : { r: 'nadie', t: Math.min(3, P[P.length - 1][0]) };
    for (const a of this.at) {
      const g = a.e === 'g', sd = Math.min(1, s.d + (a.fig ? .42 * a.fig.f : 0)), r = g ? ARQU.r(s.kS, s.k === 'penal') : a.e === 't' ? .12 : .33 - sd * .12, sp = g ? ARQU.v(s.kS) : a.e === 't' ? 5.400 : 3.900 + sd * 1.700; const ad = this.sp.k === 'penal' && g ? { quieto: 0, izq: -1, der: 1 }[this.sp.v] ?? (chance(.5) ? 1 : -1) : 0;
      for (const [t, x, y, z, v] of P) {
        if (t >= best.t) break; if (y < 0) break; const [ax, ay] = this.posA(a, t), d = Math.hypot(x - ax, y - ay), mov = d - (g ? .75 : .62);
        if (g) { if (y > 7.500 && v > 13) continue; let al = (g && ad ? (Math.sign(x - ax) === ad ? .78 : -.8) : 0) + sp * Math.max(0, t - r); if (z > 1.800) al -= (z - 1.800) * 1.100; al = Math.min(al, ARQU.m(s.kS) - Math.max(0, z - 1.800) * .4); if (mov <= al && z < 2.620) { best = { r: 'atajado', t, a, x, y, z, fuerte: v > (this.sp.clima === 'lluvia' ? 14.500 : 17) && al - mov < .6 }; break; } continue; }
        if (a.e === 'd') { /* le pega en el cuerpo, o ya reaccionó y llega estirando la pierna. Antes de reaccionar no corta nada que no lo toque */
          const c = this.cuerpo(a, z, t); if (t > .04 && d <= c) { best = { r: v > 12 ? 'bloqueado' : 'robada', t, a, x, y, z }; break; } if (a.barr || z > 2.150 || t <= r) continue;
          const al = (c || .15) + (this.alto ? 0 : Math.min(.24, (t - r) * 2.400)) + sp * (t - r) * (z > 1 ? .75 : 1); if (d <= (v > 18 ? Math.min(al, .95) : al)) { best = { r: v > 16 ? 'bloqueado' : 'robada', t, a, x, y, z, v }; break; } continue;
        }
        if (t < .08 || z > 2.350 || v > 18 && mov > .25 || z > 1 && z < 1.350) continue; if (mov <= sp * Math.max(0, t - r) && t >= .25) { best = { r: 'recibe', t, a, x, y, z, v }; break; }
      }
    }
    if (best.r === 'recibe' && best.a.fs) best.r = 'offside'; if (best.r === 'recibe') {
      const dg = Math.hypot(best.x, best.y), lim = s.k === 'pase' && b0.y - best.y > 4 ? 13.500 : 23, cerca = this.at.filter(d => d.e === 'd' && Math.hypot(d.x - best.x, d.y - best.y) < 2.300).length, cabz = best.z > 1.350;
      if (dg < lim && best.y > .3) { const p = clamp(.76 - dg * .02 - cerca * .13 + (s.tm - s.riv) / 90 - (cabz ? .25 : 0) - Math.max(0, Math.abs(best.x) - 7) * .03, .06, .72); best.sig = { gol: chance(p), x: (chance(.5) ? 1 : -1) * rnd(2.200, 3.200), z: rnd(.3, 1.900), cabz }; }
      else best.avanza = b0.y - best.y > 4;
    }
    return best;
  }
  desenlace() {
    const r = this.res, s0 = this.sp; let o = { r: r.r, d: Math.hypot(this.pel0.x, this.pel0.y), prec: this.prec }; const R = r.r === 'atajado' && r.reb; if (R) { o.reb = R.mio ? R.gol ? 'gol' : 'tiro' : 'desp'; if (R.gol) { o.r = R.q === 'yo' ? 'gol' : 'asist'; o.d = R.d; } }
    if (r.r === 'recibe') { if (r.sig) o.r = r.sig.gol ? 'asist' : 'ocasion'; else o.r = r.avanza ? 'pase' : 'paseSeguro'; } if (r.r === 'nadie') o.r = 'perdida';
    const M = { gol: r.palo ? '¡Palo y adentro!' : '¡GOOOL!', asist: '¡GOL! Asistencia tuya', atajado: r.fuerte ? 'Manotazo al córner' : 'Atajó el arquero', palo: '¡Al palo!', afuera: Math.abs(r.x || 0) < 5 && (r.z || 0) < 4 ? 'Apenas afuera' : 'Afuera', bloqueado: 'La bloquearon', robada: 'La cortaron', ocasion: 'Lo dejaste solo y lo erró', pase: '¡Gran pase! Sigue la jugada', paseSeguro: 'Pase al pie', offside: 'Offside', perdida: 'Se perdió sola' };
    if (s0.k === 'penal' && o.r === 'gol' && this.alta && Math.abs(r.x) < 1.800) { o.pic = 1; M.gol = '¡La picó!'; } { const w = s0.viento; if (r.r === 'afuera' && w?.k >= 24 && r.x * w.x > 0 && Math.abs(w.x) > Math.abs(w.y) * .7 && Math.abs(r.x) > POSTE && Math.abs(r.x) < POSTE + 1.600) M.afuera = 'Se la llevó el viento'; else if (r.r === 'afuera' && this.red0 !== undefined) M.afuera = r.z > TRAV ? 'Se quedó en el techo de la red' : 'Red, pero del lado de afuera'; } if (o.r === 'gol' && !R) { if (s0.k === 'chilena') M.gol = '¡DE CHILENA!'; if (s0.k === 'taco') M.gol = '¡DE TACO!'; if (s0.k === 'volea') M.gol = '¡QUÉ VOLEA!'; this.lema = M.gol; }
    this.msg = R ? { gol: '¡GOL de rebote!', tiro: R.q === 'yo' ? 'Rebote… ¡y afuera!' : 'Rebote… ¡y la tiró afuera!', desp: 'La sacó la defensa' }[o.reb] : M[o.r]; this.bueno = ['gol', 'asist', 'pase', 'ocasion'].includes(o.r); if (o.r === 'gol' || o.r === 'asist') { SND.gol(); this.confeti(); } else if (o.r === 'palo') { SND.palo(); SND.uh(); } else if (['atajado', 'ocasion', 'afuera'].includes(o.r)) SND.uh(); else if (o.r === 'pase') SND.aplauso(.6); else if (o.r === 'offside') SND.pito(2); if (o.r === 'atajado' && !R) SND.manos(); else if (o.r === 'bloqueado') SND.kick(.3); return o;
  }
  cierre() { if (!this.cd) this.fin(this.sal); }
  confeti() { if (this.calmo) return; const k = this.sp.kit; for (let i = 0; i < 90; i++)this.part.push({ x: Math.random() * this.W, y: -Math.random() * this.H * .5, vx: rnd(-30, 30), vy: rnd(90, 220), c: '#' + k[1 + (i % 2)], r: rnd(3, 7), a: rnd(6) }); }

  /* ---------- gambeta ---------- */
  /* Encarar: llevás la pelota con el dedo desde la mitad de la cancha hasta el área. Los rivales salen a cortarte y se tiran */
  armarGambeta() {
    const d = this.sp.d, n = d > .62 ? 4 : 3; this.objetivo = 'Encará hasta la línea verde'; this.fase = 'gamb'; this.mx = rnd(-7, 7); this.my = 45; this.vx = 0; this.vy = -3; this.hx = 0; this.hy = -1; this.df = [];
    for (let i = 0; i < n; i++) this.df.push({ e: 'd', x: clamp(this.mx * .5 + rnd(-5.500, 5.500), -11, 11), y: 36 - i * 15 / (n - 1) + rnd(-1, 1), vx: 0, vy: 0, n: [5, 2, 6, 3][i], st: 'va', t: 0, en: 0 }); this.arq0 = { e: 'g', n: 1 }; if (this.sp.fig?.pos === 'DEF') this.df[1].fig = this.sp.fig; this.varia(); /* con el primero y con el último se define uno a uno */ if (!this.sp.ej) for (const a of [this.df[0], this.df[this.df.length - 1]]) if (a) a.uno = 1; this.camGamb();
  }
  varia() { const V = VARI.de(this.sp); if (V?.m) { V.m(this); this.objetivo = V.n; } }
  camGamb() { this.arriba(this.mx * .75, this.my - 7, 0, -1, 24, 28); }
  /* Tu jugador corre hacia el dedo (o con las flechas) */
  mueve(d, fin) {
    const s = this.sp; let dx = 0, dy = -1, k = .78; if (this.fz && !fin) { const g = this.suelo(this.fz.x, this.fz.y); dx = g.x - this.mx; dy = g.y - this.my; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; k = clamp(l / 2.200, 0, 1); } else if (this.kt > this.t && !fin) { dx = this.kx * .8; dy = -.6; k = 1; }
    if (this.per) k = 0; const vm = 6.500 + s.q * 1.500, ax = dx * k * vm - this.vx, ay = dy * k * vm - this.vy, al = Math.hypot(ax, ay), am = (15 + s.q * 7) * d, ak = al > am ? am / al : 1; this.vx += ax * ak; this.vy += ay * ak; this.mx = clamp(this.mx + this.vx * d, -31, 31); this.my = Math.min(50, this.my + this.vy * d); const v = Math.hypot(this.vx, this.vy); if (v > .5) { const q = 1 - Math.exp(-d * 14); this.hx += (this.vx / v - this.hx) * q; this.hy += (this.vy / v - this.hy) * q; } return v;
  }
  /* Un cuadro de la corrida */
  corre(d) {
    const s = this.sp, fin = this.llego || this.per, v = this.mueve(d, fin);
    for (const a of this.df) {
      const ex = this.mx - a.x, ey = this.my - a.y, di = Math.hypot(ex, ey), pas = this.my < a.y - .8; a.t -= d; if (a.uno && !a.u1 && !fin && !this.tcam && a.st === 'va' && di < 6.300 && ey > 2.200 && Math.abs(ex) < 4.600 && this.my > 18.500 && !this.df.some(q => q !== a && q.st === 'barre' && Math.hypot(q.x - this.mx, q.y - this.my) < 4)) return this.encaraU(a); let tx = 0, ty = 0, vd = 4.500 + s.d * 1.500 + (a.fig ? .45 * a.fig.f : 0), ac = 9 + s.d * 5; a.en = Math.max(0, a.en - d);
      if (fin) { a.vx *= 1 - 4 * d; a.vy *= 1 - 4 * d; a.x += a.vx * d; a.y += a.vy * d; continue; }
      if (a.st === 'barre') { if (a.t <= 0) { a.st = 'cae'; a.t = 1.150; if (!a.ole) { a.ole = 1; this.pasados = (this.pasados || 0) + 1; this.ole = this.t; } } }
      else if (a.st === 'cae') { a.vx *= 1 - 6 * d; a.vy *= 1 - 6 * d; if (a.t <= 0) { a.st = 'va'; a.en = .8; } }
      else {
        const T = Math.min(.75, di / (vd + 5)) * (.45 + s.d * .45), px = this.mx + this.vx * T - a.x, py = this.my + this.vy * T - a.y, l = Math.hypot(px, py) || 1; if (pas) vd *= .86; if (di < 13 || pas) { tx = px / l * vd; ty = py / l * vd; if (!pas && di > 4) ty *= .55; } else tx = clamp(this.mx - a.x, -1, 1) * 1.600;
        const bx = tx - a.vx, by = ty - a.vy, bl = Math.hypot(bx, by), m = ac * d, q = bl > m ? m / bl : 1; a.vx += bx * q; a.vy += by * q;
        if (di < 2.700 && !pas && !a.en) { const ux = ex + this.vx * .2, uy = ey + this.vy * .2, ul = Math.hypot(ux, uy) || 1; a.st = 'barre'; a.t = .4; a.vx = ux / ul * 7.800; a.vy = uy / ul * 7.800; a.ux = ux / ul; a.uy = uy / ul; }
      }
      a.x += a.vx * d; a.y += a.vy * d; const d2 = Math.hypot(this.mx - a.x, this.my - a.y); if (a.st !== 'cae' && d2 < (a.st === 'barre' ? .82 : .72)) { this.per = this.t; this.msg = 'Te la sacaron'; this.bueno = 0; SND.kick(.3); SND.uh(); }
    }
    if (!fin && !this.per) { if (this.my <= 17) { this.llego = this.t; this.msg = '¡Llegaste al área!'; this.bueno = 1; SND.aplauso(.7); } else if (this.t > 14 + (this.tu || 0)) { this.per = this.t; this.msg = 'Te cerraron el paso'; this.bueno = 0; SND.uh(); } }
    const paso = Math.floor(this.t * 2.600); if (paso !== this.tp && v > 2 && !this.per) { this.tp = paso; SND.bote(.15); }
    if (this.per && this.t - this.per > this.dura3(1.300)) return this.fin({ r: 'gambetaMal' }); if (this.llego && this.t - this.llego > .9) return this.fin({ r: 'gambeta', am: this.amL }); this.camGamb();
  }
  /* ---------- dos contra uno ---------- */
  /* Salís de contra con un compañero al lado y un solo defensor. Se la das cuando el tipo te sale, o te la jugás solo */
  armarDos() {
    const s = this.sp, sd = chance(.5) ? 1 : -1; this.objetivo = 'Dos contra uno: ¿la das o seguís?'; this.fase = 'gamb'; this.sd = sd; this.mx = -sd * rnd(3.500, 6); this.my = 45; this.vx = 0; this.vy = -4; this.hx = 0; this.hy = -1; this.arq0 = { e: 'g', n: 1 };
    this.df = [{ e: 'd', x: rnd(-1.500, 1.500), y: 34, vx: 0, vy: -5, n: 2, st: 'va', t: 0, en: 0, fig: s.fig?.pos === 'DEF' ? s.fig : undefined }]; if (s.d > .5 || s.mas) this.df.push({ e: 'd', x: -sd * 8, y: 54, vx: 0, vy: -3, n: 6, st: 'va', t: 0, en: 0, cola: 1 });
    this.mate = { e: 't', x: sd * rnd(4.500, 6.500), y: 45.500, vx: 0, vy: -4, n: 7, ap: chance(.35) ? rnd(1.500, 3) : -rnd(.3, 1) }; this.varia(); this.camGamb();
  }
  /* El pase se pide con el botón o tocando al compañero */
  lugarPase() { const r = Math.min(54, this.W * .125); return { x: this.W - r - 20, y: this.H - r - 24, r }; }
  enPase(x, y) { const b = this.lugarPase(), m = this.pr(this.mate.x, this.mate.y); return !this.ps && !this.per && !this.llego && (Math.hypot(x - b.x, y - b.y) < b.r + 10 || Math.hypot(x - m.x, y - m.y) < 38); }
  botonPase() { if (this.ps || this.per || this.llego) return; const c = this.c, b = this.lugarPase(), m = this.pr(this.mate.x, this.mate.y); c.strokeStyle = 'rgba(255,224,74,.95)'; c.lineWidth = 2.500; c.beginPath(); c.arc(m.x, m.y, m.s * 1.250, 0, 7); c.stroke(); c.fillStyle = '#ffe04a'; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#14161a'; c.font = `900 ${b.r * .42}px Big Shoulders, Impact, Arial`; c.textAlign = 'center'; c.fillText('PASE', b.x, b.y + b.r * (PC ? 0 : .15)); if (PC) { c.font = `800 ${b.r * .27}px Figtree, Arial, sans-serif`; c.fillText('Espacio', b.x, b.y + b.r * .38); } }
  pasa() {
    if (this.ps || this.per || this.llego || this.t < .3) return; const s = this.sp, m = this.mate, x0 = this.mx + this.hx * .7, y0 = this.my + this.hy * .7, V = 15.500; let T = .5; for (let i = 0; i < 4; i++) T = Math.max(.18, Math.hypot(m.x + m.vx * T - x0, m.y + m.vy * T - y0) / V); const er = gauss(0, .25 + (1 - s.q) * .7), x1 = m.x + m.vx * T + er * .5, y1 = m.y + m.vy * T + er;
    /* offside: más adelante que la pelota y que el anteúltimo; el arquero cuenta como uno */
    const off = m.y < Math.min(y0, ...this.df.filter(d => !d.cola).map(d => d.y)) - .2; let co = null; for (const d of this.df) { if (d.st === 'cae') continue; const v = 3.700 + s.d * 1.900 + (d.fig ? .6 * d.fig.f : 0), re = d.st === 'barre' ? .5 : .3 - s.d * .1; for (let t = .06; t < T; t += .03) { const bx = lerp(x0, x1, t / T), by = lerp(y0, y1, t / T); if (Math.hypot(bx - d.x - d.vx * Math.min(t, re) * .6, by - d.y - d.vy * Math.min(t, re) * .6) < .55 + v * Math.max(0, t - re)) { if (!co || t < co.t) co = { t, d }; break; } } }
    this.ps = { t: this.t, T: co ? co.t : T, T0: T, x0, y0, x1, y1, co, off: off && !co }; this.fz = null; SND.kick(.45); vib(18);
  }
  correDos(d) {
    const s = this.sp, m = this.mate, p = this.ps, fin = this.llego || this.per; this.mueve(d, fin || !!p); if (p && !this.per) { this.vx *= 1 - 1.500 * d; this.vy *= 1 - 1.500 * d; }
    /* el compañero acompaña la línea de la pelota; algunos se apuran y quedan adelantados */
    if (!p || !p.rem) { const ty = p ? m.y - 6 : Math.max(12, this.my - m.ap), tx = p ? p.x1 : this.sd * (this.my < 28 ? 4.600 : 6), ax = clamp((tx - m.x) * 2, -3, 3) - m.vx, ay = clamp((ty - m.y) * 2.500, -7.900, -2.500) - m.vy, k = 1 - Math.exp(-d * 5); m.vx += ax * k; m.vy += ay * k; if (fin) { m.vx *= 1 - 3 * d; m.vy *= 1 - 3 * d; } m.x += m.vx * d; m.y += m.vy * d; }
    for (const a of this.df) {
      a.t -= d; const ex = this.mx - a.x, ey = this.my - a.y, di = Math.hypot(ex, ey), f = a.fig ? .45 * a.fig.f : 0; let tx, ty, vm = 4.700 + s.d * 1.600 + f; if (fin || p) { a.vx *= 1 - 2.500 * d; a.vy *= 1 - 2.500 * d; if (p && !fin && a.st === 'va') { const q = this.pel; a.vx += clamp(q.x - a.x, -1, 1) * 14 * d; a.vy += clamp(q.y - a.y, -1, 1) * 14 * d; } a.x += a.vx * d; a.y += a.vy * d; continue; }
      if (a.st === 'barre') { if (a.t <= 0) { a.st = 'cae'; a.t = 1.150; this.ole = this.t; } } else if (a.st === 'cae') { a.vx *= 1 - 6 * d; a.vy *= 1 - 6 * d; if (a.t <= 0) a.st = 'va'; }
      else {
        if (a.cola) { tx = this.mx - a.x; ty = this.my + .6 - a.y; vm = 6.600 + s.d * .9; } /* el de adelante retrocede tapando el pase y sale recién cuando lo tenés encima */
        else { const sale = this.my < 25.500 || di < 2.900; vm = sale ? 6 + s.d * 1.300 + f : 7.200; const mx = this.mx + this.vx * .32; tx = lerp(mx, m.x, sale ? .05 : .26) - a.x; ty = (sale ? this.my - 1.100 : Math.max(17.500, this.my - 6.800)) - a.y; }
        const l = Math.hypot(tx, ty) || 1, q = Math.min(1, l / 1.200), bx = tx / l * vm * q - a.vx, by = ty / l * vm * q - a.vy, bl = Math.hypot(bx, by), am = (a.cola ? 12 : 17 + s.d * 7) * d, k = bl > am ? am / bl : 1; a.vx += bx * k; a.vy += by * k;
        if (di < 2.500 && this.my > a.y - .5 && !a.cola) { const ux = ex + this.vx * .26, uy = ey + this.vy * .22, ul = Math.hypot(ux, uy) || 1; a.st = 'barre'; a.t = .4; a.ux = ux / ul; a.uy = uy / ul; a.vx = a.ux * 7.600; a.vy = a.uy * 7.600; }
      }
      a.x += a.vx * d; a.y += a.vy * d; if (a.st !== 'cae' && Math.hypot(this.mx - a.x, this.my - a.y) < (a.st === 'barre' ? .82 : .7)) { this.per = this.t; this.msg = 'Te la sacaron'; this.bueno = 0; this.rf = { r: 'robada' }; SND.kick(.3); SND.uh(); }
    }
    if (p && !this.per) {
      const u = this.t - p.t; if (!p.rem) { const k = Math.min(1, u / p.T0); this.pel = { x: lerp(p.x0, p.x1, k), y: lerp(p.y0, p.y1, k), z: .11 }; if (u >= p.T) { if (p.co) { this.per = this.t; this.msg = 'La cortó el defensor'; this.bueno = 0; this.rf = { r: 'robada' }; SND.kick(.3); SND.uh(); } else if (p.off) { this.per = this.t; this.msg = 'Offside'; this.bueno = 0; this.rf = { r: 'offside' }; SND.pito(2); } else { p.rem = this.t; p.lejos = m.y > 27; } } }
      else if (p.lejos) { m.y -= 5 * d; this.pel = { x: m.x, y: m.y - .8, z: .11 }; if (!this.llego) { this.llego = this.t; this.msg = 'Muy pronto: se acomodó la defensa'; this.bueno = 0; this.rf = { r: 'paseSeguro' }; } }
      else { /* la recibe, la acomoda y define */
        const c = this.t - p.rem, tq = .75; if (c < tq) { m.y -= 6.200 * d * (m.y > 9 ? 1 : .3); m.x += (0 - m.x) * d * .5; this.pel = { x: m.x, y: m.y - .8, z: .11 }; } else {
          if (!p.f) { const cer = Math.min(...this.df.map(a => Math.hypot(a.x - m.x, a.y - m.y))), pr = clamp(.5 + (s.tm - s.riv) / 90 - Math.max(0, m.y - 14) * .012 + clamp((cer - 2.500) * .1, -.15, .3) - (s.kS - .5) * .25, .2, .88), g = chance(pr), sd = chance(.5) ? 1 : -1, b = { ...this.pel }; p.g = g; m.pat = 1; p.T2 = clamp(Math.hypot(b.x, b.y) / 23, .3, 1); p.f = FIS.hacia(b, { x: sd * (g ? rnd(2.200, 3.100) : rnd(4.200, 5.600)), y: 0, z: rnd(.3, 1.700) }, p.T2, [0, 0, 0], this.suelo3()); SND.kick(.8); this.golpe?.(.03, .2, .03, 25); }
          const w = c - tq, q = FIS.en(p.f.P, w); this.pel = { x: q[1], y: q[2], z: q[3] }; if (w >= p.T2 && !this.llego) { this.llego = this.t; this.rf = { r: p.g ? 'asist' : 'ocasion', prec: .1 }; this.msg = p.g ? '¡GOL! Asistencia tuya' : 'Lo dejaste solo y lo erró'; this.bueno = 1; if (p.g) { SND.red(); SND.gol(); if (!this.p3) this.confeti(); const E = this.p3?.est; if (E) { E.alienta(this.p3.local ? 1 : .35); E.fiesta(this.p3.local); } this.golpe?.(.05, .5, .05, [40, 60, 90]); } else SND.uh(); } }
      }
    }
    if (!p && !fin && !this.per) { if (this.my <= 17) { this.llego = this.t; const ab = Math.abs(this.mx) > 11; this.msg = ab ? 'Te abriste: hay que tirar el centro' : '¡Te cortaste solo!'; this.bueno = 1; this.rf = { r: 'gambeta', ab }; SND.aplauso(.7); } else if (this.t > 12) { this.per = this.t; this.msg = 'Te alcanzaron'; this.bueno = 0; this.rf = { r: 'robada' }; SND.uh(); } }
    const paso = Math.floor(this.t * 2.600); if (paso !== this.tp && !p && !this.per) { this.tp = paso; SND.bote(.15); }
    if (this.per && this.t - this.per > this.dura3(1.300) || this.llego && this.t - this.llego > (this.rf.r === 'asist' ? 2 : this.rf.r === 'gambeta' ? .9 : 1.300)) return this.fin(this.rf); this.camDos();
  }
  camDos() { const p = this.ps, f = p ? Math.min(1, (this.t - p.t) / .8) : 0, x = lerp((this.mx + this.mate.x) / 2, this.pel.x * .7, f), y = lerp(this.my, this.pel.y + 2, f); this.arriba(x * .7, Math.max(y - 7, 9), 0, -1, 24, 28); }
  /* El quite está en js/quite.js */
  /* Si hubo una caída de cerca (vo3, en 3D) se queda un rato más; un toque la corta */
  dura3(s) { return this.vo3 ? this.vo3.fin ? 0 : 1.850 : s; }
  /* ---------- atajada ---------- */
  /* La cámara va detrás del arquero y lo acompaña un poco hacia los costados, así entra todo el arco y él se ve grande */
  camAt() {
    /* De lejos y con zoom: así el que patea se ve grande y la pelota pasa por arriba del travesaño, nunca tapada. Se abre y gira para que entren el arco y la pelota */
    const W = this.W, H = this.H, p = W < H, D = p ? 14 : 13, h = p ? 8.800 : 5.700, x = (this.gl?.x || 0) * .12, u = this.t - (this.Td ?? 9), b = this.pel, c0 = u < 0 || this.suelta ? 1 : Math.max(0, 1 - u / Math.max(.3, this.Tv < 5 ? this.Tv * .75 : .5)), A = (px, py) => Math.atan2(px - x, py + D), m = p ? .02 : .05;
    let a = A(-3.900, 0), z = A(3.900, 0); if (b && c0 > 0 && !this.sal) { const q = A(b.x, Math.max(0, b.y)) * c0, e = .05 * c0; a = Math.min(a, q - e); z = Math.max(z, q + e); } const q = this.enc ||= [a, z], k = 1 - Math.exp(-(this.dt || .016) * (this.t < .1 ? 60 : 9)); q[0] += (a - q[0]) * k; q[1] += (z - q[1]) * k;
    const y = (q[0] + q[1]) / 2, s = (q[1] - q[0]) / 2 + m, pit = p ? .42 : .235; this.camara(x, -D, h, x + Math.sin(y), -D + Math.cos(y), pit); this.cam.f = Math.min(W / 2 / Math.tan(s), H * (p ? .9 : 1.720)); this.cam.cy = H * (p ? .68 : .52);
  }
  /* Las atajadas están en js/arco.js */

  paso(d) {
    for (const p of this.part) { p.x += p.vx * d; p.y += p.vy * d; p.a += d * 5; }
    if (this.fase === 'apunta' || this.fase === 'toque') this.llega();
    if (this.fase === 'toque' && this.gest) { if (this.falta() <= 0) this.patear(0, 0, 0); }
    else if (this.fase === 'toque' && this.anillo() <= .3) { this.patear(0, this.sinPunto ? 0 : .1, .75); this.punto = null; this.aviso1 = { t: this.t, s: 'Se te pasó el momento: salió como pudo' }; }
    if (this.fase === 'vuela') {
      this.pel0 ||= { ...this.pel }; const tt = this.t - this.t0, r = this.res, pon = q => { this.pel = { x: q[1], y: q[2], z: q[3] }; this.giro = [q[5], q[6], q[7]]; };
      if (tt >= r.t && !this.hechos) { this.hechos = true; if (r.sig) { this.t1 = this.t; } else if (r.reb) { SND.manos(); if (!this.rep) { SND.uh(); this.msg = '¡Rebote!'; this.bueno = 1; } } else { this.sal = this.desenlace(); this.t2 = this.t; } }
      if (r.reb && tt >= r.t) { const u = tt - r.t - r.reb.u; if (u < 0) pon(FIS.en(this.P2, tt - r.t)); else { if (!this.k2) { this.k2 = 1; SND.kick(.75); } pon(FIS.en(this.P3, u)); if (u >= r.reb.T && !this.sal) { this.sal = this.desenlace(); this.t2 = this.t; } } }
      else if (tt < r.t || !r.a) pon(FIS.en(this.P, tt)); else if (!this.P2) { this.pel = { x: r.x, y: r.y, z: r.z }; this.giro = [0, 0, 0]; }
      else { const u = tt - r.t - (r.sig ? .26 : 0); pon(FIS.en(this.P2, Math.max(0, u))); if (r.sig) { if (u < 0) this.giro = [0, 0, 0]; else if (!this.k2) { this.k2 = 1; SND.kick(r.sig.cabz ? .25 : .7); } if (u >= r.sig.T && !this.sal) { this.sal = this.desenlace(); this.t2 = this.t; } } }
      { const z = this.pel.z, o = this.zz, dz = o ? z - o[0] : 0; if (o && o[1] < 0 && dz >= 0 && z < .4 && -o[1] / d > 1.300) SND.bote(clamp(-o[1] / d / 9, .1, 1)); this.zz = [z, dz]; }
      if (r.palo && tt >= r.palo.t && !this.sPalo) { this.sPalo = 1; SND.palo(); this.p3?.est.redes[0].sacude(); } if (this.red0 !== undefined && tt >= this.red0 && !this.sRed && (!r.a || r.sig || r.reb)) { this.sRed = 1; SND.red(); }
      if (this.sal && this.t - this.t2 > (this.bueno ? 1.900 : 1.350)) this.cierre();
    }
    if (this.fase === 'qte') { this.pasoQ(d); if (!this.vivo) return; } if (this.fase === 'uno') { this.pasoU(d); return; }
    if (this.fase === 'gamb') { this.mate ? this.correDos(d) : this.corre(d); if (!this.vivo) return; }
    if (this.fase.startsWith('quite')) { this.pasoM(d); return; }
    if (this.fase === 'ataja') this.pasoAtaja(d);
  }

  /* ---------- dibujo ---------- */
  dibujar() {
    const c = this.c, W = this.W, H = this.H, n = this.sp.niv, noche = this.sp.noche; const hz = clamp(this.cam.cy - this.cam.f * this.cam.sp / this.cam.cp, -200, H);
    const g = c.createLinearGradient(0, 0, 0, Math.max(40, hz)); noche ? (g.addColorStop(0, '#0b1526'), g.addColorStop(1, '#28405e')) : (g.addColorStop(0, '#5fa9dc'), g.addColorStop(1, '#d6ebf2')); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = noche ? '#1f5a2c' : '#3f8a3a'; c.fillRect(0, Math.max(0, hz), W, H); this.fondo(n, noche);
    const A = noche ? '#2b7a3b' : '#4c9a45', B = noche ? '#256e34' : '#438d3d', seca = n >= 4; for (let i = 0; i < 12; i++) this.poli([[-36, i * 5.500], [36, i * 5.500], [36, i * 5.500 + 5.500], [-36, i * 5.500 + 5.500]], seca && i % 3 === 1 ? (noche ? '#4d6a35' : '#7d934a') : i % 2 ? A : B);
    if (seca) { this.poli([[-4.500, 0], [4.500, 0], [3, 4.500], [-3, 5]], noche ? '#6a5a3c' : '#a98a5b'); }
    const L = (p, w = 2) => this.poli(p, 'rgba(255,255,255,.82)', w); L([[-34, 0], [34, 0]], 3); L([[-20.150, 0], [-20.150, 16.500], [20.150, 16.500], [20.150, 0]]); L([[-9.160, 0], [-9.160, 5.500], [9.160, 5.500], [9.160, 0]]); L([[-34, 0], [-34, 52]]); L([[34, 0], [34, 52]]); L([[-34, 52.500], [34, 52.500]]);
    L(Array.from({ length: 13 }, (_, i) => { const a = lerp(.645, Math.PI - .645, i / 12); return [Math.cos(a) * 9.150, 11 + Math.sin(a) * 9.150]; })); { const p = this.pr(0, 11); if (p.z > .5) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(p.x, p.y, p.s * .13, p.s * .06, 0, 0, 7); c.fill(); } }
    if (this.fase === 'ataja') { this.dibAtajada(); this.hud(); return; }
    this.arco(); this.marcaOff(); const D = this.lista(); if (this.fase === 'apunta' || this.fase === 'toque') for (const a of this.at) if (a.e === 't' && (a.vx || a.vy)) { this.rumbo(a); }
    if (this.drag && !this.mod) this.flecha(); D.push({ bal: 1, x: this.pel.x, y: this.pel.y }); D.map(d => ({ ...d, z: this.cs(d.x, d.y, 0)[2] })).sort((a, b) => b.z - a.z).forEach(d => d.z > .8 && (d.bal ? this.pelota() : this.jug(d)));
    this.hud();
  }
  lista() {
    if (this.fase === 'qte') return this.listaQ(); if (this.fase === 'uno') return this.listaU(); const D = [];
    if (this.fase === 'gamb') {
      if (this.mate) { const m = this.mate; D.push({ id: m, x: m.x, y: m.y, k: this.sp.kit, n: m.n, run: 1, tm: 1, st: 'va', pat: m.pat }); }
      for (const a of this.df) D.push({ id: a, x: a.x, y: a.y, k: this.sp.rk, n: a.n, run: a.st === 'va', frente: 1, caido: a.st === 'va' ? 0 : a.st === 'barre' ? .75 : .9, st: a.st, ux: a.ux, uy: a.uy }); D.push({ id: this.arq0, x: this.mx * .12, y: .9, k: this.sp.gk, n: 1, gk: 1, frente: 1 }); D.push({ id: 'yo', x: this.mx, y: this.my, k: this.sp.kit, n: this.sp.num, run: !this.per, yo: 1 });
      if (this.ps) { /* la pelota ya salió: la lleva el pase */ } else if (this.per) { this.pp ||= { x: this.pel.x, y: this.pel.y }; const u = this.t - this.per; this.pel = { x: this.pp.x - this.hy * u * (3 - u), y: this.pp.y + this.hx * u * (3 - u), z: .11 }; } else { const o = .85 + .5 * Math.abs(Math.sin(this.t * 8)); this.pel = { x: this.mx + this.hx * o, y: this.my + this.hy * o, z: .11 }; const q = this.pelV, u = q ? (this.t - q.t) / .35 : 1; /* al salir de un uno a uno la pelota sigue desde donde quedó */ if (u < 1) { this.pel.x = lerp(this.mx + q.x, this.pel.x, u); this.pel.y = lerp(this.my + q.y, this.pel.y, u); } }
    }
    else if (this.fase.startsWith('quite')) return this.listaM();
    else {
      const vu = this.fase === 'vuela', tt = vu ? (this.t - this.t0) : 0, r = this.res;
      for (const a of this.at) { let [x, y] = vu ? this.posA(a, Math.min(tt, r.t)) : [a.x, a.y], dive = 0, salto = 0; if (vu && r.a === a) { const k = clamp((tt - .15) / Math.max(.15, r.t - .15), 0, 1); x = lerp(a.x, r.x - (a.e === 'g' ? Math.sign(r.x - a.x) * .8 : 0), k); y = lerp(a.y, Math.max(.3, r.y), k); if (a.e === 'g') dive = clamp((r.x - a.x) / 1.600, -1, 1) * k; if (r.z > 1.700) salto = Math.sin(k * Math.PI * .5) * .4; } else if (vu && a.e === 'g') { const f = FIS.en(this.P, r.t), k = clamp((tt - .25) / Math.max(.2, r.t - .2), 0, 1), go = r.r === 'gol' || r.r === 'palo'; const ox = r.sig ? 0 : f[1]; const dd = clamp(ox - a.x, -2.300, 2.300); x += go ? dd * k : clamp(dd, -.6, .6) * k; if (go) dive = clamp(dd / 1.500, -1, 1) * k; } else if (vu && a.barr) salto = this.salta(tt); { const w = vu && r.reb && tt >= r.t && this.va(a, tt); if (w) [x, y] = w; } D.push({ id: a, x, y, a, k: a.e === 't' ? this.sp.kit : a.e === 'g' ? this.sp.gk : this.sp.rk, n: a.n, run: vu && !a.barr && a.e !== 'g', dive, salto, frente: a.e !== 't', tm: a.e === 't', gk: a.e === 'g' }); }
      const wy = vu && r.reb && tt >= r.t && this.va('yo', tt); if (wy) D.push({ id: 'yo', x: wy[0], y: wy[1], k: this.sp.kit, n: this.sp.num, yo: 1, run: !this.sal, fest: this.bueno && this.sal }); else if (!vu || tt < .5) D.push({ id: 'yo', x: this.yo.x, y: this.yo.y, k: this.sp.kit, n: this.sp.num, yo: 1, pat: vu ? tt * 6 : 0 }); else D.push({ id: 'yo', x: this.yo.x, y: this.yo.y, k: this.sp.kit, n: this.sp.num, yo: 1, fest: this.bueno && this.sal });
    }
    return D;
  }
  fondo(n, noche) {
    const c = this.c, k = this.sp.lk || this.sp.kit;
    if (this.fase === 'ataja') { /* desde el arco propio se ve la cabecera de enfrente */
      const al = n <= 1 ? 24 : n === 2 ? 17 : n === 3 ? 11 : 3; this.poli([[-90, 66, 0], [90, 66, 0], [90, 80, al], [-90, 80, al]], n <= 3 ? (noche ? '#1a2130' : '#59616b') : noche ? '#9aa3a0' : '#eef0e8');
      if (n <= 3) for (const [x, u, v, w] of this.gente) { const p = this.pr(x * 1.400, 66 + 14 * u, al * u + .8 + (this.bueno && this.sal ? Math.abs(Math.sin(this.t * 9 + w)) : 0)); c.fillStyle = v < .45 ? '#' + k[1] : v < .8 ? '#' + k[2] : '#d9a681'; c.fillRect(p.x, p.y, 3, 4); }
      else for (const [x, u, v] of this.gente.slice(0, 26)) { const p = this.pr(x * 2.200, 84, 0), h = p.s * (9 + v * 9); c.fillStyle = noche ? '#12241c' : `rgb(${60 + v * 30},${105 + u * 30},62)`; c.beginPath(); c.ellipse(p.x, p.y - h * .5, h * .42, h * .5, 0, 0, 7); c.fill(); }
      return;
    }
    if (n <= 3) { const al = n === 1 ? 13 : n === 2 ? 9 : 5; this.poli([[-60, -9, 0], [60, -9, 0], [60, -22, al], [-60, -22, al]], noche ? '#1a2130' : '#59616b'); for (const [x, u, v, w] of this.gente) { const y = -9 - 13 * u, z = al * u + .6 + (this.bueno && this.sal ? Math.abs(Math.sin(this.t * 9 + w)) * .5 : 0), p = this.pr(x * 1.300, y, z); if (p.z < 1 || (n === 3 && v > .55)) continue; c.fillStyle = v < .45 ? '#' + k[1] : v < .8 ? '#' + k[2] : '#d9a681'; c.fillRect(p.x, p.y, Math.max(2, p.s * .42), Math.max(2, p.s * .5)); } if (noche) for (const x of [-32, 32]) { const a = this.pr(x, -20, 0), b = this.pr(x, -20, al + 7); c.strokeStyle = '#8b95a5'; c.lineWidth = 3; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); c.fillStyle = '#fffbe0'; c.shadowColor = '#fff6c0'; c.shadowBlur = 24; c.fillRect(b.x - 16, b.y - 8, 32, 12); c.shadowBlur = 0; } }
    else { for (const [x, u, v] of this.gente.slice(0, 26)) { const p = this.pr(x * 2, -24 - u * 14, 0); if (p.z < 1) continue; const h = p.s * (4 + v * 4); c.fillStyle = noche ? '#12241c' : `rgb(${60 + v * 30},${105 + u * 30},62)`; c.beginPath(); c.ellipse(p.x, p.y - h * .6, h * .42, h * .55, 0, 0, 7); c.fill(); } this.poli([[-60, -10, 0], [60, -10, 0], [60, -10, 2.600], [-60, -10, 2.600]], noche ? '#9aa3a0' : '#eef0e8'); for (const tx of [-13, 13]) { const p = this.pr(tx, -10, .7); if (p.z < 1) continue; c.fillStyle = '#' + (lumi(k[1]) > 200 ? k[2] : k[1]); c.font = `900 ${p.s * 1.600}px Big Shoulders, Impact, Arial`; c.textAlign = 'center'; c.fillText(this.sp.pared || 'AGUANTE', p.x, p.y, p.s * 16); } for (const [x, , v, w] of this.gente.slice(30, 90)) { const q = this.pr(x, -8, 0); if (q.z < 1) continue; c.fillStyle = v < .5 ? '#' + k[1] : '#' + k[2]; c.fillRect(q.x, q.y - q.s * 1.500 - (this.bueno && this.sal ? Math.abs(Math.sin(this.t * 9 + w)) * q.s * .4 : 0), q.s * .5, q.s * .9); c.fillStyle = '#c98f68'; c.beginPath(); c.arc(q.x + q.s * .25, q.y - q.s * 1.650, q.s * .17, 0, 7); c.fill(); } }
    if (n <= 3) { const T = ['YERBA LA PORFIADA', 'FERNET COMPADRITO', 'BOTINES TOPEROL', 'ALFAJORES DOÑA COCA']; for (let i = 0; i < 4; i++) { const x = -26 + i * 13; this.poli([[x, -4, 0], [x + 12.600, -4, 0], [x + 12.600, -4, .95], [x, -4, .95]], ['#f4f5f0', '#14161a', '#c62a26', '#1f4fa8'][i]); const p = this.pr(x + 6.300, -4, .26); if (p.z > 1 && Math.abs(this.cam.fx) < .35) { c.fillStyle = i ? '#fff' : '#14161a'; c.font = `800 ${p.s * .72}px Figtree, Arial, sans-serif`; c.textAlign = 'center'; c.fillText(T[i], p.x, p.y, p.s * 12); } } }
  }
  arco(front) { const P = POSTE, T = TRAV, c = 'rgba(255,255,255,.34)'; for (let i = 0; i <= 12; i++) { const x = -P + i * P / 6; this.poli([[x, 0, T], [x, -1.900, T * .8], [x, -2.100, 0]], c, 1); } for (let i = 0; i <= 5; i++) { const z = i * T / 5; this.poli([[-P, 0, z], [-P, -2, z * .82], [P, -2, z * .82], [P, 0, z]], c, 1); } const w = Math.max(3, this.pr(0, 0, 1).s * .12); this.poli([[-P, 0, 0], [-P, 0, T], [P, 0, T], [P, 0, 0]], '#fff', w); }
  /* Jugador visto derecho desde arriba: hombros con la camiseta, cabeza y botines */
  jugA(d) {
    const c = this.c, p = this.pr(d.x, d.y, 0), s = p.s * 1.900, [t, A, B] = d.k, u = this.pr(d.x, d.y - 1, 0), skin = d.yo ? this.sp.piel : ['#e3b18c', '#c98f68', '#9a6440', '#efc5a4'][d.n % 4], ph = d.run ? Math.sin(this.t * 11 + d.n) * .2 : 0; c.save(); c.translate(p.x, p.y); c.rotate(Math.atan2(u.y - p.y, u.x - p.x) + Math.PI / 2 + (d.frente ? Math.PI : 0) + (d.lean || 0) * .4);
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(s * .12, s * .1, s * .36, s * .26, 0, 0, 7); c.fill(); if (d.yo || d.tm) { c.strokeStyle = d.yo ? '#fff' : 'rgba(255,255,255,.55)'; c.lineWidth = d.yo ? 2 : 1.300; c.beginPath(); c.arc(0, 0, s * .58, 0, 7); c.stroke(); }
    const la = d.caido ? .55 : 0; c.fillStyle = '#15171c'; for (const o of [-1, 1]) { c.beginPath(); c.ellipse(o * s * .11, -s * (.12 + o * ph + la), s * .07, s * .14, 0, 0, 7); c.fill(); } c.strokeStyle = skin; c.lineCap = 'round'; c.lineWidth = s * .1; for (const o of [-1, 1]) { c.beginPath(); c.moveTo(o * s * .27, 0); c.lineTo(o * s * .34, -s * (.13 - o * ph)); c.stroke(); }
    c.save(); c.beginPath(); c.ellipse(0, 0, s * .31, s * .17, 0, 0, 7); c.clip(); c.fillStyle = '#' + A; c.fillRect(-s, -s, s * 2, s * 2); c.fillStyle = '#' + B; if (t === 'v') for (const x of [-.2, 0, .2]) c.fillRect((x - .045) * s, -s, s * .09, s * 2); else if (t === 'm') c.fillRect(0, -s, s, s * 2); else if (t !== 'l') c.fillRect(-s, -s * .05, s * 2, s * .1); c.restore();
    c.fillStyle = d.yo ? this.sp.pelo : ['#1d1712', '#3a2718', '#0f0f12', '#6b4a2a'][d.n * 7 % 4]; c.beginPath(); c.arc(0, -s * .02, s * .135, 0, 7); c.fill(); c.restore();
  }
  jug(d) {
    if (this.alto) return this.jugA(d);
    const c = this.c, p = this.pr(d.x, d.y, 0), s = p.s, [t, A, B] = d.k, sa = (d.salto || 0) * s; c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(p.x, p.y, s * .42, s * .15, 0, 0, 7); c.fill();
    if (d.yo || d.tm) { c.strokeStyle = d.yo ? '#fff' : 'rgba(255,255,255,.55)'; c.lineWidth = d.yo ? 2.500 : 1.500; c.beginPath(); c.ellipse(p.x, p.y, s * .55, s * .2, 0, 0, 7); c.stroke(); }
    c.save(); c.translate(p.x, p.y - sa); const incl = (d.lean || 0) * .45 + (d.dive || 0) * 1.250 + (d.caido || 0) * 1.450; c.rotate(incl); if (d.dive) c.translate(0, -Math.abs(d.dive) * s * .15);
    const ph = d.run ? this.t * 11 + d.n : 0, an = d.run ? Math.sin(ph) * .26 : .1, skin = d.yo ? this.sp.piel : ['#e3b18c', '#c98f68', '#9a6440', '#efc5a4'][d.n % 4]; c.lineCap = 'round';
    const pierna = (o, k) => { c.strokeStyle = skin; c.lineWidth = s * .13; c.beginPath(); c.moveTo(o * s * .1, -s * .8); c.lineTo(o * s * .13 + k * s, -s * .4); c.stroke(); c.strokeStyle = '#' + (d.gk ? A : B); c.lineWidth = s * .14; c.beginPath(); c.moveTo(o * s * .13 + k * s, -s * .4); c.lineTo(o * s * .14 + k * s * .7, -s * .06); c.stroke(); c.strokeStyle = '#15171c'; c.beginPath(); c.moveTo(o * s * .14 + k * s * .7, -s * .05); c.lineTo(o * s * .2 + k * s * .7, -s * .05); c.stroke(); };
    const zu = d.yo && this.sp.zur ? -1 : 1; pierna(-zu, an * zu); pierna(zu, d.pat ? Math.sin(Math.min(3, d.pat)) * .4 : -an * zu); c.fillStyle = lumi(A) > 215 ? '#1d2430' : t === 'l' ? '#' + B : '#f2f2ee'; if (d.gk) c.fillStyle = '#' + A; c.fillRect(-s * .22, -s * .93, s * .44, s * .24);
    c.strokeStyle = '#' + A; c.lineWidth = s * .13; const br = d.fest ? -1.750 : d.gk ? (d.dive ? -1.900 : -1.050) : -.95 + an; c.beginPath(); c.moveTo(-s * .24, -s * 1.380); c.lineTo(-s * .4, -s * 1.380 + (d.fest || d.dive ? -s * .35 : s * .3)); c.moveTo(s * .24, -s * 1.380); c.lineTo(s * .4, -s * 1.380 + (d.fest || d.dive ? -s * .35 : s * .3)); c.stroke(); c.fillStyle = d.gk ? '#f4c51d' : skin; for (const o of [-1, 1]) { c.beginPath(); c.arc(o * s * .42, -s * 1.380 + (d.fest || d.dive ? -s * .42 : s * .37), s * (d.gk ? .1 : .065), 0, 7); c.fill(); }
    c.save(); c.beginPath(); c.roundRect(-s * .27, -s * 1.470, s * .54, s * .62, s * .1); c.clip(); c.fillStyle = '#' + A; c.fillRect(-s, -s * 1.600, s * 2, s); c.fillStyle = '#' + B; if (t === 'v') for (const x of [-.19, 0, .19]) c.fillRect((x - .045) * s, -s * 1.600, s * .09, s); if (t === 'h') for (const y of [1.330, 1.130, .95]) c.fillRect(-s, -s * y, s * 2, s * .09); if (t === 'f') c.fillRect(-s, -s * 1.260, s * 2, s * .17); if (t === 'm') c.fillRect(0, -s * 1.600, s, s); if (t === 'b') { c.beginPath(); c.moveTo(-s * .3, -s * 1.500); c.lineTo(-s * .1, -s * 1.500); c.lineTo(s * .3, -s * .85); c.lineTo(s * .1, -s * .85); c.fill(); } if (t === 'w') { c.beginPath(); c.moveTo(-s * .25, -s * 1.480); c.lineTo(-s * .1, -s * 1.480); c.lineTo(0, -s * 1.150); c.lineTo(s * .1, -s * 1.480); c.lineTo(s * .25, -s * 1.480); c.lineTo(0, -s * .98); c.fill(); } c.restore();
    if (!d.frente && s > 22) { c.fillStyle = '#fff'; c.strokeStyle = 'rgba(0,0,0,.75)'; c.lineWidth = Math.max(2, s * .05); c.font = `800 ${s * .32}px Figtree, Arial, sans-serif`; c.textAlign = 'center'; c.strokeText(d.n, 0, -s * 1.050); c.fillText(d.n, 0, -s * 1.050); }
    c.fillStyle = skin; c.fillRect(-s * .06, -s * 1.560, s * .12, s * .12); c.beginPath(); c.arc(0, -s * 1.670, s * .155, 0, 7); c.fill(); c.fillStyle = d.yo ? this.sp.pelo : ['#1d1712', '#3a2718', '#0f0f12', '#6b4a2a'][d.n * 7 % 4]; c.beginPath(); if (d.frente) c.arc(0, -s * 1.710, s * .16, Math.PI, 0); else c.arc(0, -s * 1.690, s * .165, 0, 7); c.fill(); c.restore();
  }
  pelota() { const c = this.c, b = this.pel, g = this.pr(b.x, b.y, 0), h = this.alto ? Math.max(0, b.z - .11) : 0, p = h ? this.pr(b.x + this.sube[0] * h * .7, b.y + this.sube[1] * h * .7, 0) : this.pr(b.x, b.y, b.z), r = Math.max(3.500, p.s * (this.alto ? .22 * (1 + Math.min(1.200, h * .16)) : .15)); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(g.x, g.y, r * 1.050, r * .42, 0, 0, 7); c.fill(); this.bal(p.x, p.y, r, this.fase === 'vuela' ? (this.rb = (this.rb || 0) + Math.min(.8, Math.hypot(...(this.giro || [0])) * .016)) : this.fase === 'gamb' ? this.t * 12 : this.fase === 'toque' && !this.quieta || this.aire || this.sp.k === 'volea' ? this.t * 6 : 0); }
  bal(x, y, r, a) { const c = this.c; c.save(); c.translate(x, y); c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = '#fbfbf7'; c.fill(); c.clip(); c.rotate(a); c.fillStyle = '#17191f'; const pen = (px, py, q) => { c.beginPath(); for (let i = 0; i < 5; i++) { const w = i * 1.2566 - 1.57; c[i ? 'lineTo' : 'moveTo'](px + Math.cos(w) * q, py + Math.sin(w) * q); } c.fill(); }; pen(0, 0, r * .36); for (let i = 0; i < 5; i++) { const w = i * 1.2566 - .94; pen(Math.cos(w) * r * .93, Math.sin(w) * r * .93, r * .3); } c.restore(); c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = Math.max(1, r * .06); c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); }
  /* Flecha pintada en el pasto: marca para dónde y con cuánta fuerza, no el recorrido */
  flecha() {
    const a = this.apuntar(); if (!a) return; const c = this.c, o = this.pun, E = this.alto ? 1.400 : 1, L = (1.300 + a.p * 3.700) * E, w = (.1 + a.p * .09) * E, d0 = .4 * E, d1 = d0 + L, dh = d1 - (.55 + a.p * .4) * E, q = (d, l) => this.pr(o.x + a.ux * d - a.uy * l, o.y + a.uy * d + a.ux * l), A = q(d0, 0), B = q(d1, 0); if (Math.min(A.z, B.z) < .5) return;
    const h = a.p < .5 ? [255, 255, 255].map((v, i) => lerp(v, [255, 216, 74][i], a.p * 2)) : [255, 216, 74].map((v, i) => lerp(v, [255, 84, 56][i], a.p * 2 - 1)), g = c.createLinearGradient(A.x, A.y, B.x, B.y), r = h.map(Math.round).join(); g.addColorStop(0, `rgba(${r},0)`); g.addColorStop(.45, `rgba(${r},.75)`); g.addColorStop(1, `rgba(${r},.97)`);
    c.beginPath(); [[d0, -w * .5], [dh, -w], [dh, -w * 2.700], [d1, 0], [dh, w * 2.700], [dh, w], [d0, w * .5]].forEach(([d, l], i) => { const p = q(d, l); c[i ? 'lineTo' : 'moveTo'](p.x, p.y); }); c.closePath(); c.lineJoin = 'round'; c.fillStyle = g; c.fill();
  }
  /* Hacia dónde pica un compañero: puntas que avanzan sobre el pasto */
  rumbo(a) {
    const c = this.c, l = Math.hypot(a.vx, a.vy); if (l < .3) return; const ux = a.vx / l, uy = a.vy / l, E = this.alto ? 1.250 : 1;
    for (let i = 0; i < 3; i++) { const k = (i / 3 + this.t * .55) % 1, d = (.8 + k * Math.min(2.800, l * .9)) * E, q = (e, f) => this.pr(a.x + ux * e - uy * f, a.y + uy * e + ux * f), p = [q(d, -.34 * E), q(d + .62 * E, 0), q(d, .34 * E)]; if (p[1].z < .8) continue; c.fillStyle = `rgba(255,255,255,${(Math.sin(k * Math.PI) * .92).toFixed(2)})`; c.beginPath(); p.forEach((v, j) => c[j ? 'lineTo' : 'moveTo'](v.x, v.y)); c.closePath(); c.fill(); }
  }
  dibAtajada() {
    const c = this.c; for (const a of [...this.at, { e: 'd', x: this.sx + .5, y: this.sy + 1.100 - Math.min(0, this.t - this.Td + .5) * -2, n: 9, tir: 1 }].sort((a, b) => b.y - a.y)) this.jug({ x: a.x, y: a.tir ? this.sy + .9 + Math.max(0, this.Td - this.t) * 2.200 : a.y, k: a.e === 't' ? this.sp.kit : this.sp.rk, n: a.n, run: a.tir && this.t < this.Td, pat: a.tir && this.t > this.Td - .1 ? (this.t - this.Td + .1) * 8 : 0, frente: a.e === 'd' });
    const enA = this.sal && !this.bueno; if (enA) this.pelota(); this.arcoPropio(); const u = this.t - this.Td;
    { const G = this.guia(); if (G) { const p = this.pr(G.x, ARCO.PL, G.z); c.globalAlpha = G.a; c.strokeStyle = '#ffe04a'; c.lineWidth = 3; c.beginPath(); c.arc(p.x, p.y, p.s * G.r, 0, 7); c.stroke(); c.globalAlpha = 1; } }
    if (!enA) this.pelota(); const g = this.pr(this.gl.x, ARCO.PL, this.gl.z), s = g.s; for (const o of [-1, 1]) { c.fillStyle = '#' + this.sp.gkm[1]; c.save(); c.translate(g.x + o * s * .24, g.y); c.rotate(o * .25); c.fillRect(-s * .1, s * .12, s * .2, s * .5); c.fillStyle = '#f7f7f2'; c.strokeStyle = '#14161a'; c.lineWidth = 2; c.beginPath(); c.roundRect(-s * .17, -s * .2, s * .34, s * .38, s * .09); c.fill(); c.stroke(); for (let i = 0; i < 4; i++) { c.beginPath(); c.roundRect(-s * .17 + i * s * .088, -s * .36, s * .078, s * .22, s * .035); c.fill(); c.stroke(); } c.restore(); }
  }
  arcoPropio() { const w = Math.max(6, this.pr(0, 0, 1).s * .13); this.poli([[-POSTE, 0, 0], [-POSTE, 0, TRAV], [POSTE, 0, TRAV], [POSTE, 0, 0]], '#fff', w); }
  cartel(t, y, big, col = '#fff') { if (y === 30) y += this.sp.arr || 0; const c = this.c, z = big ? Math.min(46, this.W * .105) : 15; c.font = `${big ? 900 : 650} ${z}px ${big ? 'Big Shoulders, Impact, Arial' : 'Figtree, Arial, sans-serif'}`; c.textAlign = 'center'; if (big) { c.lineWidth = z * .22; c.lineJoin = 'round'; c.strokeStyle = 'rgba(12,14,18,.9)'; c.strokeText(t, this.W / 2, y, this.W - 24); c.fillStyle = col; c.fillText(t, this.W / 2, y, this.W - 24); } else { const w = Math.min(this.W - 16, c.measureText(t).width + 24); c.fillStyle = 'rgba(12,14,18,.78)'; c.beginPath(); c.roundRect(this.W / 2 - w / 2, y - 19, w, 28, 6); c.fill(); c.fillStyle = col; c.fillText(t, this.W / 2, y, w - 16); } }
  /* Pelotita con la marca de dónde le pegaste */
  dedo(k) { const p = this.punto, c = this.c; if (!p) return; const x = this.W / 2, y = this.H - 58, r = 25; c.save(); c.globalAlpha = clamp(k * 2.500, 0, 1); c.fillStyle = 'rgba(12,14,18,.7)'; c.beginPath(); c.arc(x, y, r + 7, 0, 7); c.fill(); this.bal(x, y, r, 0); c.fillStyle = '#ff3b2f'; c.strokeStyle = '#fff'; c.lineWidth = 2.500; c.beginPath(); c.arc(x + p.x * r, y + p.y * r, 7, 0, 7); c.fill(); c.stroke(); c.restore(); }
  /* Franja de llegada de la corrida */
  meta() { const k = .5 + .5 * Math.sin(this.t * 4), y = 16.500; this.poli([[-20.150, y], [20.150, y], [20.150, y + 1.700], [-20.150, y + 1.700]], `rgba(125,255,106,${(.2 + k * .14).toFixed(2)})`); this.poli([[-20.150, y + 1.700], [20.150, y + 1.700]], 'rgba(150,255,130,.95)', 3); }
  /* En 3D la cámara entra moviéndose: las marcas sobre el pasto esperan a que se quede quieta */
  firme() { return true; }
  /* El gol, con las letras cayendo de a una y la franja con tu nombre y el minuto */
  rotulo() {
    const c = this.c, u = this.t - this.t2, yo = this.sal.r === 'gol', le = yo && this.lema && !/GOOO/.test(this.lema) ? this.lema.toUpperCase() : '', t = le || (yo ? '¡GOOOL!' : '¡GOL!'), z = Math.min(92, this.W * (le ? .118 : .17)), k = this.sp.kit, A = '#' + k[1], B = '#' + k[2], y = Math.max(z * 1.050, this.H * .17) + (this.sp.arr || 0) * .7; c.save(); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.font = `900 ${z}px Big Shoulders, Impact, Arial`;
    const w = [...t].map(x => c.measureText(x).width), W = w.reduce((a, b) => a + b, 0); let x = this.W / 2 - W / 2; [...t].forEach((l, i) => { const q = this.calmo ? 1 : clamp((u - i * .045) / .26, 0, 1), e = 1 + 2.700 * Math.pow(q - 1, 3) + 1.700 * Math.pow(q - 1, 2), s = this.calmo ? 0 : Math.max(0, Math.sin(u * 7 - i * .7)) * z * .06; if (q > 0) { c.save(); c.translate(x + w[i] / 2, y - (1 - e) * z * 1.400 - s); c.globalAlpha = Math.min(1, q * 3); c.lineWidth = z * .2; c.strokeStyle = 'rgba(12,14,18,.92)'; c.strokeText(l, 0, 0); c.fillStyle = '#ffe04a'; c.fillText(l, 0, 0); c.restore(); } x += w[i]; });
    const q = clamp((u - .45) / .3, 0, 1), e = 1 - Math.pow(1 - q, 3); if (e > 0) { const s = (yo ? this.sp.tanda ? this.sp.nom || '' : `${this.sp.nom || ''}  ${this.sp.min ?? ''}'` : `Asistencia de ${this.sp.nom || 'vos'}`).toUpperCase(), f = Math.min(24, this.W * .055), h = f * 1.700, yy = y + z * .2; c.font = `900 ${f}px Big Shoulders, Impact, Arial`; const ww = Math.min(this.W - 24, c.measureText(s).width + f * 2.200) * e, x0 = this.W / 2 - ww / 2; c.beginPath(); c.rect(x0, yy, ww, h); c.clip(); c.fillStyle = A; c.fillRect(x0, yy, ww, h); c.fillStyle = B; c.fillRect(x0, yy, f * .45, h); c.fillRect(x0 + ww - f * .45, yy, f * .45, h); c.fillStyle = lumi(k[1]) > 150 ? '#14161a' : '#ffffff'; c.fillText(s, this.W / 2, yy + h * .7, this.W - 60); } c.restore();
  }
  /* En las atajadas: un aro alrededor de la pelota que se cierra cuando le van a pegar, una flecha arriba del que patea y la estela del remate */
  senal() {
    const c = this.c, b = this.pel, u = this.t - this.Td; if (u < 0 && !this.suelta) { const am = this.va3 === 'amague' && u < -.8, f = am ? -.8 - u : -u, p = this.pr(b.x, b.y, b.z), r = Math.max(9, p.s * .24), k = clamp(f / .9, 0, 1); c.lineWidth = 3.500; c.strokeStyle = f < .16 ? '#ff6a4d' : '#ffe04a'; c.globalAlpha = 1 - k * .45; c.beginPath(); c.arc(p.x, p.y, r + k * 34, 0, 7); c.stroke(); c.globalAlpha = 1; const q = this.pr(this.va3 === 'mano' ? b.x : this.t1x, (this.va3 === 'mano' ? b.y : this.t1y) + .5, 2.150), y = q.y - 5 - Math.abs(Math.sin(this.t * 5)) * 5; c.fillStyle = '#ffe04a'; c.strokeStyle = 'rgba(12,14,18,.85)'; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); c.moveTo(q.x, y); c.lineTo(q.x - 9, y - 13); c.lineTo(q.x + 9, y - 13); c.closePath(); c.stroke(); c.fill(); }
    else if (this.tiros && !this.suelta) for (let i = 1; i <= 9; i++) { const t = u - i * .022; if (t < 0) break; const q = this.donde(t), p = this.pr(q[1], q[2], q[3]); c.fillStyle = `rgba(255,255,255,${(.5 * (1 - i / 10)).toFixed(2)})`; c.beginPath(); c.arc(p.x, p.y, Math.max(1.500, p.s * .11 * (1 - i / 13)), 0, 7); c.fill(); }
  }
  /* El apellido de la figura rival, chiquito, arriba de su cabeza */
  chapa() {
    const s = this.sp.fig, f = this.fase; if (!s || !this.firme() || !['apunta', 'toque', 'gamb'].includes(f)) return; const a = f === 'gamb' ? this.df.find(a => a.fig) : this.at.find(a => a.fig); if (!a) return; const p = this.pr(a.x, a.y, this.alto ? 0 : 2.080), c = this.c; if (p.z < 1) return;
    c.font = '800 13px Figtree, Arial, sans-serif'; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = 'rgba(12,14,18,.85)'; const x = clamp(p.x, 44, this.W - 44), y = p.y - (this.alto ? p.s * 1.500 : 5); c.strokeText(s.nom, x, y); c.fillStyle = '#ffb3a9'; c.fillText(s.nom, x, y);
  }
  /* Cartel de antes de arrancar: qué viene, cómo se juega y el dedo que late */
  previo() {
    const c = this.c, W = this.W, H = this.H, u = clamp(this.te / .3, 0, 1), k = Math.min(1, W / 420), L = this.fase === 'ataja' ? [this.objetivo, PC ? 'Mové el mouse: los guantes lo siguen' : 'Arrastrá los guantes hasta la pelota'] : this.fase === 'quite' ? ['Te encaran: quitásela', PC ? 'Mirá la pelota. Stick o flechas para donde salga' : 'Mirá la pelota. Stick para donde salga'] : this.fase === 'qte' ? [this.objetivo, PC ? 'Con el mouse, desde tu jugador hasta el área, de un solo trazo' : 'Con el dedo, desde tu jugador hasta el área, de un solo trazo'] : this.mate ? ['Dos contra uno', PC ? 'Corrés hacia el mouse. Barra espaciadora para darla' : 'Corrés hacia tu dedo. Botón PASE para darla'] : [this.sp.ej ? this.objetivo : 'Encará hasta el área', `Mantené apretado: corrés hacia ${DEDO}`];
    c.save(); c.globalAlpha = u; const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(10,12,16,.8)'); g.addColorStop(.42, 'rgba(10,12,16,.26)'); g.addColorStop(1, 'rgba(10,12,16,.42)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.textAlign = 'center'; let z = 46 * k; const f = () => c.font = `900 ${z}px Big Shoulders, Impact, Arial`; f();
    /* el título baja de renglón si no entra */ const R = []; let q = ''; for (const w of L[0].split(' ')) { if (q && c.measureText(q + ' ' + w).width > W - 44) { R.push(q); q = w; } else q = q ? q + ' ' + w : w; } R.push(q); let y = Math.max(z * 1.500, H * .17) + (this.sp.arr || 0) * .7; c.fillStyle = '#fff'; for (const s of R) { c.fillText(s, W / 2, y, W - 32); y += z * 1.020; } c.font = `650 ${Math.max(16, 18 * k)}px Figtree, Arial, sans-serif`; c.fillStyle = '#e4e8eb'; c.fillText(L[1], W / 2, y + 2, W - 32);
    const cy = H * (this.fase === 'ataja' ? .62 : .68), p = this.calmo ? .5 : (this.te % 1.300) / 1.300; c.strokeStyle = '#ffe04a'; c.lineWidth = 4; c.globalAlpha = u * (1 - p); c.beginPath(); c.arc(W / 2, cy, 34 + p * 36, 0, 7); c.stroke(); c.globalAlpha = u; c.fillStyle = '#ffe04a'; c.beginPath(); c.arc(W / 2, cy, 34, 0, 7); c.fill(); c.fillStyle = '#14161a'; c.beginPath(); c.moveTo(W / 2 - 9, cy - 14); c.lineTo(W / 2 + 15, cy); c.lineTo(W / 2 - 9, cy + 14); c.fill();
    z = 27 * k; f(); c.fillStyle = '#ffe04a'; c.fillText('Tocá para arrancar', W / 2, cy + 82, W - 32); c.restore();
  }
  hud() {
    if (this.espera) return this.ay ? 0 : this.previo(); const c = this.c, W = this.W, H = this.H; this.chapa(); VIENTO.pinta(this); for (const p of this.part) { c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = p.c; c.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * .6); c.restore(); }
    if (this.mod) GESTO.dibuja(this); if (this.fase === 'apunta') { this.cartel(this.objetivo, 30); if (this.mod) GESTO.textos(this); else if (!this.drag) { if (!this.firme()) return; this.cartel(this.aire || this.sp.k === 'volea' ? 'Arrastrá el círculo hacia atrás y soltá' : 'Arrastrá la pelota hacia atrás y soltá', H - 18); if (!camUsada()) this.cartel('Arrastrando afuera movés la cámara', H - 54); const p = this.pr(this.pun.x, this.pun.y, this.pun.z); c.strokeStyle = '#ffe04a'; c.lineWidth = 3; c.beginPath(); c.arc(p.x, p.y, p.s * .3 + 7 + Math.sin(this.t * 5) * 4, 0, 7); c.stroke(); } else { const a = this.apuntar(), w = W * .5; c.fillStyle = 'rgba(12,14,18,.7)'; c.fillRect(W / 2 - w / 2, H - 28, w, 12); c.fillStyle = `hsl(${lerp(95, 5, a?.p || 0)} 90% 58%)`; c.fillRect(W / 2 - w / 2, H - 28, w * (a?.p || 0), 12); } }
    if (this.fase === 'toque' && !this.gest) { const b = this.bola(), b0 = this.bola0(), k = this.anillo(); if (!this.p3) { c.fillStyle = 'rgba(10,12,16,.45)'; c.fillRect(0, b0.y - b0.r * 1.900, W, H); } if (pateo() < 3) this.cartel('Tocá la pelota cuando el aro la rodee', this.sinPunto ? 30 : Math.max(20, b0.y - b0.r * 2.300)); if (!this.p3) this.bal(b.x, b.y, b.r, this.quieta ? 0 : this.uT() * 9 * (this.sp.k === 'tiro' ? -this.lc : 1)); { const ok = Math.abs(k - 1) < .14, R = b.r * Math.max(.4, k), u = clamp((2.200 - k) / 1.100, 0, 1), col = ok ? '125,255,106' : k < 1 ? '255,110,84' : `255,${Math.round(lerp(255, 224, u))},${Math.round(lerp(255, 74, u))}`; c.save(); c.lineWidth = 2.500; c.strokeStyle = 'rgba(255,255,255,.55)'; c.setLineDash([7, 7]); c.beginPath(); c.arc(b.x, b.y, b.r * 1.040, 0, 7); c.stroke(); c.setLineDash([]); c.lineWidth = 11; c.strokeStyle = `rgba(${col},.22)`; c.beginPath(); c.arc(b.x, b.y, R, 0, 7); c.stroke(); c.lineWidth = ok ? 6 : 4; c.strokeStyle = `rgba(${col},1)`; c.beginPath(); c.arc(b.x, b.y, R, 0, 7); c.stroke(); c.restore(); } }
    if (this.fase === 'vuela' && !this.rep) { if (!this.p3) this.estela((x, y, z, k) => { const q = this.alto ? this.pr(x + this.sube[0] * z * .7, y + this.sube[1] * z * .7, 0) : this.pr(x, y, z); c.fillStyle = `rgba(255,255,255,${(.5 * k).toFixed(2)})`; c.beginPath(); c.arc(q.x, q.y, Math.max(1.500, q.s * .1 * k), 0, 7); c.fill(); }); const v = this.aviso1; if (v && !this.msg && this.t - v.t < 1.400) { this.cartel(v.s, 30); if (!this.gest) this.dedo(1 - Math.max(0, this.t - v.t - 1)); } }
    if (this.fase === 'gamb') {
      if (this.mate && !this.msg) this.botonPase(); if (!this.ps && !this.vo3 && !this.tcam) this.meta(); if (this.fz && !this.msg) { c.strokeStyle = 'rgba(255,224,74,.95)'; c.lineWidth = 3; c.beginPath(); c.arc(this.fz.x, this.fz.y, 24 + Math.sin(this.t * 9) * 3, 0, 7); c.stroke(); }
      if (!this.msg && !this.ps) { this.cartel(this.objetivo, 30); if (this.ole && this.t - this.ole < .8) this.cartel(this.oleT?.t === this.ole ? this.oleT.s : '¡Ole!', H * .3, 1, '#ffe04a'); else if (this.t < 3.500 || !this.fz && !(this.kt > this.t)) this.cartel(`Mantené apretado: corre hacia ${DEDO}`, this.mate ? 62 : H - 18); }
    }
    if (this.fase === 'qte') this.hudQ(); if (this.fase === 'uno') this.hudU();
    if (this.fase === 'quite') this.hudM();
    if (this.fase === 'ataja' && !this.sal) { this.cartel(this.objetivo, 30); this.senal(); } if (this.msg) this.sal && ['gol', 'asist'].includes(this.sal.r) && !this.sal.reb ? this.rotulo() : this.cartel(this.msg, H * (this.fase === 'ataja' ? .17 : .3), 1, this.bueno ? '#ffe04a' : '#fff');
  }
}
