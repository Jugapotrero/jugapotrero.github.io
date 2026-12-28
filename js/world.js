/* El mundo: categorías, fixtures, tablas, eliminatorias, ascensos y mercado de la IA */
const LG = {
  lpf: { n: 'Liga Profesional', s: 'Primera', niv: 1, wage: 6000, base: 70 }, nac: { n: 'Primera Nacional', s: 'Nacional', niv: 2, wage: 1300, base: 61 },
  bm: { n: 'Primera B', s: 'B Metro', niv: 3, wage: 480, base: 54 }, fa: { n: 'Torneo Federal A', s: 'Federal A', niv: 3, wage: 440, base: 53 },
  c: { n: 'Primera C', s: 'Primera C', niv: 4, wage: 230, base: 47 }, pa: { n: 'Promocional Amateur', s: 'Promocional', niv: 5, wage: 95, base: 42 }, reg: { n: 'Regional Amateur', s: 'Regional', niv: 5, wage: 70, base: 40 }
};
const LGS = Object.keys(LG);
/* Campos de cada club en DB.clubs */
const F = { nm: 0, full: 1, city: 2, prov: 3, st: 4, cap: 5, lg: 6, liga: 7, k: 8, base: 11, ap: 12, dt: 13, ind: 14, real: 15 };
const club = i => DB.clubs[i];
const cn = i => club(i)[F.nm];
/* La camiseta lleva pegado el número de club para encontrar el diseño real */
const kit = i => { const c = club(i), k = [c[8], c[9], c[10]]; k.i = i; return k; };
const lgOf = i => S.w.lg[i];
const squad = i => S.w.sq[i];
const POSN = ['ARQ', 'DEF', 'MED', 'DEL'];
const NORTE = ['Jujuy', 'Salta', 'Tucumán', 'Santiago del Estero', 'Catamarca', 'La Rioja', 'Formosa', 'Chaco', 'Corrientes', 'Misiones', 'Entre Ríos', 'Santa Fe', 'Córdoba', 'San Juan', 'Mendoza', 'San Luis', 'La Pampa', 'CABA', 'Buenos Aires', 'Neuquén', 'Río Negro', 'Chubut', 'Santa Cruz', 'Tierra del Fuego'];
const SEM = { ap: [4, 22], cl: [25, 39], fin: 44 };
const COPA_WK = [8, 13, 20, 28, 34, 38];
const CLASICOS = [['Boca Juniors', 'River Plate'], ['Racing Club', 'Independiente'], ['San Lorenzo', 'Huracán'], ['Rosario Central', "Newell's Old Boys"], ['Estudiantes (LP)', 'Gimnasia y Esgrima (LP)'], ['Lanús', 'Banfield'], ['Talleres (C)', 'Belgrano'], ['Colón', 'Unión'], ['Vélez Sarsfield', 'Ferro Carril Oeste'], ['Platense', 'Tigre'], ['Godoy Cruz', 'Independiente Rivadavia'], ['Gimnasia y Esgrima (Mza)', 'Independiente Rivadavia'], ['Atlético Tucumán', 'San Martín (T)'], ['Central Córdoba', 'Mitre (SdE)'], ['Instituto', 'Racing (C)'], ['Chacarita Juniors', 'Atlanta'], ['Quilmes', 'Argentino de Quilmes'], ['Los Andes', 'Temperley'], ['Nueva Chicago', 'All Boys'], ['Deportivo Morón', 'Almirante Brown'], ['Arsenal', 'Defensa y Justicia'], ['Gimnasia y Tiro', 'Juventud Antoniana'], ['Central Norte', 'Juventud Antoniana'], ['Olimpo', 'Villa Mitre'], ['Defensores de Belgrano', 'Excursionistas'], ['Argentino (R)', 'Central Córdoba (R)'], ['Douglas Haig', 'El Linqueño'], ['Dock Sud', 'San Telmo'], ['Deportivo Laferrere', 'Almirante Brown'], ['Villa Dálmine', 'Defensores Unidos'], ['Chaco For Ever', 'Sarmiento (Resistencia)'], ['Alvarado', 'Kimberley'], ['Aldosivi', 'Alvarado'], ['Argentinos Juniors', 'Platense'], ['Sacachispas', 'Deportivo Riestra'], ['Colegiales', 'Platense'], ['Deportivo Español', 'Sportivo Italiano'], ['San Miguel', 'Juventud Unida (San Miguel)']];
const esClasico = (a, b) => { const x = cn(a), y = cn(b); return CLASICOS.some(([p, q]) => (p === x && q === y) || (p === y && q === x)); };

