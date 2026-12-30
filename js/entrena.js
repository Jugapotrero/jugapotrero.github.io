/* Entrenamientos jugables: un ejercicio por atributo, con la misma pelota y los mismos controles del partido.
   Cada intento devuelve u, de 0 a 1. El promedio decide cuánto mejora esa semana (ENT.factor). */
const EJER = {
  rem: { n: 'Remate a los blancos', d: 'Cinco pelotas, un blanco cada vez. Cuanto más al centro le des, mejor. En las últimas hay muñecos adelante.', int: 5 },
  pas: { n: 'Pases entre estacas', d: 'Cinco pases: metela entre las dos estacas, por el medio y sin reventarla. En una hay muñecos y en la última las estacas se mueven.', int: 5 },
  gam: { n: 'Slalom de conos', d: 'Mantené apretado y corré hacia tu dedo. Pasá entre cada par de conos, sin voltearlos y rápido. Son dos vueltas.', int: 2 },
  vel: { n: 'Pique de 40 metros', d: 'Tocá izquierda y derecha, una y una, lo más rápido que puedas (en la compu, con las flechas). Corrés dos veces contra el más ligero del plantel.', int: 2 },
  fis: { n: 'Ida y vuelta', d: 'Tocá la pantalla (o la barra espaciadora) justo cuando pisás la línea. Cada vuelta es más rápida y al tercer error se terminó.', int: 1 },
  def: { n: 'Quites en serie', d: 'Cinco rivales te encaran, cada uno con más amagues. Mirá la pelota y mové el stick para donde salga.', int: 5 },
  arq: { n: 'Lluvia de remates', d: 'Cinco remates, cada uno más fuerte. Arrastrá al arquero hacia la pelota.', int: 5 }
};
const ENT = {
  id: at => at === 'def' && S.me.pos === 'ARQ' ? 'arq' : at,
  /* El ejercicio se pone más difícil a medida que mejorás */
  nivel: at => clamp(Math.floor((S.me.at[at] - 36) / 12), 0, 4),
  /* Hacerlo solo vale 1. Jugado va de 0,7 a 1,8 */
  factor: u => lerp(.7, 1.800, u),
  estrellas: u => u >= .85 ? 3 : u >= .6 ? 2 : u >= .3 ? 1 : 0,
  /* Los atributos que se entrenan esta semana, sin repetir */
  toca: ag => S.cfg.ent === 0 || S.me.les > 0 || S.b.fis < 10 ? [] : [...new Set(ag.filter(x => x.startsWith('ent:')).map(x => x.slice(4)))],
  /* Un partido de mentira: tu club contra las pecheras naranjas, en el predio */
  practica(at) { const M = S.me.club, k = kit(M), str = S.me.at[at], P = { ent: 1, m: { a: M, b: M }, mio: 0, E: [{ i: M, nm: cn(M), k, str }, { i: M, nm: 'Suplentes', k: ['l', parseInt(k[1].slice(0, 2), 16) > 170 && parseInt(k[1].slice(4), 16) < 120 ? '2f6fe0' : 'ff7a1a', '14161a'], str }], conv: { e: 'tit' }, min: 0, neutral: false }; P.Y = P.E[0]; P.R = P.E[1]; P.clima = climaDe({ a: M }); if (P.clima === 'niebla') P.clima = 'sol'; return P; },
  spec(P, at, i) {
    const e = this.id(at), nv = this.nivel(at), s = specJugada(P, 'tiro'), n = EJER[e].int, u = n > 1 ? i / (n - 1) : 0, o = { ...s, noche: false, niv: 5, ej: e, i, nv };
    if (e === 'def') return { ...o, k: 'quite', q: clamp(.72 - u * .4 - nv * .05, .06, .9), d: clamp(.2 + u * .5 + nv * .07, 0, 1) }; if (e === 'arq') return { ...o, k: 'atajada', q: clamp(.5 - nv * .06, .1, .9), d: clamp(.3 + u * .5 + nv * .08, 0, 1) };
    return { ...o, k: e === 'rem' ? 'libre' : 'pase', q: .94 }; /* en la práctica el azar casi no pesa: manda tu puntería */
  }
};

