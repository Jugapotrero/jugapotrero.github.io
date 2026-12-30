/* El resto del mundo: ligas de Europa y Latinoamérica, copas nacionales y torneos internacionales.
   Los clubes van a continuación de los argentinos, así las partidas viejas siguen sirviendo. */
const AR0 = DB.clubs.length;
for (const k in LG) LG[k].p = 'Argentina';
if (window.MUNDO) { Object.assign(LG, MUNDO.ligas); MUNDO.clubs.forEach(c => c[4] = String(c[4] || '').replace(/ italic=.*$/, '')); DB.clubs.push(...MUNDO.clubs); DB.squads.push(...MUNDO.squads); LGS.push(...Object.keys(MUNDO.ligas)); }
/* Clubes regionales agregados a mano: al final de todo y con un plantel inventado que sale siempre igual */
if (window.REGIONAL) {
  for (const n in window.REGFIX) { const c = DB.clubs.find((x, i) => i < AR0 && x[F.nm] === n && x[F.prov] === 'Neuquén'), k = window.REGFIX[n]; if (c) { c[F.liga] = 'LIFUNE'; if (k.length) [c[8], c[9], c[10]] = k; } }
  window.REGIONAL.forEach(([nm, full, city, prov, st, cap, liga, t, a, b, base, ap], q) => {
    const R = semillaR(q * 7919 + 101), de = l => l[Math.floor(R() * l.length)], ga = () => (R() + R() + R() + R() - 2) * 1.700, us = new Set(), P = [];
    [2, 7, 7, 5].forEach((n, pos) => { for (let i = 0; i < n; i++) { let x; do x = de(DB.fn) + ' ' + de(DB.ln); while (us.has(x)); us.add(x); const e = 17 + Math.floor(R() * 18); P.push([x, pos, DB.season - e, Math.round(clamp(base + ga() * 2 + (e < 21 ? -3 : e < 32 ? 1 : -1), 25, 60))]); } });
    DB.clubs.push([nm, full, city, prov, st, cap, 'reg', liga, t, a, b, base, ap, '', 1, 0, '']); DB.squads.push(P);
  });
}
function semillaR(s) { let t = s >>> 0; return () => { t = t + 0x6D2B79F5 >>> 0; let r = Math.imul(t ^ t >>> 15, t | 1); r ^= r + Math.imul(r ^ r >>> 7, r | 61); return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }
const paisLg = lg => LG[lg].p;
const paisDe = i => paisLg(lgOf(i));
const confDe = i => LG[lgOf(i)].cf || 'S';
const LIGAX = LGS.filter(k => LG[k].cf);
/* Primeras divisiones de cada confederación, de la más fuerte a la más débil */
const PRIMERAS = cf => LIGAX.filter(k => LG[k].cf === cf && LG[k].d === 1).sort((a, b) => LG[b].base - LG[a].base);
CLASICOS.push(...[['Real Madrid', 'Barcelona'], ['Real Madrid', 'Atlético Madrid'], ['Sevilla', 'Real Betis'], ['Athletic Bilbao', 'Real Sociedad'], ['Manchester United', 'Manchester City'], ['Manchester United', 'Liverpool'], ['Liverpool', 'Everton'], ['Arsenal (Inglaterra)', 'Tottenham Hotspur'], ['Arsenal', 'Tottenham Hotspur'], ['Newcastle United', 'Sunderland'], ['Inter Milan', 'AC Milan'], ['Inter Milan', 'Milan'], ['Inter Milan', 'Juventus'], ['Roma', 'Lazio'], ['Borussia Dortmund', 'Schalke 04'], ['Bayern Munich', 'Borussia Dortmund'], ['Paris Saint-Germain', 'Marseille'], ['Lyon', 'Saint-Étienne'], ['Benfica', 'Sporting CP'], ['Benfica', 'Porto'], ['Ajax', 'Feyenoord'], ['Celtic', 'Rangers'], ['Galatasaray', 'Fenerbahçe'], ['Olympiacos', 'Panathinaikos'], ['Red Star Belgrade', 'Partizan'], ['Dinamo Zagreb', 'Hajduk Split'], ['Slavia Prague', 'Sparta Prague'], ['Flamengo', 'Fluminense'], ['Corinthians', 'Palmeiras'], ['Grêmio', 'Internacional'], ['Cruzeiro', 'Atlético Mineiro'], ['Peñarol', 'Nacional (URU)'], ['Peñarol', 'Nacional'], ['Colo-Colo', 'Universidad de Chile'], ['Olimpia', 'Cerro Porteño'], ['Universitario', 'Alianza Lima'], ['América', 'Guadalajara'], ['Tigres UANL', 'Monterrey'], ['Atlético Nacional', 'Independiente Medellín'], ['Millonarios', 'Santa Fe'], ['Barcelona (ECU)', 'Emelec'], ['Bolívar', 'The Strongest'], ['Alajuelense', 'Saprissa'], ['Comunicaciones (GUA)', 'Municipal'], ['Olimpia (HON)', 'Motagua']]);

/* Cupos: cuántos clubes manda cada país según el puesto de su liga */
const CUPOS = {
  ucl: r => r < 2 ? 5 : r < 4 ? 4 : r < 5 ? 3 : r < 7 ? 2 : r < 18 ? 1 : 0, uel: r => r < 12 ? 2 : r < 24 ? 1 : 0, uecl: r => r < 5 ? 1 : r < 6 ? 0 : r < 18 ? 1 : r < 24 ? 0 : 1,
  lib: { Argentina: 6, Brasil: 7, Uruguay: 3, Colombia: 3, Chile: 3, Paraguay: 3, Ecuador: 3, Perú: 2, Bolivia: 1, Venezuela: 1 }, sud: { Argentina: 6, Brasil: 6, Uruguay: 2, Colombia: 3, Chile: 3, Paraguay: 3, Ecuador: 3, Perú: 2, Bolivia: 2, Venezuela: 2 },
  ccc: { México: 6, 'Costa Rica': 2, Honduras: 2, Guatemala: 2, Panamá: 2, 'El Salvador': 1, 'República Dominicana': 1 }
};
/* Reparte los clasificados. orden(lg) devuelve los clubes de esa primera división, del mejor al peor */
function clasificar(orden, tit = {}) {
  const C = { ucl: [], uel: [], uecl: [], lib: [], sud: [], ccc: [] }, E = PRIMERAS('E'), saca = (o, n, l) => { while (n-- > 0 && o.length) l.push(o.shift()); };
  const oE = E.map(k => orden(k)); for (const c of ['ucl', 'uel', 'uecl']) { E.forEach((_, r) => saca(oE[r], CUPOS[c](r), C[c])); for (let r = 0; C[c].length < 36 && r < 400; r++) saca(oE[r % E.length], 1, C[c]); C[c].length = Math.min(36, C[c].length); }
  const S1 = ['lpf', ...PRIMERAS('S')], oS = Object.fromEntries(S1.map(k => [paisLg(k), orden(k)])); for (const c of ['lib', 'sud']) for (const p in oS) saca(oS[p], CUPOS[c][p] || 0, C[c]);
  for (const k of PRIMERAS('N')) saca(orden(k), CUPOS.ccc[paisLg(k)] || 0, C.ccc);
  /* El campeón defiende el título aunque no haya entrado por la liga */
  const entra = (c, i) => { if (i === undefined || i === null || C[c].includes(i)) return; for (const d of ['ucl', 'uel', 'uecl', 'lib', 'sud']) { const j = C[d].indexOf(i); if (j >= 0) { C[d][j] = C[c][C[c].length - 1]; break; } } C[c][C[c].length - 1] = i; };
  entra('ucl', tit.uel); entra('ucl', tit.ucl); entra('uel', tit.uecl); entra('lib', tit.sud); entra('lib', tit.lib); return C;
}
const porFuerza = l => l.slice().sort((a, b) => S.w.str[b] - S.w.str[a]);

function armarMundo() {
  const w = S.w; if (!LIGAX.length) return; const W = semanas(3, 41), str = w.str, add = o => w.comps.push({ z: [], ko: null, ...o });
  for (const lg of LIGAX) {
    const t = deLiga(lg), n = t.length; if (n < 2) continue; let fx = robin(t, 2); if (n <= 9) fx = fx.concat(robin(t, 2)); else if (n <= 11) fx = fx.concat(robin(t, 2)); else if (n <= 13) fx = fx.concat(robin(t, 1));
    add({ id: lg, lg, n: LG[lg].n, p: LG[lg].p, z: [zona('Tabla', t, fx, repartir(fx.length, W))] });
  }
  /* Copas nacionales: potencia de dos, los más fuertes contra los más débiles */
  const KW = [7, 10, 16, 22, 31, 37, 40];
  for (const p in MUNDO.copas) { const cl = LIGAX.filter(k => LG[k].p === p).flatMap(deLiga), n = Math.min(64, 2 ** Math.floor(Math.log2(cl.length))), k = Math.log2(n); copa('copa_' + p, MUNDO.copas[p], p, cl.map(i => [i, str[i] + rnd(-3, 3)]).sort((a, b) => b[1] - a[1]).slice(0, n).map(x => x[0]), KW.slice(-k)); }
  { const t = porFuerza(['eng1', 'eng2'].flatMap(deLiga)).slice(0, 32); copa('efl', 'Carabao Cup', 'Inglaterra', t, [4, 12, 19, 25, 34]); }
  function copa(id, n, p, al, wk, x) { if (al.length < 2) return; add({ id, lg: null, n, p, ko: { n, al, wk, r: 0, res: [], fn: 1, ...x } }); }
  /* Torneos internacionales */
  const C = w.clas ||= clasificar(k => porFuerza(deLiga(k))), T = w.tit || {}, X = '*';
  const liga = (id, n, t, k, wk) => add({ id, lg: null, n, p: X, z: [zona('Fase de liga', t, robin(t, 1).slice(0, k), wk)] });
  liga('ucl', 'Champions League', C.ucl, 8, [5, 8, 11, 14, 17, 20, 26, 29]); liga('uel', 'Europa League', C.uel, 8, [6, 9, 12, 15, 18, 21, 27, 30]); liga('uecl', 'Conference League', C.uecl, 6, [6, 9, 12, 15, 18, 21]);
  const grupos = (id, n, t, wk) => { const b = trozos(porFuerza(t), 8).map(shuffle); add({ id, lg: null, n, p: X, z: Array.from({ length: 8 }, (_, g) => { const q = b.map(x => x[g]); return zona('Grupo ' + 'ABCDEFGH'[g], q, robin(q, 2), wk); }) }); };
  grupos('lib', 'Copa Libertadores', C.lib, [6, 8, 10, 12, 14, 16]); grupos('sud', 'Copa Sudamericana', C.sud, [7, 9, 11, 13, 15, 17]);
  copa('ccc', 'Copa de Campeones de Concacaf', X, porFuerza(C.ccc).slice(0, 16), [9, 13, 17, 21]);
  const dos = (id, n, a, b, k) => { if (a !== undefined && b !== undefined && a !== null && b !== null && a !== b) copa(id, n, X, [a, b], [k], { neutral: 1 }); };
  dos('inter', 'Copa Intercontinental', T.ucl, T.lib, 2); dos('supE', 'Supercopa de Europa', T.ucl, T.uel, 3); dos('rec', 'Recopa Sudamericana', T.lib, T.sud, 3);
  if (w.y % 4 === 1) copa('mund', 'Mundial de Clubes', X, porFuerza([...new Set([...C.ucl.slice(0, 16), ...C.lib.slice(0, 10), ...C.ccc.slice(0, 6)])]).slice(0, 32), [20, 21, 22, 23, 24], { neutral: 1 });
}

/* Carreras empezadas antes de que existiera el resto del mundo: se arman sus torneos y se juegan las semanas que ya pasaron */
function ponMundo() {
  const w = S.w; if (!LIGAX.length || comp('ucl') && !w.falta) return; /* falta: vino de un código corto, que trae solo tus torneos */ const mios = w.comps, ya = new Set(mios.map(c => c.id)), g = new Map(); if (w.falta) for (const c of mios) for (const z of c.z) for (const i of z.t) g.set(i, squad(i).map(p => p[4])); w.comps = []; armarMundo(); for (let k = 1; k < w.wk; k++) jugarSemana(k, [], 1);
  /* los torneos que ya venían quedan como estaban, y a sus jugadores no se les suman goles de más */ w.comps = mios.concat(w.comps.filter(c => !ya.has(c.id))); for (const [i, q] of g) squad(i).forEach((p, k) => { p[4] = q[k]; }); delete w.falta;
}
/* Arma las llaves cuando termina cada fase */
function instMundo(wk) {
  const ko = (id, al, w) => { const c = comp(id); if (c && al.length > 1) c.ko = { n: 'Eliminatorias', al, wk: w, r: 0, res: [], fn: 1 }; }, L = id => tabla(comp(id).z[0]).slice(0, 16).map(x => x.i), G = id => { const z = comp(id).z.map(tabla), f = a => a.sort((x, y) => y.p - x.p || y.d - x.d).map(x => x.i); return [...f(z.map(t => t[0])), ...f(z.map(t => t[1]))]; };
  if (!comp('ucl')) return;
  if (wk === 16) ko('lib', G('lib'), [26, 30, 34, 41]); if (wk === 17) ko('sud', G('sud'), [27, 31, 35, 42]); if (wk === 21) ko('uecl', L('uecl'), [28, 32, 36, 41]); if (wk === 29) ko('ucl', L('ucl'), [32, 35, 38, 42]); if (wk === 30) ko('uel', L('uel'), [33, 36, 39, 41]);
  if (wk === 41) for (const lg of LIGAX) { const u = LG[lg].up, c = comp(lg); if (!u || u > 3 && lg !== 'eng4' || !c) continue; c.ko = { n: 'Playoff de ascenso', al: tabla(c.z[0]).slice(u - 1, u + 3).map(x => x.i), wk: [42, 43], r: 0, res: [], fn: 1 }; }
}
/* La liga de la que se sube a lg (o ninguna) */
const abajoDe = lg => LG[lg].cf ? LIGAX.find(k => LG[k].p === LG[lg].p && LG[k].d === LG[lg].d + 1) : null;
function cierreMundo(R) {
  const w = S.w; if (!comp('ucl')) return; const ord = {};
  for (const lg of LIGAX) { const c = comp(lg); if (!c) continue; ord[lg] = tabla(c.z[0]).map(x => x.i); R.camp.push([LG[lg].n, ord[lg][0], LG[lg].p]); }
  for (const lg of LIGAX) { const u = LG[lg].up; if (!u || !ord[lg]) continue; const a = LIGAX.find(k => LG[k].p === LG[lg].p && LG[k].d === LG[lg].d - 1), k = comp(lg).ko, s = k ? [...ord[lg].slice(0, u - 1), k.win] : ord[lg].slice(0, u); s.forEach(i => R.asc.push([i, lg, a])); ord[a].slice(-u).forEach(i => R.des.push([i, a, lg])); }
  for (const c of w.comps) if (c.p && !c.lg && c.ko?.win !== undefined) R.camp.push([c.n, c.ko.win, c.p]);
  const g = id => comp(id)?.ko?.win; w.tit = { ucl: g('ucl'), uel: g('uel'), uecl: g('uecl'), lib: g('lib'), sud: g('sud') };
  const o2 = k => k === 'lpf' ? R.anual.slice() : (ord[k] || porFuerza(deLiga(k))).slice(), cp = R.camp.find(x => x[0] === 'Copa Argentina')?.[1];
  w.clas = clasificar(k => { const o = o2(k); if (k === 'lpf' && cp !== undefined && o.includes(cp)) { o.splice(o.indexOf(cp), 1); o.splice(3, 0, cp); } return o; }, w.tit);
}
/* Qué le conviene ver al jugador en el resumen del año: su país y lo internacional */
const deMiPais = x => { const p = x[2] || 'Argentina'; return p === '*' || p === paisDe(S.me.club); };
/* Interés de un club por el jugador: cuesta más salir al exterior si no te conoce nadie */
function tira(i) {
  const lg = lgOf(i), p = paisLg(lg), yo = S.me.club >= 0 ? paisDe(S.me.club) : 'Argentina'; if (p === yo) return 1; if (S.me.club < 0) return 0; if (p === 'Argentina') return .6;
  const L = LG[lg], v = clamp((S.b.fam + 12) / 55, .25, 1.300) * clamp((ovr() - 52) / 8, .02, 1); return (S.fl.eur && L.cf === 'E' ? 2 : 1) * (L.cf !== 'E' ? .2 : L.base >= 74 ? .5 : L.base >= 68 ? .22 : .07) * v;
}
const NOMBRES = p => MUNDO.nombres[p] || [DB.fn, DB.ln];

/* Guardado compacto: cada jugador original se anota por su número, no por el nombre */
const PACK = {
  arma() { if (this.ini) return; this.ini = 1; this.of = []; this.id = new Map(); let n = 0; DB.squads.forEach((q, c) => { this.of.push(n); q.forEach((p, j) => this.id.set(p[0] + '|' + p[2] + '|' + p[1], n + j)); n += q.length; }); this.pl = DB.squads.flat(); const L = [[DB.fn, DB.ln], ...Object.values(window.MUNDO?.nombres || {})]; this.fn = [...new Set(L.flatMap(x => x[0]))]; this.ln = [...new Set(L.flatMap(x => x[1]))]; this.fi = new Map(this.fn.map((x, i) => [x, i])); this.li = new Map(this.ln.map((x, i) => [x, i])); },
  p(p) { const g = this.id.get(p[0] + '|' + p[2] + '|' + p[1]), t = p[3] + (p[4] ? '.' + p[4] : ''); if (g !== undefined) return g.toString(36) + '.' + t; const i = p[0].indexOf(' '), f = i < 0 ? undefined : this.fi.get(p[0].slice(0, i)), l = this.li.get(p[0].slice(i + 1)); return f !== undefined && l !== undefined ? `*${f.toString(36)}.${l.toString(36)}.${p[1]}.${p[2]}.${t}` : `~${p[0]}~${p[1]}~${p[2]}~${p[3]}~${p[4] || 0}`; },
  u(t) { if (t[0] === '~') { const [, n, a, b, c, d] = t.split('~'); return [n, +a, +b, +c, +d]; } if (t[0] === '*') { const [f, l, a, b, c, d] = t.slice(1).split('.'); return [this.fn[parseInt(f, 36)] + ' ' + this.ln[parseInt(l, 36)], +a, +b, +c, +(d || 0)]; } const [g, c, d] = t.split('.'), p = this.pl[parseInt(g, 36)]; return [p[0], p[1], p[2], +c, +(d || 0)]; },
  texto(o) { this.arma(); return JSON.stringify({ ...o, w: { ...o.w, sq: o.w.sq.map(q => q.map(p => this.p(p)).join(';')) } }); },
  abre(o) { this.arma(); if (typeof o?.w?.sq?.[0] === 'string') o.w.sq = o.w.sq.map(s => s ? s.split(';').map(t => this.u(t)) : []); return this.migra(o); },
  /* Una carrera empezada con menos clubes: se le suman los que faltan, que siempre van al final */
  migra(o) { const w = o?.w; if (!w?.lg || w.lg.length >= DB.clubs.length || w.lg.length < AR0) return o; for (let i = w.lg.length; i < DB.clubs.length; i++) { w.lg.push(DB.clubs[i][F.lg]); w.base.push(DB.clubs[i][F.base]); w.sq.push(DB.squads[i].map(p => [p[0], p[1], p[2] + w.y - DB.season, p[3], 0])); w.str.push(DB.clubs[i][F.base]); } return o; }
};