function newWorld() {
  const w = { y: DB.season, wk: 1, lg: DB.clubs.map(c => c[F.lg]), base: DB.clubs.map(c => c[F.base]), sq: DB.squads.map(q => q.map(p => [p[0], p[1], p[2], p[3], 0])), str: [], comps: [], news: [], camp: {}, hist: [], u5: [], cr: {}, cr0: DB.season };
  return w;
}
function fuerza(i) { const q = squad(i).map(p => p[3]).sort((a, b) => b - a).slice(0, 15); return q.reduce((a, b) => a + b, 0) / (q.length || 1); }
function calcFuerzas() { S.w.str = DB.clubs.map((_, i) => +fuerza(i).toFixed(2)); }
const deLiga = lg => DB.clubs.map((_, i) => i).filter(i => S.w.lg[i] === lg);

/* Todos contra todos por el método del círculo */
function robin(t, vueltas) {
  t = shuffle([...t]); if (t.length % 2) t.push(-1); const n = t.length, R = [];
  for (let r = 0; r < n - 1; r++) { const f = []; for (let i = 0; i < n / 2; i++) { let a = t[i], b = t[n - 1 - i]; if (a < 0 || b < 0) continue; if ((r + i) % 2) [a, b] = [b, a]; f.push([a, b]); } R.push(f); t.splice(1, 0, t.pop()); }
  return vueltas === 2 ? R.concat(R.map(f => f.map(([a, b]) => [b, a]))) : R;
}
const repartir = (n, sl) => Array.from({ length: n }, (_, i) => sl[n === 1 ? 0 : Math.round(i * (sl.length - 1) / (n - 1))]);
const semanas = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const zona = (n, t, fx, wk) => ({ n, t, fx, wk, tb: Object.fromEntries(t.map(i => [i, [0, 0, 0, 0, 0, 0]])) });
const geo = (a, b) => { const x = club(a), y = club(b); return NORTE.indexOf(x[F.prov]) - NORTE.indexOf(y[F.prov]) || x[F.liga].localeCompare(y[F.liga]) || x[F.city].localeCompare(y[F.city]) || a - b; };
const trozos = (t, k) => { const o = []; for (let i = 0; i < t.length; i += k) o.push(t.slice(i, i + k)); return o; };