const conEjercicio = Base => class extends Base {
  /* ---------- escenarios ---------- */
  armar() {
    const e = this.sp.ej; this.con = []; if (e === 'def' || e === 'arq') { super.armar(); const { i, nv } = this.sp; if (e === 'arq') this.objetivo = 'Arrastrá al arquero hacia la pelota'; return; } this.at = []; this.gk = null; this.pel = { x: 0, y: 18, z: .11 }; this.lc = chance(.5) ? 1 : -1; this.est2 = null; this.bl = null; this['arma_' + e]();
  }
  /* Deja lista la pelota y al que patea, igual que en una jugada del partido */
  listo(bx, by, ux, uy) { Object.assign(this.pel, { x: bx, y: by, z: .11 }); this.pun = { ...this.pel }; this.yo = { x: bx - ux * .7 + uy * .35, y: by - uy * .7 - ux * .35 }; this.fase = 'apunta'; this.drag = null; if (this.camA && !this.alto) this.camara(...this.camA); this.llega(); }
  munecos(bx, by, tx, ty, dist, n, cor = 0) { const l = Math.hypot(tx - bx, ty - by), ux = (tx - bx) / l, uy = (ty - by) / l; for (let i = 0; i < n; i++) { const w = (i - (n - 1) / 2) * .78 + cor; this.at.push({ e: 'd', barr: 1, mani: 1, n: 4, x: bx + ux * dist - uy * w, y: by + uy * dist + ux * w }); } }
  arma_rem() {
    const { i, nv } = this.sp, s = this.lc, [bx, by] = [[0, 13], [s * 5, 15], [-s * 7, 16], [s * 3, 19.500], [-s * 6, 19]][i]; this.sp.k = i === 2 || i === 4 ? 'tiro' : 'libre'; const r = [1, .92, .84, .76, .68][nv], sd = i === 1 ? s : i === 2 ? s : chance(.5) ? 1 : -1, alto = i === 1 || i === 3 || i === 4 && chance(.5);
    this.bl = { x: sd * rnd(1.300, POSTE - r - .15), z: alto ? TRAV - r - .12 : r + .1, r }; if (i > 2) this.munecos(bx, by, this.bl.x * .6, 0, i === 3 ? 9.150 : 7, i === 3 ? 4 : 3, i === 3 ? 0 : sd * .5);
    this.objetivo = ['Dale al blanco', typeof GESTO !== 'undefined' && GESTO.on() ? 'Ahora arriba: llevá el trazo hasta el blanco' : 'Ahora arriba: pegale más abajo', 'Viene rodando: dale al blanco', 'Por arriba, sin pasarte de fuerza', 'La última: buscale la vuelta'][i]; const tx = bx * .3, l = Math.hypot(tx - bx, by), ux = (tx - bx) / l, uy = -by / l; this.camara(bx - ux * 8.500, by - uy * 8.500, 4.700, tx, 0, .32, 1.220); this.listo(bx, by, ux, uy);
  }
  arma_pas() {
    const { i, nv } = this.sp, d = [12, 17, 21, 19, 23][i], by = 38, bx = rnd(-4, 4), x = clamp(bx + this.lc * rnd(2, 3 + i), -9, 9), w = [3.800, 3.300, 2.900, 2.500, 2.200][nv]; this.est2 = { x, y: by - d, w, a: i === 4 ? 2.400 + nv * .3 : 0, f: rnd(6), v: 1 + nv * .08 };
    if (i === 3) this.munecos(bx, by, x, by - d, 6.500, 5); this.objetivo = ['Metela entre las estacas', 'Más lejos, con la misma puntería', 'Pase largo: medí la fuerza', 'Levantala por arriba de los muñecos', 'Se mueven: calculá dónde van a estar'][i]; const l = Math.hypot(x - bx, d); this.arriba((bx + x) / 2 * .7, by - d / 2, 0, -1, 24, d + 11); this.listo(bx, by, (x - bx) / l, -d / l);
  }
  /* Dónde están las estacas en un momento dado */
  estX(t = this.t) { const e = this.est2; return e.x + (e.a ? Math.sin(t * e.v + e.f) * e.a : 0); }
  arma_gam() {
    const { nv, i } = this.sp, n = 7, am = [2.200, 2.500, 2.800, 3.100, 3.400][nv] + i * .3, w = [3.400, 3.100, 2.800, 2.600, 2.400][nv]; this.fase = 'gamb'; this.df = []; this.arq0 = {}; this.mx = 0; this.my = 48; this.vx = this.vy = this.hx = 0; this.hy = -1; this.pu = []; let s = this.lc;
    for (let j = 0; j < n; j++) { const x = s * am * rnd(.8, 1.150), y = 42.500 - j * 4.600; this.pu.push({ x, y, w }); this.con.push({ x: x - w / 2, y }, { x: x + w / 2, y }); s = -s; } let L = 0, a = { x: 0, y: 48 }; for (const p of [...this.pu, { x: this.pu[n - 1].x, y: 12.500 }]) { L += Math.hypot(p.x - a.x, p.y - a.y); a = p; } this.ideal = L / 6.300; this.ok = this.mal = this.tir = 0; this.gt = 0; this.camGamb();
  }
  arma_vel() { this.fase = 'gamb'; this.df = []; this.arq0 = {}; this.mx = -1.700; this.my = 50; this.vv = 0; this.ry = 50; this.rv = 0; this.vr = [5.900, 6.200, 6.500, 6.800, 7.100][this.sp.nv] + this.sp.i * .25; this.ya = 1.500 + rnd(.9); this.pie = 0; this.pel = { x: 60, y: -30, z: .11 }; this.camVel(); }
  camVel() { this.arriba(0, Math.max(this.my, this.ry - 6) - 5, 0, -1, 14, 24); }
  arma_fis() { this.fase = 'gamb'; this.df = []; this.arq0 = {}; this.mx = -7; this.my = 30; this.pel = { x: 60, y: -30, z: .11 }; this.vu = 0; this.sig = 1.400 + this.durV(0); this.ini0 = 1.400; this.fal = 0; this.ok = 0; this.ven = [.165, .15, .135, .122, .11][this.sp.nv]; this.TOT = 14; this.arriba(0, 30, 0, -1, 19, 17); }
  durV(i) { return Math.max(.62, 1.620 - i * .075 - this.sp.nv * .04); }

  /* ---------- qué vale cada intento ---------- */
  quien(P, fin) {
    const r = super.quien(P, fin), e = this.est2; if (!e) return r; if (r.r === 'nadie') r.t = Math.min(r.t, 2.200);
    for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; if (b[0] >= r.t && r.a) break; if (a[2] > e.y && b[2] <= e.y) { const x = this.estX(this.t + b[0]), dx = Math.abs(b[1] - x); return { r: 'cruza', t: b[0] + .5, x: b[1], y: b[2], z: b[3], dx, v: b[4] }; } } return r;
  }
  desenlace() {
    const r = this.res; let u = 0, m = ''; if (this.bl) {
      const b = this.bl, d = r.r === 'gol' ? Math.hypot(r.x - b.x, r.z - b.z) - .06 : 9; [u, m] = d < b.r * .5 ? [1, '¡En el centro!'] : d < b.r ? [.8, '¡Blanco!'] : d < b.r + .7 ? [.5, 'Gol, cerquita del blanco'] : r.r === 'gol' ? [.3, 'Gol, pero lejos del blanco'] : r.r === 'palo' ? [.2, '¡Al palo!'] : r.a ? [0, 'Le diste al muñeco'] : [0, 'Afuera']; if (u >= .8) { b.hit = this.t; SND.manos(); } if (r.r === 'palo') SND.palo();
    } else if (this.est2) { const w = this.est2.w / 2; [u, m] = r.a ? [0, 'La paró el muñeco'] : r.r !== 'cruza' ? [0, 'Se quedó corta'] : r.dx > w ? r.dx < w + 1 ? [.3, 'Pasó rozando la estaca'] : [0, 'Desviado'] : r.z > 2.100 ? [.2, 'Pasó muy alta'] : r.v > 17.500 ? [.5, 'Adentro, pero fue un misil'] : r.dx < w * .5 ? [1, '¡Por el medio!'] : [.8, '¡Adentro!']; }
    this.msg = m; this.bueno = u >= .5; if (u >= .8) { SND.toca(); this.golpe?.(.03, .16, .03, 35); } else if (r.a) SND.kick(.3); return { r: 'ent', u };
  }
  toque1() { if (this.sal && this.t - this.t2 > .3) this.fin(this.sal); }
  /* En la práctica nadie llega al rebote ni tira al arco */
  fuera() { return false; }

  /* ---------- corridas ---------- */
  down(x, y) { const e = this.sp.ej; if (e === 'vel') return this.pisa(x < this.W / 2 ? -1 : 1); if (e === 'fis') return this.pique(); super.down(x, y); }
  key(k) { const e = this.sp.ej; if (e === 'vel') { if (k.startsWith('Arrow')) this.pisa(k === 'ArrowLeft' ? -1 : 1); return; } if (e === 'fis') { if (!k.startsWith('Arrow')) this.pique(); return; } super.key(k); }
  pisa(p) { if (this.t < this.ya || this.llego || p === this.pie) return; this.pie = p; this.vv += 1.450 * (1 - this.vv / 9.600); this.tk = this.t; SND.bote(.12); }
  /* Un toque en la ida y vuelta: vale si cae cerca del momento en que pisa la línea */
  pique() { if (this.llego || this.t < this.ini0 + .2) return; const a = this.t - this.sig, b = this.ult ? this.t - this.ult.t : 9; if (this.ult && !this.ult.ok && b <= this.ven) { this.ult.ok = 1; return this.pisaL(b); } if (Math.abs(a) <= this.ven && !this.ya1) { this.ya1 = 1; return this.pisaL(a); } if (this.ult?.ok && b < .25) return; this.falla('Antes de tiempo'); if (this.sig - this.t < this.durV(this.vu) * .5) this.ya1 = 2; }
  pisaL(d) { const j = Math.abs(d) < this.ven * .5; this.ok++; this.jus = (this.jus || 0) + (j ? 1 : .75); this.fin1 = { t: this.t, s: j ? '¡Justo!' : 'Bien', c: '#7dff6a' }; SND.toca(); vib(14); }
  falla(s) { this.fal++; this.fin1 = { t: this.t, s, c: '#ff8a7e' }; SND.uh(); vib(50); if (this.fal >= 3) this.termina('No va más: tercer error'); }
  termina(m, u) { this.llego = this.t; this.msg = m; this.u = u; }
  corre(d) {
    const e = this.sp.ej; if (this.llego && this.t - this.llego > 1.500) return this.fin({ r: 'ent', u: clamp(this.u ?? (this.jus || 0) / this.TOT, 0, 1) });
    if (e === 'gam') {
      if (!this.arr) { if (this.fz || this.kt > this.t) this.arr = this.t; else return this.camGamb(); } const y0 = this.my, x0 = this.mx; this.mueve(d, this.llego); const v = Math.hypot(this.vx, this.vy), paso = Math.floor(this.t * 2.600); if (paso !== this.tp && v > 2) { this.tp = paso; SND.bote(.15); }
      for (const c of this.con) if (!c.ca && Math.hypot(this.mx - c.x, this.my - c.y) < .55) { c.ca = this.t; c.dx = Math.sign(c.x - this.mx) || 1; this.tir++; this.vx *= .45; this.vy *= .45; SND.kick(.2); vib(30); }
      if (!this.llego) { const p = this.pu[this.gt]; if (p && y0 > p.y && this.my <= p.y) { const x = lerp(x0, this.mx, (y0 - p.y) / Math.max(.001, y0 - this.my)); p.r = Math.abs(x - p.x) < p.w / 2 ? 1 : -1; if (p.r > 0) { this.ok++; SND.tick(); } else { this.mal++; SND.uh(); } this.gt++; }
        const T = this.t - this.arr; if (this.my <= 12.500 || T > 22) { const n = this.pu.length, ve = clamp((this.ideal * 2.100 - T) / (this.ideal * .8), 0, 1), u = clamp((this.ok / n - this.tir * .07) * (.6 + .4 * ve), 0, 1); this.bueno = u >= .5; this.termina(`${this.ok} de ${n} en ${nota(T)} s`, u); if (u >= .8) SND.toca(); } }
      return this.camGamb();
    }
    if (e === 'vel') {
      if (this.t >= this.ya && !this.pit) { this.pit = 1; SND.pito(); } if (this.t >= this.ya) { this.vv = Math.max(0, this.vv - this.vv * (this.llego ? 2 : .5) * d); this.my -= this.vv * d; const T = this.t - this.ya - .18; if (T > 0) this.rv += (this.vr - this.rv) * (1 - Math.exp(-d * 1.700)); this.ry -= this.rv * (this.llego ? .8 : 1) * d; }
      if (!this.llego && (this.my <= 10 || this.ry <= 2)) { const g = this.ry - this.my, u = clamp(.76 + g * .05, 0, 1), T = nota(this.t - this.ya); this.bueno = g > 0; this.termina(this.my > 10 ? 'Te sacó una cuadra' : g > 0 ? `¡Le ganaste! ${T} s` : `Perdiste por ${nota(-g)} m`, u); if (g > 0) SND.toca(); } return this.camVel();
    }
    /* Ida y vuelta: la posición sale del reloj, así el toque y la línea coinciden siempre */
    if (this.llego || this.t < this.ini0) return; if (this.ult && !this.ult.ok && this.t - this.ult.t > this.ven) { this.ult.ok = 2; this.falla('Tarde'); if (this.llego) return; }
    if (this.t >= this.sig) { this.ult = { t: this.sig, ok: this.ya1 }; this.ya1 = 0; this.vu++; if (this.vu >= this.TOT) { this.fdl = this.sig; } this.ida = this.sig; this.sig += this.durV(this.vu); SND.bote(.3); }
    if (this.fdl && this.t - this.fdl > this.ven + .02) { this.mx = this.TOT % 2 ? 7 : -7; this.bueno = this.ok >= 9; return this.termina(`${this.ok} de ${this.TOT} vueltas a tiempo`); } if (this.fdl) return; const a = this.ida ?? this.ini0, k = clamp((this.t - a) / (this.sig - a), 0, 1), s = this.vu % 2 ? 1 : -1; this.mx = lerp(s * 7, -s * 7, k);
  }
  lista() {
    const e = this.sp.ej, yo = { id: 'yo', x: this.mx, y: this.my, k: this.sp.kit, n: this.sp.num, run: 1, yo: 1 }; if (e === 'fis') return [yo]; if (e === 'vel') return [yo, { id: 'rv', x: 1.700, y: this.ry, k: this.sp.rk, n: 11, run: 1, st: 'va' }]; const D = super.lista(); return e === 'gam' ? D.filter(q => q.id === 'yo') : D.filter(q => !q.a?.mani);
  }

  /* ---------- dibujo ---------- */
  hud() {
    const c = this.c, W = this.W, H = this.H, e = this.sp.ej; this.marcas(); if (this.fase !== 'gamb') return super.hud();
    const oro = '#ffe04a', bot = (x, t, on) => { const r = Math.min(58, W * .13), y = H - r - 26; c.fillStyle = on ? oro : 'rgba(12,14,18,.72)'; c.strokeStyle = on ? '#fff' : 'rgba(255,255,255,.55)'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); c.fillStyle = on ? '#14161a' : '#fff'; c.font = `900 ${r * .42}px Big Shoulders, Impact, Arial`; c.textAlign = 'center'; c.fillText(t, x, y + r * .15); };
    if (this.msg) return this.cartel(this.msg, H * .3, 1, this.bueno ? oro : '#fff');
    if (e === 'gam') { if (this.fz) { c.strokeStyle = 'rgba(255,224,74,.95)'; c.lineWidth = 3; c.beginPath(); c.arc(this.fz.x, this.fz.y, 24 + Math.sin(this.t * 9) * 3, 0, 7); c.stroke(); } this.cartel(this.arr ? `${nota(this.t - this.arr)} s` : 'Pasá entre los conos amarillos', 30); if (!this.arr) this.cartel('Mantené apretado para arrancar', H - 18); }
    else if (e === 'vel') { bot(W * .5 - Math.min(150, W * .28), 'IZQ', this.pie !== -1); bot(W * .5 + Math.min(150, W * .28), 'DER', this.pie === -1 || !this.pie); const f = this.t - this.ya; if (f < 0) this.cartel(this.t < .7 ? 'En sus marcas' : 'Listos…', H * .3, 1); else if (f < .7) this.cartel('¡Ya!', H * .3, 1, oro); else this.cartel(this.my < this.ry ? `Vas adelante por ${nota(this.ry - this.my)} m` : `Te lleva ${nota(this.my - this.ry)} m`, 30); }
    else { this.cartel(`Vuelta ${Math.min(this.TOT, this.vu + 1)} de ${this.TOT}`, 30); const f = this.fin1; if (f && this.t - f.t < .6) this.cartel(f.s, H * .24, 1, f.c); else if (this.vu < 2) this.cartel(this.t < this.ini0 ? 'Preparate…' : 'Tocá justo cuando pisa la línea', H - 58); for (let i = 0; i < 3; i++) { const x = W / 2 + (i - 1) * 32; c.fillStyle = i < this.fal ? '#ff5446' : 'rgba(255,255,255,.3)'; c.strokeStyle = 'rgba(12,14,18,.8)'; c.lineWidth = 2; c.beginPath(); c.arc(x, H - 26, 10, 0, 7); c.fill(); c.stroke(); } }
  }
  /* Marcas sobre el pasto, iguales en 2D y en 3D */
  marcas() {
    const e = this.sp.ej, c = this.c, k = .5 + .5 * Math.sin(this.t * 5), cam = this.cam, mv = this.alto && this.fase === 'vuela' && this.pan; if (mv) this.cam = { ...cam, x: cam.x + mv[0], y: cam.y + mv[1] };
    if (this.est2) { const s = this.est2, x = this.estX(), h = s.w / 2; this.poli([[x - h, s.y - .5], [x + h, s.y - .5], [x + h, s.y + .5], [x - h, s.y + .5]], `rgba(255,224,74,${(.3 + k * .25).toFixed(2)})`); this.poli([[x - h / 2, s.y - .5], [x + h / 2, s.y - .5], [x + h / 2, s.y + .5], [x - h / 2, s.y + .5]], `rgba(125,255,106,${(.35 + k * .25).toFixed(2)})`); if (!this.p3) for (const o of [-1, 1]) this.punta(x + o * h, s.y, '#ff7a1a', .3); }
    if (e === 'gam') { const p = this.pu[this.gt]; if (p && !this.llego) this.poli([[p.x - p.w / 2, p.y], [p.x + p.w / 2, p.y]], `rgba(255,224,74,${(.55 + k * .4).toFixed(2)})`, 6); for (const q of this.pu) if (q.r) this.poli([[q.x - q.w / 2, q.y], [q.x + q.w / 2, q.y]], q.r > 0 ? 'rgba(125,255,106,.6)' : 'rgba(255,84,70,.6)', 4); this.poli([[-9, 12.500], [9, 12.500]], 'rgba(255,255,255,.95)', 5); if (!this.p3) for (const q of this.con) this.punta(q.x + (q.ca ? q.dx * .5 : 0), q.y, '#ffd23f', .26); }
    if (e === 'vel') { for (const x of [-3.400, 0, 3.400]) this.poli([[x, 50.500], [x, 6]], 'rgba(255,255,255,.55)', 2); this.poli([[-3.400, 10], [3.400, 10]], '#ffe04a', 6); }
    if (e === 'fis') { const v = this.vu % 2 ? -1 : 1, r = this.sig - this.t, a = this.llego || this.t < this.ini0 ? 0 : clamp(1 - r / .7, 0, 1); for (const o of [-1, 1]) { const on = o === v && a > 0, col = on ? r < this.ven ? 'rgba(125,255,106,1)' : `rgba(255,224,74,${(.45 + a * .5).toFixed(2)})` : 'rgba(255,255,255,.5)'; this.poli([[o * 7, 27], [o * 7, 33]], col, on ? 9 : 4); if (!this.p3) for (const y of [27, 33]) this.punta(o * 7, y, '#ffd23f', .26); } const p = this.pr(v * 7, 30), q = p.s; if (a > 0) { c.strokeStyle = r < this.ven ? '#7dff6a' : '#ffe04a'; c.lineWidth = 4; c.beginPath(); c.arc(p.x, p.y, q * lerp(3.200, 1.050, clamp(1 - r / .7, 0, 1)), 0, 7); c.stroke(); } }
    this.cam = cam; if (this.p3) return; for (const a of this.at) if (a.mani) { const p = this.pr(a.x, a.y), s = p.s; if (this.alto) { c.fillStyle = '#ffc72e'; c.beginPath(); c.ellipse(p.x, p.y, s * .7, s * .35, 0, 0, 7); c.fill(); } else { c.fillStyle = '#ffc72e'; c.beginPath(); c.roundRect(p.x - s * .26, p.y - s * 1.700, s * .52, s * 1.500, s * .2); c.arc(p.x, p.y - s * 1.900, s * .19, 0, 7); c.fill(); } }
    const b = this.bl; if (b && !this.alto) for (const [q, f] of [[1, '#e0352b'], [.72, '#fff'], [.45, '#e0352b']]) { const p = this.pr(b.x, 0, b.z); c.fillStyle = f; c.beginPath(); c.arc(p.x, p.y, p.s * b.r * q, 0, 7); c.fill(); }
  }
  punta(x, y, col, r) { const p = this.pr(x, y), c = this.c; c.fillStyle = col; c.strokeStyle = 'rgba(12,14,18,.7)'; c.lineWidth = 2; c.beginPath(); c.arc(p.x, p.y, Math.max(4, p.s * r), 0, 7); c.fill(); c.stroke(); }
  /* Los conos, estacas, muñecos y blancos de verdad, en 3D */
  dibujar() { if (this.p3 && T3.listo) this.cosas(); super.dibujar(); }
  cosas() {
    let g = this.g3; if (!g) {
      g = this.g3 = new T.Group(); const cono = (x, y, c) => { const o = O3.cono(0, 0, c); o.scale.setScalar(this.alto ? 2.400 : 1); o.position.set(x, 0, y); g.add(o); return o; }, e = this.sp.ej;
      if (this.bl) { const b = this.bl, tx = T3.tex(256, 256, c => { [[128, '#e0352b'], [98, '#fff'], [72, '#e0352b'], [57, '#ffe04a']].forEach(([r, f]) => { c.fillStyle = f; c.beginPath(); c.arc(128, 128, r, 0, 7); c.fill(); }); }), m = this.b3 = new T.Mesh(new T.CircleGeometry(b.r, 40), new T.MeshBasicMaterial({ map: tx, transparent: true, side: 2 })); m.position.set(b.x, b.z, -.02); g.add(m); }
      for (const a of this.at) if (a.mani) { const m = new T.Group(), M = T3.mat({ color: 0xffc72e, roughness: .55 }); m.add(O3.redon(.54, 1.350, .14, .2, M, 0, 1.080, 0), O3.bola(.19, M, 0, 1.900, 0), O3.C(.04, .04, .5, 0x9aa3a8, 0, .25, 0, 8), O3.C(.28, .32, .08, 0x22262c, 0, .04, 0, 20)); m.position.set(a.x, 0, a.y); m.rotation.y = Math.atan2(this.pel.x - a.x, this.pel.y - a.y); if (this.alto) m.scale.set(1.300, 1, 2.600); g.add(m); }
      if (this.est2) this.e3 = [-1, 1].map(() => { const m = new T.Group(); m.add(O3.C(.07, .07, 2, 0xff7a1a, 0, 1, 0, 12), O3.C(.32, .36, .12, 0x22262c, 0, .06, 0, 20), O3.bola(.17, 0xffffff, 0, 2.050, 0)); g.add(m); return m; });
      for (const q of this.con) q.m = cono(q.x, q.y, 0xffd23f); if (e === 'gam' || e === 'vel') for (const x of [-9, 9]) cono(e === 'vel' ? x * .42 : x, e === 'vel' ? 10 : 12.500, 0xff6a1f); if (e === 'fis') for (const x of [-7, 7]) for (const y of [26.500, 33.500]) cono(x, y, 0xffd23f); this.p3.escena.add(g);
    }
    if (this.e3) { const x = this.estX(), h = this.est2.w / 2; this.e3.forEach((m, i) => m.position.set(x + (i ? h : -h), 0, this.est2.y)); } if (this.b3 && this.bl.hit) { const u = this.t - this.bl.hit; this.b3.scale.setScalar(1 + Math.exp(-u * 5) * Math.sin(u * 22) * .18); this.b3.position.z = -.02 - Math.min(.5, u * 1.500); }
    for (const q of this.con) if (q.ca && q.m) { const u = Math.min(1, (this.t - q.ca) / .25); q.m.rotation.z = -q.dx * u * 1.500; q.m.position.x = q.x + q.dx * u * .6; }
  }
  fin(r) { if (this.vivo && this.g3) { this.g3.removeFromParent(); T3.libera(this.g3); this.g3 = null; } super.fin(r); }
};
const Ejercicio = conEjercicio(Jugada), Ejercicio3D = conEjercicio(Jugada3D);
/* De lo que devuelve cada jugada a un puntaje de 0 a 1 */
const valeU = r => r.r === 'ent' ? r.u : { quite: 1, lateral: .5, ataja: 1 }[r.r] || 0;

