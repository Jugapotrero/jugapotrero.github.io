/* La apilada: arrancás de la mitad de la cancha y te salen tres o más. La jugada empieza en cámara lenta y vista de arriba: con un solo trazo dibujás
   el camino entre todos hasta el área, y tu jugador lo corre a toda velocidad. Los rivales siguen corriendo mientras tanto: hay que pasar por donde NO van a estar.
   El círculo del pasto es hasta donde llega cada uno a sacártela: si el camino lo pisa cuando pasás, la perdés; si pasás pegado, sale un lujo.
   La corrida se calcula entera al soltar (APILA.corre) y después solo se muestra, así el círculo que se ve es el que cuenta. Todo vive en this.apl */
const APILA = {
  Y0: 47, YF: 15.500, /* ancho del que se llega de frente al arco: más afuera, queda para el centro */ AN: 8, DT: 1 / 60, LENTO: .100, /* lo que tarda uno en tirarse */ D: .420, FINO: .800,
  ORD: ['el primero', 'el segundo', 'el tercero', 'el cuarto', 'el quinto'], NUM: ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco'],
  su: u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); },
  vel: q => 7.200 + q * 1.100, tinta: q => 34.500 + q * 5, /* cuánto se puede doblar en dos metros y medio sin que se te vaya larga */ giro: q => .800 + q * .600,
  /* segundos para mirar y dibujar */ tiempo: (n, d, dif) => 3.300 + (n - 3) * .500 + (1 - d) * 1.300 + [1.500, 0, -.400][dif ?? 1],
  /* Los que salen: cada uno corre derecho, cruzándose, y va a tapar un lugar distinto cuando vos llegues a su altura */
  arma(n, d, q, mx) {
    const V = this.vel(q), Lg = shuffle([-1, 0, 1]), L = []; let s = chance(.5) ? 1 : -1;
    for (let i = 0; i < n; i++) { const y = lerp(38.500, 21.500, n > 1 ? i / (n - 1) : 0) + rnd(-.800, .800), vy = rnd(.500, 1.300), tw = (this.Y0 - y) / (V + vy) + .250, ym = y + vy * tw, der = mx * (ym / this.Y0), R = lerp(2.300, 3.150, d) + rnd(-.150, .150); s = chance(.750) ? -s : s;
      const des = clamp(der + Lg[i % 3] * rnd(3.200, 6.800) + (Lg[i % 3] ? 0 : rnd(-.900, .900)), -10, 10); let vx = s * lerp(2.300, 3.900, d) * rnd(.700, 1.250); if (Math.abs(des - vx * tw) > 15) { vx = -vx; s = -s; } L.push({ x0: des - vx * tw, y0: y, vx, vy, R }); }
    return L;
  },
  /* El trazo del dedo, en metros, sin el temblor: puntos parejos cada 30 cm. ro: ahí dobla de más y la pelota se va larga */
  pule(T, q) {
    const P = [T[0]]; let r = 0; for (let i = 1; i < T.length; i++) { const [ax, ay] = T[i - 1], [bx, by] = T[i], l = Math.hypot(bx - ax, by - ay); let k = .300 - r; while (k <= l) { P.push([lerp(ax, bx, k / l), lerp(ay, by, k / l)]); k += .300; } r = l - (k - .300); } P.push(T[T.length - 1]);
    let A = P; for (let v = 0; v < 3; v++) { const B = A.map(p => [p[0], p[1]]); for (let i = 1; i < A.length - 1; i++) { let x = 0, y = 0; const m = Math.min(3, i, A.length - 1 - i); for (let j = -m; j <= m; j++) { x += A[i + j][0]; y += A[i + j][1]; } B[i] = [x / (2 * m + 1), y / (2 * m + 1)]; } A = B; }
    const tope = this.giro(q), an = (a, b) => Math.atan2(b[0] - a[0], a[1] - b[1]); return A.map((p, i) => { let ro = 0; if (i > 3 && i < A.length - 4) { let g = an(p, A[i + 4]) - an(A[i - 4], p); g = Math.abs(Math.atan2(Math.sin(g), Math.cos(g))); ro = g > tope ? 1 : 0; } return [p[0], p[1], ro]; });
  },
  /* La corrida entera, cuadro por cuadro. w0: lo que ya caminaron los rivales mientras dibujabas */
  corre(A, L, q, w0 = 0) {
    const V = this.vel(q), dt = this.DT, F = []; A = A.slice(); const u = A[A.length - 1]; /* si el trazo no llegó al área, desde donde quedó sigue derecho */ if (u[1] > this.YF) { const l = u[1] - this.YF, n = Math.ceil(l / .300); for (let i = 1; i <= n; i++) A.push([u[0] * (1 - .250 * i / n), u[1] - l * i / n, 0]); }
    let i = 0, k = 0, v = 3.200, la = 0, per = null; const mi = L.map(() => ({ d: 99, w: 0 })); for (let w = 0; w < 14 && i < A.length - 1; w += dt) {
      const ro = A[i][2]; la = ro ? 1 : Math.max(0, la - dt / .350); v += clamp(V * (ro ? .620 : 1) - v, -14 * dt, 11 * dt); let s = v * dt; while (i < A.length - 1) { const l = Math.hypot(A[i + 1][0] - A[i][0], A[i + 1][1] - A[i][1]) || 1e-6; if (k + s < l) { k += s; break; } s -= l - k; k = 0; i++; } const b = A[Math.min(i + 1, A.length - 1)], l = Math.hypot(b[0] - A[i][0], b[1] - A[i][1]) || 1, x = lerp(A[i][0], b[0], Math.min(1, k / l)), y = lerp(A[i][1], b[1], Math.min(1, k / l)); F.push([x, y, la, i]);
      for (let j = 0; j < L.length; j++) { const r = L[j], d = Math.hypot(r.x0 + r.vx * (w0 + w) - x, r.y0 + r.vy * (w0 + w) - y) - r.R - la * .700; if (d < mi[j].d) mi[j] = { d, w }; if (d < 0 && !per) per = { j, w }; } if (per && w > per.w + .010) break;
    }
    const o = F[F.length - 1]; return { F, T: (F.length - 1) * dt, per, mi, ab: Math.abs(o[0]) > this.AN ? 1 : 0, A };
  }
};
/* En las primeras apiladas, y siempre en Picado, se ve dónde va a estar cada uno cuando pases */
let apiV = null; const apiladas = x => { try { apiV ??= +(localStorage.getItem('potrero:api') || 0); if (x && apiV < 3) localStorage.setItem('potrero:api', ++apiV); } catch { } return apiV ?? 0; };
Object.assign(Jugada.prototype, {
  armarApila() {
    const s = this.sp, n = s.dif === 0 ? 3 : 3 + (chance(s.gran ? .7 : s.d > .55 ? .4 : .1) ? 1 : 0) + (s.gran && chance(.350) ? 1 : 0), mx = rnd(-4, 4), D = shuffle([5, 2, 6, 3, 4]); this.fase = 'qte'; this.objetivo = `Te salen ${APILA.NUM[n]}: dibujá la apilada`; this.mx = mx; this.my = APILA.Y0; this.vo3 = 0;
    const L = APILA.arma(n, s.d, s.q, mx).map((r, i) => ({ ...r, e: 'd', n: D[i], x: r.x0, y: r.y0, st: 'va', ba: chance(.6) })), f = [...L].sort((a, b) => a.y0 - b.y0)[0]; if (s.fig?.pos === 'DEF') f.fig = s.fig; const tm = APILA.tiempo(n, s.d, s.dif) + (apiladas() < 3 ? 1.500 : 0);
    this.apl = { f: 'dib', n, L, T: [[mx, APILA.Y0]], P: [], ti: 0, tinta: APILA.tinta(s.q), w: 0, w0: 0, rt: 0, tm, tm0: tm, tz: 0, ok: 0, per: 0, cx: mx, hx: 0, hy: -1, ay: s.dif === 0 || apiladas() < 3 }; this.arqQ = { e: 'g', n: 1 }; this.pel = { x: mx, y: this.my - .900, z: .110 }; this.camQ();
  },
  camQ(d = 0) {
    const a = this.apl; if (a.f === 'dib' || a.f === 'ver') return this.arriba(0, 31, 0, -1, 26, 38, 1.120); this.alto = null;
    a.cx += (this.mx - a.cx) * (1 - Math.exp(-d * 5)); this.camara(a.cx, this.my + 6.200, 3.400, a.cx * .800, this.my - 9, .270, 1.050);
  },
  /* ---- el trazo ---- */
  toqueQ(x, y) {
    const a = this.apl; if (a.f === 'ver') { if (this.t - a.tv > .400) this.cierraQ(); return; } if (a.f !== 'dib') return; const u = a.T[a.T.length - 1], p = this.pr(u[0], u[1]); if (Math.hypot(p.x - x, p.y - y) > Math.max(72, this.W * .150)) { a.av = 1; return; } a.tz = 1; a.av = 0; this.trazaQ(x, y);
  },
  trazaQ(x, y) {
    const a = this.apl; if (!a.tz || a.f !== 'dib') return; const g = this.suelo(x, y), u = a.T[a.T.length - 1]; g.x = clamp(g.x, -20, 20); g.y = Math.min(g.y, APILA.Y0 + .500); let l = Math.hypot(g.x - u[0], g.y - u[1]); if (l < .350) return; const que = a.tinta - a.ti; if (que <= 0) return;
    let k = Math.min(1, que / l); if (g.y < APILA.YF) k = Math.min(k, (u[1] - APILA.YF) / (u[1] - g.y)); a.T.push([lerp(u[0], g.x, k), lerp(u[1], g.y, k)]); a.ti += l * k; a.P = APILA.pule(a.T, this.sp.q); if (a.ay) this.sombraQ(); if (a.ti >= a.tinta - .010) { a.sin = 1; vib(25); } if (a.T[a.T.length - 1][1] <= APILA.YF + .010) this.lanzaQ();
  },
  /* cuándo vas a estar en la punta del trazo, para mostrar dónde van a andar ellos */
  sombraQ() { const a = this.apl, F = APILA.corre(a.P, [], this.sp.q).F, n = a.P.length - 2; let i = F.findIndex(f => f[3] >= n); a.so = (i < 0 ? F.length : i) * APILA.DT; },
  lanzaQ() {
    const a = this.apl; if (a.f !== 'dib') return; a.tz = 0; a.f = 'corre'; a.w0 = a.w; a.rt = 0; a.C = APILA.corre(APILA.pule(a.T, this.sp.q), a.L, this.sp.q, a.w0); apiladas(1); const C = a.C;
    a.L.forEach((r, j) => { const m = C.mi[j]; r.m = m; r.roba = C.per?.j === j; if (r.roba) m.w = C.per.w; r.llega = !C.per || m.w <= C.per.w; r.tira = r.roba || r.llega && m.d < 1.700; r.tl = Math.max(0, m.w - APILA.D); }); a.cx = this.mx; SND.kick(.250); SND.aplauso(.300); vib(20); this.camQ();
  },
  /* ---- los rivales ---- */
  rivalQ(r, d) {
    const a = this.apl, w = a.w0 + a.rt, t = a.rt; if (a.f === 'dib') { r.x = r.x0 + r.vx * a.w; r.y = r.y0 + r.vy * a.w; return; }
    if (r.tira && t >= r.tl) { /* se tira a donde pasás: llega justo hasta el borde de su círculo */
      if (!r.S) { r.S = [r.x, r.y]; const f = a.C.F[Math.min(a.C.F.length - 1, Math.round(r.m.w / APILA.DT))], bx = r.x0 + r.vx * (a.w0 + r.m.w), by = r.y0 + r.vy * (a.w0 + r.m.w), l = Math.hypot(f[0] - bx, f[1] - by) || 1, k = r.roba ? Math.max(0, l - .450) : Math.min(l - 1, r.R - .300); r.E = [bx + (f[0] - bx) / l * k, by + (f[1] - by) / l * k]; r.dir = f[0] > bx ? 1 : -1; r.st = 'tira'; SND.bote(.300); }
      const D = Math.max(.150, r.m.w - r.tl), p = (t - r.tl) / D, k = Math.min(1, p), u = Math.max(0, t - r.tl - D), dx = r.E[0] - r.S[0], dy = r.E[1] - r.S[1], l = Math.hypot(dx, dy) || 1, de = r.ba ? 1.300 * (1 - Math.exp(-u * 3)) : 0; r.x = lerp(r.S[0], r.E[0], k) + dx / l * de; r.y = lerp(r.S[1], r.E[1], k) + dy / l * de; return;
    }
    if (a.f === 'corre' && t < r.m.w) { r.x = r.x0 + r.vx * w; r.y = r.y0 + r.vy * w; r.ux = r.vx; r.uy = r.vy; return; }
    /* el que quedó atrás te persigue; si ya la perdiste, frenan */ const fr = this.per || this.llego, tx = fr ? 0 : this.mx - r.x, ty = fr ? 0 : this.my - r.y, l = Math.hypot(tx, ty) || 1, v = fr ? 0 : 5.200, k = 1 - Math.exp(-d * 3); r.ux = (r.ux ?? r.vx) + (tx / l * v - (r.ux ?? r.vx)) * k; r.uy = (r.uy ?? r.vy) + (ty / l * v - (r.uy ?? r.vy)) * k; r.x += r.ux * d; r.y += r.uy * d;
  },
  /* ---- cuadro por cuadro ---- */
  pasoQ(d) {
    const a = this.apl, t = this.t;
    if (a.f === 'dib') { a.w += this.p3 ? d : d * APILA.LENTO; a.tm -= this.p3 ? this.dt : d; for (const r of a.L) this.rivalQ(r, d); this.camQ(); const s = Math.ceil(a.tm); if (s !== a.sg && s <= 2) SND.bote(.350); a.sg = s; if (a.tm <= 0) this.lanzaQ(); return; }
    if (a.f === 'ver') { this.camQ(); if (t - a.tv > 2.300) this.cierraQ(); return; }
    if (this.per) { for (const r of a.L) this.rivalQ(r, d); a.rt += d; const u = t - this.per; this.pel = { x: a.px + u * (2.600 - u) * a.qu, y: a.py + u * (1.800 - u * .600), z: .110 }; if (u > this.dura3(1.300)) { a.f = 'ver'; a.tv = t; this.vo3 = 0; this.msg = ''; this.camQ(); } return; }
    if (this.llego) { const u = t - this.llego; this.mx += a.hx * a.v * d; this.my += a.hy * a.v * d; a.v *= 1 - 1.200 * d; a.rt += d; for (const r of a.L) this.rivalQ(r, d); this.pel = { x: this.mx + a.hx * .850, y: this.my + a.hy * .850, z: .110 }; this.camQ(d); if (u > .950) this.fin({ r: 'gambeta', n: a.n, tot: a.n, fino: a.per, ab: a.C.ab }); return; }
    a.rt += d; const C = a.C, k = Math.min(C.F.length - 1.001, a.rt / APILA.DT), i = Math.max(0, k | 0), f = C.F[i], g = C.F[Math.min(i + 1, C.F.length - 1)]; this.mx = lerp(f[0], g[0], k - i); this.my = lerp(f[1], g[1], k - i); a.rj = f[2]; const h = C.F[Math.min(i + 9, C.F.length - 1)], l = Math.hypot(h[0] - this.mx, h[1] - this.my); if (l > .100) { const hx = (h[0] - this.mx) / l, hy = (h[1] - this.my) / l; a.dob = hx * -a.hy + hy * a.hx; a.hx = hx; a.hy = hy; }
    for (const r of a.L) { this.rivalQ(r, d); if (r.llega && !r.roba && !r.paso) { const fi = r.m.d < APILA.FINO; if (fi && !r.sl && a.rt > r.m.w - .120) { r.sl = 1; a.sl = t; } if (a.rt >= r.m.w + .060) this.pasoRival(r, fi); } }
    const o = .720 + .300 * Math.abs(Math.sin(t * 8)) + a.rj * .650; this.pel = { x: this.mx + a.hx * o, y: this.my + a.hy * o, z: .110 }; const paso = Math.floor(t * 2.800); if (paso !== this.tp) { this.tp = paso; SND.bote(.140); } this.camQ(d);
    if (a.rt >= C.T) { if (C.per) this.pierdeQ(a.L[C.per.j]); else { this.llego = t; a.ok = a.n; a.v = APILA.vel(this.sp.q); this.msg = C.ab ? 'Los pasaste, pero te abriste: hay que tirar el centro' : '¡Quedaste mano a mano!'; this.bueno = 1; SND.aplauso(1); this.p3?.est.alienta(1); } }
  },
  pasoRival(r, fi) { const a = this.apl; r.paso = 1; r.t1 = this.t; a.ok++; if (fi) { a.per++; a.lj = { t: this.t, dir: -(r.dir || 1), ru: a.per % 2 === 0 }; } a.txt = { t: this.t, s: fi ? a.lj.ru ? '¡Ruleta!' : pick(['¡Recorte!', '¡Finito!', '¡Enganche!']) : '¡Ole!', c: fi ? '#ffe04a' : '#7dff6a' }; SND.toca(); SND.aplauso(.250 + .180 * a.ok); vib(fi ? [20, 30, 20] : 15); this.p3?.est.alienta(.350 + .180 * a.ok); },
  pierdeQ(r) {
    const a = this.apl, rj = a.rj > 0; this.per = this.t; r.st = 'roba'; r.t1 = this.t; a.cul = r; a.pq = [this.mx, this.my]; a.px = this.pel.x; a.py = this.pel.y; a.qu = r.dir > 0 ? 1 : -1; this.msg = rj ? 'Doblaste de golpe y se te fue larga' : `Te la sacó ${APILA.ORD[a.ok]}`; this.bueno = 0; SND.kick(.400); SND.uh(); vib([40, 40, 80]);
    if (this.enTres) this.vo3 = { t: this.t, x: this.mx, y: this.my, em: [(r.dir || 1) * rnd(.400, 1.200), 2.300], a: (chance(.5) ? 1 : -1) * rnd(.900, 1.250) };
  },
  cierraQ() { this.fin({ r: 'gambetaMal', n: this.apl.ok, tot: this.apl.n }); },
  listaQ() { const a = this.apl, s = this.sp, L = this.espera ? [] : a.L; /* mientras espera no se ven: si no, se podría estudiar la jugada sin apuro */ return [...L.map(q => ({ id: q, x: q.x, y: q.y, k: s.rk, n: q.n, run: q.st === 'va', frente: 1, caido: q.st !== 'va' && q.ba ? .700 : 0 })), { id: this.arqQ, x: this.mx * .120, y: 1.200, k: s.gk, n: 1, gk: 1, frente: 1 }, { id: 'yo', x: this.mx, y: this.my, k: s.kit, n: s.num, run: a.f === 'corre' && !this.per, yo: 1, caido: this.per ? .900 : 0 }]; },
  /* ---- lo que se dibuja encima ---- */
  aroQ(x, y, r, col, bo, an = 3, g) { const P = Array.from({ length: 28 }, (_, i) => [x + Math.cos(i / 28 * 6.2832) * r, y + Math.sin(i / 28 * 6.2832) * r]); if (col) this.poli(P, col); if (bo) { if (g) this.c.setLineDash([7, 6]); this.poli(P, bo, an, 1); this.c.setLineDash([]); } },
  caminoQ(P, al = 1, an = 6) { if (P.length < 2) return; const c = this.c; c.save(); c.globalAlpha = al; c.lineCap = c.lineJoin = 'round'; this.poli(P, 'rgba(12,14,18,.700)', an + 4); this.poli(P, '#ffe04a', an); for (let i = 1; i < P.length; i++) if (P[i][2]) { let j = i; while (j < P.length - 1 && P[j + 1][2]) j++; this.poli(P.slice(i - 1, j + 1), '#ff5446', an + 1); i = j; } c.restore(); },
  barraQ(y, k, col) { const c = this.c, w = Math.min(260, this.W * .550), x = this.W / 2 - w / 2; c.fillStyle = 'rgba(12,14,18,.750)'; c.fillRect(x - 2, y - 2, w + 4, 12); c.fillStyle = col; c.fillRect(x, y, w * clamp(k, 0, 1), 8); },
  hudQ() {
    const c = this.c, W = this.W, H = this.H, a = this.apl, t = this.t; if (this.vo3) return;
    if (a.f === 'dib') {
      const AN = APILA.AN, Y = APILA.YF; this.poli([[-AN, Y], [AN, Y], [AN, Y - 1.200], [-AN, Y - 1.200]], 'rgba(125,255,106,.400)'); this.poli([[-AN, Y], [AN, Y]], '#7dff6a', 3);
      for (const r of a.L) { this.aroQ(r.x, r.y, r.R, 'rgba(255,70,60,.260)', 'rgba(255,110,90,.950)', 2.500); /* la flecha es lo que corre en un segundo */ const l = Math.hypot(r.vx, r.vy), ux = r.vx / l, uy = r.vy / l, x = r.x + r.vx, y = r.y + r.vy; this.poli([[r.x + ux * .600, r.y + uy * .600], [x, y]], '#fff', 4); this.poli([[x + ux * .800, y + uy * .800], [x - uy * .600, y + ux * .600], [x + uy * .600, y - ux * .600]], '#fff'); if (a.ay && a.so && a.tm < a.tm0) this.aroQ(r.x0 + r.vx * (a.w + a.so), r.y0 + r.vy * (a.w + a.so), r.R, 'rgba(255,224,74,.120)', 'rgba(255,224,74,.900)', 2, 1); }
      this.caminoQ(a.P); const u = a.T[a.T.length - 1], p = this.pr(u[0], u[1]); if (!a.tz) { c.strokeStyle = '#ffe04a'; c.lineWidth = 4; c.beginPath(); c.arc(p.x, p.y, 24 + 5 * Math.sin((a.tm0 - a.tm) * 8), 0, 7); c.stroke(); }
      this.cartel(this.objetivo, 30); this.barraQ(44, a.tm / a.tm0, a.tm < 1.200 ? '#ff5446' : '#fff'); this.barraQ(H - 20, 1 - a.ti / a.tinta, '#ffe04a'); this.cartel(a.sin ? 'Se te acabó el trazo: soltá' : a.av ? 'Empezá desde tu jugador' : a.ti ? 'Trazo que te queda' : PC ? 'Arrastrá desde tu jugador hasta la línea verde' : 'Arrastrá el dedo desde tu jugador hasta la línea verde', H - 30); return;
    }
    if (a.f === 'ver') { const r = a.cul, w = a.w0 + a.C.per.w; this.caminoQ(APILA.pule(a.T, this.sp.q), .900); this.aroQ(r.x0 + r.vx * w, r.y0 + r.vy * w, r.R, 'rgba(255,70,60,.280)', 'rgba(255,110,90,.950)', 3); const p = this.pr(...a.pq), z = 11; c.lineCap = 'round'; for (const [col, an] of [['rgba(12,14,18,.900)', 11], ['#fff', 5]]) { c.strokeStyle = col; c.lineWidth = an; c.beginPath(); c.moveTo(p.x - z, p.y - z); c.lineTo(p.x + z, p.y + z); c.moveTo(p.x + z, p.y - z); c.lineTo(p.x - z, p.y + z); c.stroke(); } this.cartel(`Acá te la sacó ${APILA.ORD[a.ok]}`, 62 + (this.sp.arr || 0), 1, '#ffb3a9'); this.cartel('El círculo es hasta donde llegaba en ese momento', H - 18); return; }
    /* cuántos van */ for (let i = 0; i < a.n; i++) { const x = W / 2 + (i - (a.n - 1) / 2) * 34; c.fillStyle = i < a.ok ? '#7dff6a' : 'rgba(255,255,255,.250)'; c.strokeStyle = 'rgba(12,14,18,.850)'; c.lineWidth = 2.500; c.beginPath(); c.arc(x, 34, 11, 0, 7); c.fill(); c.stroke(); if (i < a.ok) { c.strokeStyle = '#14161a'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 5, 34); c.lineTo(x - 1, 38.500); c.lineTo(x + 5.500, 29.500); c.stroke(); } }
    if (a.txt && t - a.txt.t < .700 && !this.msg) this.cartel(a.txt.s, H * .260 - (t - a.txt.t) * 18, 1, a.txt.c); if (this.per || this.llego) return; const i = a.C.F[Math.min(a.C.F.length - 1, (a.rt + .220) / APILA.DT | 0)][3]; this.caminoQ(a.C.A.slice(i), .450, 4);
  }
});
Object.assign(Jugada3D.prototype, {
  /* El gesto de cada uno. Devuelve hacia dónde mira */
  actQ(m, q, x, y) {
    const a = this.apl, t = this.t; m.lean = 0;
    if (q.id === 'yo') {
      if (this.per) { if (a.f === 'ver') { m.hace('lamento', { w: 1 }); return [x, y - 9]; } if (this.vo3) m.hace('caer', { d: .600, em: this.vo3.em }); else m.hace('lamento', { w: 1 }); return null; } if (a.f === 'dib') { if (m.ac) m.ac = null; return [x, y - 9]; }
      const w = a.lj, u = w ? (t - w.t) / .600 : 9; if (u < 1) { if (w.ru && !this.calmo) { const g = Math.atan2(a.hx, a.hy) + 6.283 * APILA.su(u) * w.dir; m.rum = g; m.hace('quiebra', { l: w.dir, d: .600, f: .500 }); return [x + Math.sin(g) * 5, y + Math.cos(g) * 5]; } m.hace('quiebra', { l: w.dir, d: .600, f: 1 }); m.lean = -w.dir * .300 * Math.sin(u * Math.PI); return [x + a.hx * 9, y + a.hy * 9]; }
      const g = clamp((a.dob || 0) * 9, -1, 1); a.gi = (a.gi || 0) + (g - (a.gi || 0)) * .150; m.lean = -a.gi * .300; if (m.ac && m.ac.n !== 'quiebra') m.ac = null; return [x + a.hx * 9, y + a.hy * 9];
    }
    if (q.id.e === 'g') { m.hace('lista'); return [this.mx, this.my]; } const r = q.id;
    if (r.st === 'va') { if (m.ac) m.ac = null; if (this.per && !r.paso) { m.hace('alerta'); return [this.mx, this.my]; } return null; }
    if (r.ba) { if (!r.E) return null; m.hace('barrer', { d: .400 }); return [r.E[0] + (r.E[0] - r.S[0]) * 3, r.E[1] + (r.E[1] - r.S[1]) * 3]; }
    if (r.paso && t - r.t1 > .250) { m.hace('lamento', { w: 0 }); return [this.pel.x, this.pel.y]; } m.hace('estira', { d: .300, w: 0 }); return [this.mx, this.my];
  }
});
Object.defineProperty(Jugada.prototype, 'enTres', { get() { return !!this.p3 || this.es3; }, configurable: true });
Object.defineProperty(Jugada3D.prototype, 'es3', { get() { return true; }, configurable: true });