function armarTemporada() {
  const w = S.w, A = semanas(...SEM.ap), C = semanas(...SEM.cl), AC = A.concat(C); w.comps = []; w.camp = {}; w.gol = {};
  const add = (id, lg, n, zs) => w.comps.push({ id, lg, n, z: zs, ko: null });
  const L = deLiga('lpf'), r = robin(L, 1);
  add('ap', 'lpf', 'Torneo Apertura', [zona('Tabla', L, r.slice(0, 15), semanas(4, 18))]);
  const cl = r.slice(15).map(f => f.map(([a, b]) => [b, a])); cl.push(r[ri(0, 14)].map(([a, b]) => [b, a]));
  add('cl', 'lpf', 'Torneo Clausura', [zona('Tabla', L, cl, C)]);
  const dos = (lg, id, k) => { const t = shuffle(deLiga(lg)), m = Math.ceil(t.length / 2); add(id, lg, LG[lg].n, ['A', 'B'].map((n, i) => { const q = i ? t.slice(m) : t.slice(0, m), fx = robin(q, 2); return zona('Zona ' + n, q, fx, repartir(fx.length, k)); })); };
  dos('nac', 'nac', AC);
  { const t = deLiga('bm'), fx = robin(t, 1); add('bm', 'bm', 'Primera B', [zona('Tabla', t, fx, repartir(fx.length, AC))]); }
  add('fa', 'fa', 'Torneo Federal A', trozos(deLiga('fa').sort(geo), 9).map((q, i) => { const fx = robin(q, 2); return zona('Zona ' + (i + 1), q, fx, repartir(fx.length, AC)); }));
  dos('c', 'c', AC); dos('pa', 'pa', AC);
  add('reg', 'reg', 'Regional Amateur', trozos(deLiga('reg').sort(geo), 4).map((q, i) => { const fx = robin(q, 2); return zona('Zona ' + (i + 1), q, fx, repartir(fx.length, C.slice(0, 13))); }));
  const M = S.me.club; if (M >= 0 && lgOf(M) === 'reg') armarLigaLocal(M);
  /* Copa Argentina: 64 equipos */
  const top = (lg, n) => shuffle(deLiga(lg)).sort((a, b) => w.str[b] - w.str[a] + rnd(-4, 4)).slice(0, n);
  const cu = [...top('lpf', 30), ...top('nac', 15), ...top('bm', 7), ...top('fa', 8), ...top('c', 4)];
  w.comps.push({ id: 'copa', lg: null, n: 'Copa Argentina', z: [], ko: { n: 'Copa Argentina', al: cu, wk: COPA_WK, r: 0, res: [], neutral: 1 } });
  armarMundo();
}
function armarLigaLocal(M) {
  const w = S.w, c = club(M), otros = deLiga('reg').filter(i => i !== M);
  otros.sort((a, b) => cerca(a) - cerca(b));
  function cerca(i) { const x = club(i); return (x[F.liga] === c[F.liga] ? 0 : x[F.prov] === c[F.prov] ? 100 : 200 + 20 * Math.abs(NORTE.indexOf(x[F.prov]) - NORTE.indexOf(c[F.prov]))) + (i * 7919 % 97) / 10; }
  const t = [M, ...otros.slice(0, 9)], fx = robin(t, 2);
  w.comps = w.comps.filter(x => x.id !== 'local'); w.comps.push({ id: 'local', lg: 'reg', n: c[F.liga] || 'Liga regional', z: [zona('Tabla', t, fx, semanas(...SEM.ap).slice(0, 18))], ko: null });
}
function tabla(z) { return z.t.map(i => ({ i, r: z.tb[i], p: z.tb[i][1] * 3 + z.tb[i][2], d: z.tb[i][4] - z.tb[i][5] })).sort((a, b) => b.p - a.p || b.d - a.d || b.r[4] - a.r[4] || a.i - b.i); }
function anotar(z, a, b, g, h) { const x = z.tb[a], y = z.tb[b]; x[0]++; y[0]++; x[4] += g; x[5] += h; y[4] += h; y[5] += g; if (g > h) { x[1]++; y[3]++; } else if (g < h) { y[1]++; x[3]++; } else { x[2]++; y[2]++; } }

/* Goles esperados según diferencia de fuerza */
function lambdas(sa, sb, neutral) { const d = (sa - sb) / 12 + (neutral ? 0 : .13); return [clamp(1.18 * Math.exp(d), .15, 4.500), clamp(1.18 * Math.exp(-d), .15, 4.500)]; }
function simular(a, b, neutral) { const [x, y] = lambdas(S.w.str[a] + gauss(0, 1.500), S.w.str[b] + gauss(0, 1.500), neutral); return [poisson(x), poisson(y)]; }

/* Partidos de la semana: {c:comp, z:zona|null, a, b, r, ko} */
function partidos(wk) {
  const o = [];
  for (const c of S.w.comps) {
    for (const z of c.z) z.wk.forEach((k, r) => { if (k === wk) for (const [a, b] of z.fx[r]) o.push({ c, z, a, b, r }); });
    if (c.ko && c.ko.wk[c.ko.r] === wk && c.ko.al.length > 1) for (const [a, b] of cruces(c.ko)) o.push({ c, z: null, a, b, ko: 1 });
  }
  return o;
}
const cruces = k => { const n = k.al.length, o = []; for (let i = 0; i < n / 2; i++) o.push([k.al[i], k.al[n - 1 - i]]); return o; };
const instancia = n => ({ 2: 'Final', 4: 'Semifinal', 8: 'Cuartos de final', 16: 'Octavos de final', 32: '16avos de final', 64: '32avos de final' }[n] || 'Eliminatoria');
const misPartidos = wk => partidos(wk).filter(m => m.a === S.me.club || m.b === S.me.club).sort((x, y) => (x.c.id === 'copa') - (y.c.id === 'copa'));