/* ---------- Pantallas ---------- */
/* Pregunta si querés jugar el entrenamiento de la semana. Devuelve { at, u } o nada si sale solo */
async function entrenar(ag) {
  const L = ENT.toca(ag); if (!L.length) return null; let at = L.find(x => x === S.fl.entU) && L.length > 1 ? L[(L.indexOf(S.fl.entU) + 1) % L.length] : L[0];
  const va = await espera('', (d, f) => {
    const pone = () => { const e = ENT.id(at), E = EJER[e], rc = S.rec?.[e]; d.innerHTML = `<div class="habla">${FOTO.obj(objAcc('ent:' + at))}<div><p class="quien">Entrenar ${atrN(at).toLowerCase()}</p><h2>${E.n}</h2></div></div>${L.length > 1 ? `<div class="seg">${L.map(x => `<button data-at="${x}" aria-pressed="${x === at}">${atrN(x)}</button>`).join('')}</div>` : ''}<p class="x">${E.d}</p><p class="mut">${rc ? `Tu récord: ${rc} de 100. ` : ''}Dificultad ${ENT.nivel(at) + 1} de 5. Si te sale bien, esta semana mejorás hasta un 80% más.</p><div class="bots"><button class="bt pri" id="si">Entrenar</button><button class="bt sec" id="no">Que salga solo</button></div>`; FOTO.revela(d); $$('[data-at]', d).forEach(b => b.onclick = () => { at = b.dataset.at; pone(); }); $('#si', d).onclick = () => f(true); $('#no', d).onclick = () => f(false); }; pone();
  }, 'entr', 1); S.fl.entU = at; if (!va) { V3.fondo(); return null; }
  const e = ENT.id(at), E = EJER[e], r = await practicar(at), u = r.u, pt = Math.round(u * 100), es = ENT.estrellas(u), rec = S.rec ||= {}, nuevo = !r.dejo && pt > (rec[e] || 0) && pt > 0, prev = rec[e]; if (nuevo) rec[e] = pt; if (pt >= 100) logro('perf' + e, `Práctica perfecta: ${E.n.toLowerCase()}`);
  const f = Math.round((ENT.factor(u) - 1) * 100);
  await espera(`<div class="habla">${FOTO.obj(objAcc('ent:' + at))}<div><p class="quien">${E.n}</p><h2>${r.dejo ? 'Te fuiste antes' : ['Un desastre', 'Se puede mejorar', 'Muy buena práctica', '¡Una máquina!'][es]}</h2></div></div><div class="punt"><b class="num">${pt}</b><div>de 100<span>${[0, 1, 2].map(i => `<svg class="est ${i < es ? 'si' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC.fam}"/></svg>`).join('')}</span></div></div>${nuevo ? `<p class="x"><b>${prev ? `Nuevo récord: antes tenías ${prev}` : 'Primera marca guardada'}</b></p>` : ''}<p>${f > 0 ? `${atrN(at)} mejora un ${f}% más esta semana.` : f < 0 ? `${atrN(at)} mejora un ${-f}% menos esta semana.` : 'Mejorás lo de siempre.'}${es === 3 ? ' El DT tomó nota.' : ''}</p><button class="bt pri gde" id="ok">Seguir</button>`, (d, q) => $('#ok', d).onclick = q, 'entr'); return { at, u };
}
/* Juega todos los intentos seguidos */
function practicar(at) {
  return new Promise(fin => {
    const P = ENT.practica(at), e = ENT.id(at), E = EJER[e], k = colK(P.Y.k), el = document.createElement('div'); el.className = 'par prac'; document.body.append(el); document.body.style.overflow = 'hidden'; MUS.calla(); SND.tam = .3; SND.loc = true;
    el.innerHTML = `<div class="marc"><div style="--k:${k.a}">${camiseta(P.Y.k, 38)}<span>${E.n}</span></div><div class="gol num"><span id="eP">0</span><small>puntos</small></div><div style="--k:#ffe04a"><span class="ints" role="img">${'<i></i>'.repeat(E.int)}</span></div></div><div class="cuer enj"><div class="lien"></div></div><button class="pau" id="si" aria-label="Dejar el entrenamiento">${ico('x')}</button>`;
    const li = $('.lien', el), U = []; let p3 = null, J = null, ya = false; const arma3 = () => { if (T3.activo) try { V3.descansa(); p3 = new Partido3D(P); p3.montar(li); } catch (x) { console.warn('práctica 3D', x); p3 = null; } };
    const marca = () => { $('#eP', el).textContent = Math.round(U.reduce((a, b) => a + b, 0) / E.int * 100); $$('.ints i', el).forEach((i, n) => i.className = n < U.length ? U[n] >= .8 ? 'b' : U[n] >= .3 ? 'm' : 'n' : n === U.length ? 'va' : ''); $('.ints', el).setAttribute('aria-label', `Intento ${Math.min(E.int, U.length + 1)} de ${E.int}`); };
    const cierraP = dejo => { if (ya) return; ya = true; removeEventListener('keydown', tecla); const j = J; J = null; if (j) { j.cb = () => { }; j.fin(null); } SND.sale(); p3?.fin(); el.remove(); document.body.style.overflow = ''; V3.fondo('charla'); fin({ u: U.reduce((a, b) => a + b, 0) / E.int, dejo }); }, tecla = x => { if (x.key === 'Escape') cierraP(true); };
    const va = () => { marca(); if (U.length >= E.int) return cierraP(false); $('.jug', li)?.remove(); li.insertAdjacentHTML('beforeend', `<canvas class="jug" tabindex="0" aria-label="${E.n}"></canvas>`); const con3 = p3 && T3.listo; J = new (con3 ? Ejercicio3D : Ejercicio)($('.jug', li), ENT.spec(P, at, U.length), r => { J = null; if (ya || !r) return; U.push(valeU(r)); va(); }, p3); window.__J = J; };
    addEventListener('keydown', tecla); $('#si', el).onclick = () => cierraP(true); if (T3.listo || T3.pref() === '2d') { arma3(); va(); } else T3.asegura().then(() => { if (!ya) { arma3(); va(); } });
  });
}