function goleadores(i, g) { const w = S.w, q = squad(i); if (!q.length) return; for (let k = 0; k < g; k++) { const p = wpick(q, p => [0, .5, 1.500, 4][p[1]] * Math.pow(1.08, p[3] - 60)); p[4] = (p[4] || 0) + 1; } }

/* Historial: los últimos cinco partidos de cada club (w.u5) y los cinco últimos cruces entre los que importan (w.cr).
   Va en texto corto para que la partida no pese. u5: rival.condición+goles+goles+penales; cr: año.semana.localEsElMenor.g.h.penales.torneo */
const CRUCE = {
  par: (a, b) => a < b ? a + '_' + b : b + '_' + a,
  mete(o, k, t) { const v = o[k] ? o[k].split(';') : []; v.push(t); o[k] = v.slice(-5).join(';'); },
  apunta(m, g, h, pen, wk) {
    const w = S.w, { a, b, c, z } = m, M = S.me.club, n = m.ko && c.ko?.neutral, q = x => Math.min(35, x).toString(36), p = pen ? pen[0] > pen[1] ? 1 : 2 : 0; if (!w.u5) return;
    this.mete(w.u5, a, `${b.toString(36)}.${n ? 2 : 1}${q(g)}${q(h)}${p}`); this.mete(w.u5, b, `${a.toString(36)}.${n ? 2 : 0}${q(h)}${q(g)}${p && 3 - p}`);
    if (a === M || b === M || z && z.t.includes(M) || lgOf(M) !== 'reg' && lgOf(a) === lgOf(M) && lgOf(b) === lgOf(M)) this.mete(w.cr, this.par(a, b), [w.y, wk, a < b ? 1 : 0, g, h, pen ? pen.join('-') : '', c.id].join('.'));
  },
  /* Los últimos de un club, del más viejo al más nuevo */
  racha(i) { return (S.w.u5?.[i] || '').split(';').filter(Boolean).map(t => { const [r, d] = t.split('.'), [l, g, h, p] = [...d].map(x => parseInt(x, 36)); return { r: parseInt(r, 36), l, g, h, p, x: g > h ? 'G' : g < h ? 'P' : 'E' }; }); },
  /* Los últimos cruces, del más nuevo al más viejo. Si comparten liga y faltan, se completan con años anteriores al registro (sim) */
  entre(a, b) {
    const w = S.w, L = (w.cr?.[this.par(a, b)] || '').split(';').filter(Boolean).map(t => { const [y, wk, m, g, h, p, id] = t.split('.'), lo = +m ? Math.min(a, b) : Math.max(a, b); return { y: +y, wk: +wk, a: lo, b: lo === a ? b : a, g: +g, h: +h, pen: p, id }; }).reverse();
    const lg = lgOf(a); if (lg !== lgOf(b) || lg === 'reg' && club(a)[F.liga] !== club(b)[F.liga]) return L; const x = Math.min(a, b), z = Math.max(a, b);
    for (let y = (w.cr0 ?? w.y) - 1; L.length < 5; y--) { const R = semillaR(x * 7919 + z * 104729 + y * 31), lo = (y + x + z) % 2 ? x : z, vi = lo === x ? z : x, [p, q] = lambdas(club(lo)[F.base], club(vi)[F.base]), po = l => { let k = 0, u = 1; do { k++; u *= R(); } while (u > Math.exp(-l)); return k - 1; }; L.push({ y, a: lo, b: vi, g: po(p), h: po(q), sim: 1 }); } return L;
  },
  /* Al cambiar de año quedan los cruces de tu club y los de tu liga */
  poda() { const w = S.w, M = S.me.club, lg = lgOf(M); if (!w.cr || Object.keys(w.cr).length < 700) return; for (const k in w.cr) { const [a, b] = k.split('_').map(Number); if (a !== M && b !== M && !(lgOf(a) === lg && lgOf(b) === lg)) delete w.cr[k]; } },
  /* Carreras de antes de que existiera el registro: se rearma lo jugado este año respetando ganados, empatados y perdidos de cada tabla */
  rearma() {
    const w = S.w; if (w.u5) return; w.u5 = []; w.cr = {}; w.cr0 = w.y; const L = [];
    for (const c of w.comps) {
      for (const z of c.z) {
        const J = []; z.wk.forEach((k, r) => { if (k < w.wk) for (const [a, b] of z.fx[r]) J.push([a, b, k]); }); if (!J.length) continue; J.sort((x, y) => y[2] - x[2]); let mej = null; const mio = z.t.includes(S.me.club);
        for (let v = 0; v < (mio ? 30 : 8); v++) { const R = {}, o = []; let fa = 0; for (const i of z.t) R[i] = z.tb[i].slice(1, 4); for (const [a, b] of J) { const A = R[a], B = R[b], P = [A[0] * B[2], A[1] * B[1] * 1.300, A[2] * B[0]]; let s = P[0] + P[1] + P[2]; if (!s) { fa++; P[0] = A[0] + B[2]; P[1] = A[1] + B[1]; P[2] = A[2] + B[0]; s = P[0] + P[1] + P[2] || (P[1] = 1); } let u = rnd(s), e = 0; while (e < 2 && (u -= P[e]) > 0) e++; A[e]--; B[2 - e]--; A[e] = Math.max(0, A[e]); B[2 - e] = Math.max(0, B[2 - e]); o.push(e); } if (!mej || fa < mej[0]) mej = [fa, o]; if (!fa) break; }
        /* Los que no cerraron se corrigen de a uno hasta que cada club tenga sus ganados, empatados y perdidos */
        if (mej[0]) { const o = mej[1], R = {}; for (const i of z.t) R[i] = z.tb[i].slice(1, 4); J.forEach(([a, b], i) => { R[a][o[i]]--; R[b][2 - o[i]]--; }); const mal = i => Math.abs(R[i][0]) + Math.abs(R[i][1]) + Math.abs(R[i][2]); for (let v = 0; v < (mio ? 60000 : 3000); v++) { const i = ri(0, J.length - 1), [a, b] = J[i]; if (v % 50 === 0 && !z.t.some(mal)) break; const e = o[i], n = (e + ri(1, 2)) % 3, c0 = mal(a) + mal(b), va = (x, s) => { R[a][x] += s; R[b][2 - x] += s; }; va(e, 1); va(n, -1); if (mal(a) + mal(b) <= c0 || chance(.004)) o[i] = n; else { va(n, 1); va(e, -1); } } }
        J.forEach(([a, b, k], i) => { const e = mej[1][i], [g, h] = pick(e === 1 ? [[0, 0], [1, 1], [1, 1], [2, 2]] : [[1, 0], [1, 0], [2, 1], [2, 0], [3, 1], [3, 0]]); L.push([k, { c, z, a, b }, e === 2 ? h : g, e === 2 ? g : h, null]); });
      }
      if (c.ko) c.ko.res.forEach((r, i) => r.forEach(([a, b, g, h, p]) => { if (c.ko.wk[i] < w.wk) L.push([c.ko.wk[i], { c, z: null, a, b, ko: 1 }, g, h, p]); }));
    }
    L.sort((x, y) => x[0] - y[0]).forEach(([k, m, g, h, p]) => this.apunta(m, g, h, p, k));
  }
};
/* Juega todos los partidos de la semana. mios: resultados ya jugados por el usuario */
function jugarSemana(wk, mios, soloMundo) {
  const out = [];
  for (const m of partidos(wk)) {
    const pre = mios.find(x => x.c === m.c.id && x.a === m.a && x.b === m.b); let g, h, pen = null;
    if (pre) [g, h, pen] = [pre.g, pre.h, pre.pen];
    else { [g, h] = simular(m.a, m.b, m.ko && m.c.ko.neutral); goleadores(m.a, g); goleadores(m.b, h); }
    if (m.ko) { if (g === h && !pen) pen = chance(.5) ? [4, 3] : [3, 4]; m.c.ko._r ||= []; m.c.ko._r.push([m.a, m.b, g, h, pen]); }
    else anotar(m.z, m.a, m.b, g, h);
    CRUCE.apunta(m, g, h, pen, wk); out.push([m.c.id, m.a, m.b, g, h, pen]);
  }
  for (const c of S.w.comps) if (c.ko && c.ko._r) {
    const k = c.ko; k.res.push(k._r); const n = k.al.length;
    k.al = k._r.map(([a, b, g, h, p]) => (g > h || (g === h && p && p[0] > p[1])) ? a : b); k.last = k._r.map(([a, b], i) => k.al[i] === a ? b : a); delete k._r; k.r++;
    if (n === 2) k.win = k.al[0]; if (k.fn && k.al.length === 2) k.neutral = 1;
  }
  if (soloMundo) { instMundo(wk); return out; }
  S.w.ult = out.filter(r => miComp(r[0])); instancias(wk); return out;
}
const miComp = id => { const c = S.w.comps.find(c => c.id === id); return c && (c.z.some(z => z.t.includes(S.me.club)) || (c.lg && c.lg === lgOf(S.me.club)) && id !== 'reg'); };
const comp = id => S.w.comps.find(c => c.id === id);
const tops = (c, a, b) => c.z.map(z => tabla(z).slice(a - 1, b));
const porPuntos = a => a.sort((x, y) => y.p / y.r[0] - x.p / x.r[0] || y.d - x.d);

/* Arma las fases finales cuando termina cada etapa */
function instancias(wk) {
  instMundo(wk);
  const ko = (id, n, al, w, extra) => comp(id).ko = { n, al, wk: w, r: 0, res: [], ...extra };
  if (wk === 18) ko('ap', 'Playoffs del Apertura', tabla(comp('ap').z[0]).slice(0, 16).map(x => x.i), [19, 20, 21, 22]);
  if (wk === 39) {
    ko('cl', 'Playoffs del Clausura', tabla(comp('cl').z[0]).slice(0, 16).map(x => x.i), [40, 41, 42, 43]);
    for (const id of ['nac', 'c', 'pa']) ko(id, 'Final por el ascenso', tops(comp(id), 1, 1).flat().map(x => x.i), [40], { neutral: 1 });
    ko('bm', 'Reducido', tabla(comp('bm').z[0]).slice(1, 9).map(x => x.i), [41, 42, 43]); comp('bm').asc = [tabla(comp('bm').z[0])[0].i];
    ko('fa', 'Fase campeonato', porPuntos(tops(comp('fa'), 1, 4).flat()).map(x => x.i), [40, 41, 42, 43]);
    const g = comp('reg'), pr = porPuntos(tops(g, 1, 1).flat()), sg = porPuntos(tops(g, 2, 2).flat()); ko('reg', 'Etapa final', [...pr, ...sg].slice(0, 64).map(x => x.i), [40, 41, 42, 43]);
  }
  if (wk === 40) for (const id of ['nac', 'c']) {
    const c = comp(id), k = c.ko; c.asc = [k.win]; c.campeon = k.win; const red = [k.last[0], ...porPuntos(tops(c, 2, 4).flat()).map(x => x.i)], q = porPuntos(tops(c, 5, 5).flat())[0].i;
    c.fin = k.res; c.ko = { n: 'Reducido', al: [...red, q], wk: [41, 42, 43], r: 0, res: [] };
  }
}

/* Cierre de temporada: devuelve resumen con campeones, ascensos y descensos */
function cierre() {
  const w = S.w, R = { y: w.y, camp: [], asc: [], des: [] }, mv = (i, to, l) => { l.push([i, w.lg[i], to]); };
  const an = {}; for (const id of ['ap', 'cl']) { const c = comp(id); for (const i of c.z[0].t) { const r = c.z[0].tb[i]; an[i] = (an[i] || 0) + r[1] * 3 + r[2] + (r[4] - r[5]) / 1000; } R.camp.push([c.n, c.ko?.win]); }
  const orden = Object.keys(an).map(Number).sort((a, b) => an[b] - an[a]); R.anual = orden; R.camp.push(['Campeón de Liga', orden[0]]);
  orden.slice(-2).forEach(i => mv(i, 'nac', R.des));
  const N = comp('nac'); N.asc = [...(N.asc || []), N.ko.win]; N.asc.forEach(i => mv(i, 'lpf', R.asc));
  const nt = porPuntos(N.z.flatMap(tabla)).map(x => x.i).filter(i => !N.asc.includes(i)); nt.filter(i => !club(i)[F.ind]).slice(-2).forEach(i => mv(i, 'bm', R.des)); nt.filter(i => club(i)[F.ind]).slice(-2).forEach(i => mv(i, 'fa', R.des));
  const B = comp('bm'); B.asc = [...B.asc, B.ko.win]; B.asc.forEach(i => mv(i, 'nac', R.asc)); tabla(B.z[0]).slice(-2).forEach(x => mv(x.i, 'c', R.des));
  const A = comp('fa'), lastA = A.ko.res[3][0]; A.asc = [lastA[0], lastA[1]]; A.asc.forEach(i => mv(i, 'nac', R.asc)); A.z.forEach(z => mv(tabla(z).at(-1).i, 'reg', R.des));
  const C = comp('c'); C.asc = [...C.asc, C.ko.win]; C.asc.forEach(i => mv(i, 'bm', R.asc)); mv(porPuntos(C.z.flatMap(tabla)).at(-1).i, 'pa', R.des);
  const P = comp('pa'); mv(P.ko.win, 'c', R.asc); const G = comp('reg'); G.ko.al.forEach(i => mv(i, 'fa', R.asc));
  R.camp.push(['Primera Nacional', N.campeon], ['Primera B', B.asc[0]], ['Torneo Federal A', A.ko.win], ['Primera C', C.campeon], ['Promocional Amateur', P.ko.win], ['Copa Argentina', comp('copa').ko.win]);
  cierreMundo(R); return R;
}
function aplicarCierre(R) {
  const w = S.w; for (const [i, de, to] of [...R.asc, ...R.des]) { w.lg[i] = to; w.base[i] = lerp(w.base[i], LG[to].base, .55); }
  /* Edad, evolución, retiros e inferiores */
  w.y++; w.wk = 1; const used = new Set();
  DB.clubs.forEach((_, i) => {
    const q = squad(i), t = w.base[i];
    for (const p of q) { const e = w.y - p[2]; p[3] = Math.round(clamp(p[3] + (e < 21 ? rnd(0, 4) : e < 25 ? rnd(-.5, 2.500) : e < 30 ? rnd(-1, 1.200) : e < 33 ? rnd(-2, .6) : rnd(-4, 0)) + (t - p[3]) * .06, 22, 92)); p[4] = 0; }
    w.sq[i] = q.filter(p => { const e = w.y - p[2]; return !(e > 41 || e > 34 && chance((e - 33) * .13)); });
    completar(i, used);
  });
  mercadoIA(500 + (DB.clubs.length > 600 ? 900 : 0)); calcFuerzas(); w.hist.unshift({ y: R.y, camp: R.camp.filter(x => deMiPais(x) || !x[2] || x[2] === '*') }); w.hist.length = Math.min(w.hist.length, 15); CRUCE.poda();
}
const MIN = [2, 7, 7, 5];
function completar(i, used = new Set()) {
  const q = squad(i), w = S.w, NB = w.lg[i] in LG && LG[w.lg[i]].cf ? NOMBRES(LG[w.lg[i]].p) : [DB.fn, DB.ln];
  MIN.forEach((m, pos) => { let n = q.filter(p => p[1] === pos).length; while (n < m) { let nm, v = 0; const [fn, ln] = NB; do nm = pick(fn) + ' ' + pick(ln); while (used.has(nm) && v++ < 40); used.add(nm); const e = ri(17, 20); q.push([nm, pos, w.y - e, Math.round(clamp(w.base[i] - 5 + gauss(0, 3.500), 24, 85)), 0]); n++; } });
}
/* Movimientos entre clubes de la IA: el que se destaca sube, el que sobra baja */
function mercadoIA(n) {
  const w = S.w, ids = DB.clubs.map((_, i) => i), nov = [], P = {}; for (const i of ids) (P[paisDe(i)] ||= []).push(i);
  for (let k = 0; k < n; k++) {
    const de = pick(ids), q = squad(de); if (q.length < 20) continue;
    const j = Math.floor(rnd(q.length)), p = q[j]; if (q.filter(x => x[1] === p[1]).length <= MIN[p[1]]) continue;
    let a = -1; for (let t = 0; t < 8; t++) { const c = chance(.72) ? pick(P[paisDe(de)]) : pick(ids); if (c !== de && Math.abs(w.base[c] + 1 - p[3]) < 3.500 && squad(c).length < 33) { a = c; break; } }
    if (a < 0) continue; q.splice(j, 1); squad(a).push(p); nov.push([p[0], de, a, p[3]]);
  }
  calcFuerzas(); return nov.sort((x, y) => y[3] - x[3]).slice(0, 14);
}
