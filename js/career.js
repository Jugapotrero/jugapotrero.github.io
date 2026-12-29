/* La carrera del jugador: atributos, barras, agenda, contratos, sponsors y compras */
let S = null;
const PUESTO = {
  ARQ: { n: 'Arquero', g: 0, w: { def: .62, fis: .14, vel: .1, pas: .14 }, k: { atajada: 1 } },
  DEF: { n: 'Defensor', g: 1, w: { def: .48, fis: .18, vel: .14, pas: .14, gam: .02, rem: .04 }, k: { quite: 5, pase: 1.200, cabezazo: 1.200, tiro: .3, volea: .25, chilena: .05 } },
  VOL: { n: 'Volante', g: 2, w: { pas: .3, def: .22, fis: .18, vel: .1, gam: .1, rem: .1 }, k: { pase: 4, quite: 2.500, tiro: 1.800, libre: .5, gambeta: .8, volea: .9, dos: .9, apila: .4 } },
  ENG: { n: 'Enganche', g: 2, w: { pas: .33, gam: .25, rem: .2, vel: .1, fis: .08, def: .04 }, k: { pase: 4, tiro: 2, gambeta: 1.6, apila: 1.6, libre: 1, centro: .8, volea: .8, taco: .35, dos: 1.400 } },
  EXT: { n: 'Extremo', g: 3, w: { vel: .27, gam: .3, rem: .2, pas: .15, fis: .06, def: .02 }, k: { gambeta: 2.300, apila: 1.800, centro: 2.500, tiro: 2, mano: 1, pase: .6, dos: 1.700, volea: .6, taco: .3, chilena: .1 } },
  DEL: { n: 'Delantero', g: 3, w: { rem: .46, vel: .16, gam: .14, fis: .14, pas: .08, def: .02 }, k: { tiro: 3.500, mano: 1.100, cabezazo: 1.500, gambeta: .8, apila: 1.100, pase: .8, volea: 1.300, dos: 1, taco: .6, chilena: .35 } }
};
const ATR = { rem: 'Remate', pas: 'Pase', gam: 'Gambeta', vel: 'Velocidad', fis: 'Resistencia', def: 'Marca' };
const atrN = a => a === 'def' && S?.me.pos === 'ARQ' ? 'Arco' : ATR[a];
const BAR = {
  fis: ['Físico', 'fis', 'Piernas y riesgo de lesión'], cab: ['Cabeza', 'cab', 'Confianza bajo presión'], ves: ['Vestuario', 'ves', 'Tus compañeros'], dt: ['DT', 'dt', 'Define si jugás'],
  hin: ['Hinchada', 'hin', 'Ídolo o resistido'], luj: ['Lujo', 'luj', 'Trae sponsors de categoría'], fam: ['Fama', 'fam', 'Trae seguidores y marcas']
};
const REPRE = {
  tio: { n: 'Tu tío Quique', com: .02, q: 0, d: 'Cobra casi nada y te quiere de verdad. Contactos: el buffet del club.' },
  chanta: { n: 'Rolo Mancuso', com: .15, q: 2, d: 'Habla con tres teléfonos a la vez. Consigue más ofertas y se queda con el 15%.' },
  agencia: { n: 'Agencia Doble Cinco', com: .1, q: 1, d: 'Prolijos y con corbata. Negocian mejores sueldos.', wage: 1.150, min: 58 }
};
const ovrDe = (a, pos) => { const w = PUESTO[pos].w; let t = 0; for (const k in w) t += a[k] * w[k]; return t; };
const ovr = () => ovrDe(S.me.at, S.me.pos) - PUES.quita();
const edad = () => S.w.y - S.me.nac;
/* Cuanto más alta la barra, más cuesta subirla (menos el físico, que es descanso puro) */
const suma = (b, v) => { if (v > 0 && b !== 'fis') v *= clamp(1.300 - S.b[b] / 95, .1, 1); S.b[b] = clamp(S.b[b] + v); };
const nivel = () => LG[lgOf(S.me.club)].niv;
const amateur = () => ['reg', 'pa'].includes(lgOf(S.me.club));

function nuevaCarrera(o) {
  RNG.s = (Date.now() ^ (Math.random() * 1e9)) >>> 0;
  S = {
    v: 1, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), w: null, me: { nom: o.nom, ape: o.ape, apo: o.apo, nac: DB.season - 17, prov: o.prov, ciu: o.ciu, pos: o.pos, pie: o.pie, piel: o.piel, pelo: o.pelo, pe: o.pe, ...o.ras, at: {}, xp: {}, techo: 0, club: -1, num: 0, les: 0, susp: 0, ama: 0, forma: [], repre: 'tio' },
    b: { fis: 90, cab: 65, ves: 45, dt: 48, hin: 40, luj: 3, fam: 2 }, plata: 120, seg: 214, con: null, spo: [], cosas: [], ag: ['ent:' + principal(o.pos)[0], 'asado', 'descanso'],
    st: { t: cero(), c: [], tot: cero() }, logros: [], feed: [], fl: {}, usados: {}, fase: 'agenda', ofertas: [], cfg: { dif: o.dif || 1 }, sel: { pj: 0, g: 0 }, malas: {}, exs: []
  };
  S.w = newWorld(); calcFuerzas();
  const base = o.club >= 0 ? clamp(S.w.base[o.club] - 7, 38, 64) : 39;
  for (const a in ATR) { const w = PUESTO[o.pos].w[a] || 0; S.me.at[a] = clamp(base - 5 + w * 16 + gauss(0, 1.500), 20, 80); S.me.xp[a] = 0; }
  const d = base - ovr(); for (const a in ATR) S.me.at[a] += d;
  S.me.techo = Math.round(clamp(gauss(88, 3.500), 82, 95));
  if (o.club >= 0) { firmar({ i: o.club, wk: sueldoDe(lgOf(o.club), ovr()) * .7, an: 3, rol: 'Promesa', num: 30 + ri(1, 9) }, true); armarTemporada(); S.fase = 'agenda'; }
  return S;
}
const principal = pos => Object.entries(PUESTO[pos].w).sort((a, b) => b[1] - a[1]).map(x => x[0]);
const cero = () => ({ pj: 0, g: 0, a: 0, nt: 0, am: 0, ro: 0, at: 0, q: 0, fig: 0 });
const prom = s => s.pj ? s.nt / s.pj : 0;
const formaAct = () => { const f = S.me.forma; return f.length ? f.reduce((a, b) => a + b, 0) / f.length : 6.300; };

/* ---------- Agenda ---------- */
const ACC = {
  descanso: { n: 'Descansar', d: 'Siesta larga y milanesas', ic: 'fis', fx: { fis: 18, cab: 2 } },
  kine: { n: 'Kinesiólogo', d: 'Masajes, hielo y descarga', ic: 'fis', fx: { fis: 28 }, $: () => 40 + sueldo() * .06 },
  psico: { n: 'Psicóloga deportiva', d: 'Hablar hace bien', ic: 'cab', fx: { cab: 12 }, $: () => 35 + sueldo() * .04 },
  casa: { n: 'Mates con la familia', d: 'La vieja opina de táctica', ic: 'casa', fx: { cab: 8, fis: 3 } },
  asado: { n: 'Asado con el plantel', d: 'Hoy hacés el fuego vos', ic: 'ves', fx: { ves: 7, cab: 2, fis: -5 }, $: () => 15 },
  charla: { n: 'Charla con el DT', d: 'Preguntarle qué necesita', ic: 'dt', fx: { dt: 5, cab: -1 } },
  barrio: { n: 'Tarde con los hinchas', d: 'Fotos, firmas y escuelita', ic: 'hin', fx: { hin: 6, fam: 1, fis: -3 } },
  redes: { n: 'Mover las redes', d: 'Stream, reels y preguntas', ic: 'tel', fx: { fam: 4, cab: -3 } },
  boliche: { n: 'Salir de noche', d: 'Una nomás y volvemos', ic: 'fam', fx: { cab: 8, fam: 3, luj: 2, fis: -15, dt: -3 }, $: () => 30 + sueldo() * .08 },
  shopping: { n: 'Ir de shopping', d: 'Pilcha nueva para la llegada al estadio', ic: 'luj', fx: { luj: 7, cab: 2, fis: -3 }, $: () => 120 + sueldo() * .3 },
  marca: { n: 'Evento de sponsor', d: 'Sonreír al lado del producto', ic: 'vida', fx: { luj: 3, fam: 2, fis: -6 }, si: () => S.spo.length > 0, no: 'Necesitás un sponsor', gana: () => S.spo.reduce((a, s) => a + s.w, 0) * .8 },
  changa: { n: 'Hacer una changa', d: 'Delivery, pintura o lo que salga', ic: 'bolso', fx: { fis: -9, cab: -2 }, si: () => nivel() >= 4, no: 'Ya vivís del fútbol', gana: () => 90 }
};
const accion = id => id.startsWith('ent:') ? { n: 'Entrenar ' + atrN(id.slice(4)).toLowerCase(), d: 'Mejora ' + atrN(id.slice(4)), ic: 'ent', fx: { fis: -8, dt: 1 }, at: id.slice(4) } : ACC[id];
const sueldo = () => S.con?.wk || 0;
const factorEdad = () => { const e = edad(); return e < 20 ? 1.350 : e < 23 ? 1.150 : e < 26 ? .9 : e < 29 ? .6 : e < 32 ? .32 : .12; };
function mejorar(a, x) { const v = S.me.at[a], g = clamp((S.me.techo - v) / 26, .05, 1.200) * factorEdad() * x; S.me.at[a] = clamp(v + g, 15, 97); return S.me.at[a] - v; }

/* ent: el entrenamiento que jugaste, { at, u }. Cambia cuánto mejora ese atributo una sola vez en la semana */
function vivirAgenda(ent) {
  const L = [];
  for (const id of S.ag) {
    const a = accion(id); if (!a || (a.si && !a.si())) { suma('fis', 10); L.push(['Día libre', { fis: 10 }]); continue; }
    const cst = a.$ ? a.$() : 0; if (cst > S.plata) { L.push([a.n + ': no te alcanzó la plata', {}]); continue; }
    if (S.me.les && a.at) { suma('cab', 1); L.push(['Rehabilitación en vez de entrenar', { cab: 1 }]); continue; }
    S.plata -= cst; const fx = { ...a.fx }, jug = ent && a.at === ent.at ? ent : null; if (jug) { ent = null; if (jug.u >= .85) { fx.dt = (fx.dt || 0) + 2; fx.cab = (fx.cab || 0) + 2; } else if (jug.u < .3) fx.cab = (fx.cab || 0) - 1; } if (a.at && S.b.fis < 25) { fx.fis = -10; }
    for (const k in fx) suma(k, fx[k]); GENTE.agenda(id);
    if (a.gana) { const g = a.gana(); S.plata += g; fx.$ = g; } if (cst) fx.$ = (fx.$ || 0) - cst;
    if (id === 'redes') S.seg *= 1.040;
    if (a.at) fx.xp = [a.at, mejorar(a.at, .2 * (jug ? .7 + 1.100 * jug.u : 1) * (S.b.fis < 25 ? .4 : 1) * (1 + (S.b.dt - 50) / 400))];
    if (a.at) for (const o of principal(S.me.pos).slice(0, 4)) if (o !== a.at) mejorar(o, .035);
    L.push([a.n, fx]);
  }
  return L;
}

/* ---------- Titular, suplente o afuera ---------- */
function convocatoria() {
  if (S.me.les > 0) return { e: 'les', t: `Lesionado (${S.me.les} ${S.me.les === 1 ? 'semana' : 'semanas'})` }; if (S.me.susp > 0) return { e: 'susp', t: 'Suspendido' };
  const g = PUESTO[S.me.pos].g, r = squad(S.me.club).filter(p => p[1] === g).map(p => p[3]).sort((a, b) => b - a), cup = [1, 4, 4, 2][g];
  const me = ovr() + (S.b.dt - 50) * .1 + (formaAct() - 6.300) * 1.600 + (S.b.fis - 60) * .035 + (S.con?.rol === 'Figura' ? 3 : S.con?.rol === 'Titular' ? 2 : 0) + CAP.e().n * .6 + 1.500;
  if (S.b.fis < 12) return { e: 'no', t: 'Fundido: el DT te da descanso' };
  if (me >= (r[cup - 1] ?? 0)) return { e: 'tit', t: 'Titular' }; if (me >= (r[cup + (g ? 3 : 0)] ?? 0) - 1.500) return { e: 'sup', t: 'Suplente' };
  return { e: 'no', t: 'No convocado' };
}

/* ---------- Contratos y ofertas ---------- */
function sueldoDe(lg, o) { const L = LG[lg]; return L.wage * clamp(Math.exp((o - L.base) / 9), .3, 9); }
function firmar(of, primera) {
  const ant = S.me.club; if (ant >= 0 && ant !== of.i) { S.exs.push(ant); S.b.ves = 42; S.b.dt = of.rol === 'Figura' ? 64 : of.rol === 'Titular' ? 56 : 48; S.b.hin = clamp(38 + S.b.fam * .15); if (esClasico(ant, of.i)) { S.b.hin = 18; S.fl.traidor = ant; postear('ElAlambrado', `Se cruzó de vereda: ${S.me.ape} pasa de ${cn(ant)} a ${cn(of.i)}. Hay que tener coraje.`); } }
  S.me.club = of.i; S.me.num = of.num || S.me.num || ri(2, 33); S.con = { wk: Math.round(of.wk), fin: S.w.y + of.an - 1, rol: of.rol, gol: of.gol || 0, ...of.cl }; if (of.cl?.casa) suma('luj', 10); if (of.num === 10 && of.ped?.includes('num')) suma('fam', 4); if (of.prima) S.plata += of.prima * (1 - REPRE[S.me.repre].com);
  S.fl.pideSalir = 0; S.fl.renov = 0;
  if (!primera && ant !== of.i) { REDES.pase(ant, of); GENTE.pase(ant, of); } if (!primera && ant !== of.i) postear('PotreroTV', `Oficial: ${S.me.nom} ${S.me.ape} es nuevo jugador de ${cn(of.i)}. Firma hasta fines de ${S.con.fin}.`);
}
const sinContrato = () => S.con.fin < S.w.y;
const ventana = () => S.w.wk <= 3 || S.w.wk === 23 || S.w.wk === 24;
function atractivo() { return ovr() + (formaAct() - 6.300) * 2 + S.b.fam * .025 + (S.st.t.g + S.st.t.a) * .06; }
/* En la primera prueba mandan los clubes de tu provincia, y después los de las vecinas */
const zonaDe = i => { const p = club(i)[F.prov], d = Math.abs(NORTE.indexOf(p) - NORTE.indexOf(S.me.prov)); return p === S.me.prov ? 60 : d <= 1 ? 5 : d <= 2 ? 2 : 1; };
/* La oferta de un club: el rol sale de comparar tu nivel con el de sus jugadores de tu puesto. Nada si ya no le servís o le quedás enorme */
function ofertaDe(i) {
  const g = PUESTO[S.me.pos].g, R = REPRE[S.me.repre], q = squad(i).filter(p => p[1] === g).map(p => p[3]).sort((a, b) => b - a), d = atractivo() - (q[[0, 2, 2, 1][g]] ?? S.w.base[i]); if (d < -6 || d > 9 || i === S.me.club) return null; const lg = lgOf(i), rol = d > 3.500 ? 'Figura' : d > .5 ? 'Titular' : d > -2.500 ? 'Rotación' : 'Promesa', s = sueldoDe(lg, ovr());
  return { i, wk: Math.round(s * rnd(.85, 1.250) * (R.wage || 1)), an: ri(1, edad() > 32 ? 2 : 4), rol, prima: Math.round(s * rnd(1, 6)), gol: Math.round(s * rnd(.05, .2)), num: numeroLibre() };
}
function generarOfertas(n = 0) {
  const me = atractivo(), g = PUESTO[S.me.pos].g, R = REPRE[S.me.repre], out = [], nn = n || clamp(2 + R.q + (GENTE.v(S.me.repre) >= 80) + (S.gte?.m.of ? (S.gte.m.of = 0, 1) : 0) + (S.b.fam > 40) + (formaAct() > 7) + (chance(.4) ? 1 : 0), 2, 6);
  const cand = DB.clubs.map((_, i) => i).filter(i => i !== S.me.club && !S.fl['no' + i] && tira(i) > 0).map(i => { const q = squad(i).filter(p => p[1] === g).map(p => p[3]).sort((a, b) => b - a), l = q[[0, 2, 2, 1][g]] ?? S.w.base[i]; return { i, l, d: me - l }; }).filter(x => x.d > -5 && x.d < 7);
  const usa = new Set();
  while (out.length < nn && usa.size < cand.length) {
    const c = wpick(cand.filter(x => !usa.has(x.i)), x => Math.exp((x.l - me) * .22) * (lgOf(x.i) === 'reg' ? .16 : 1) * tira(x.i) * (S.me.club < 0 ? zonaDe(x.i) : club(x.i)[F.prov] === S.me.prov ? 2 : 1)); usa.add(c.i);
    out.push(ofertaDe(c.i));
  }
  return out.sort((a, b) => b.wk - a.wk);
}
const numeroLibre = () => ({ ARQ: pick([1, 12, 23]), DEF: pick([2, 3, 4, 6, 13]), VOL: pick([5, 8, 15, 20]), ENG: pick([10, 8, 20, 22]), EXT: pick([7, 11, 17, 19]), DEL: pick([9, 11, 18, 19, 29]) })[S.me.pos];
function renovacion() { const lg = lgOf(S.me.club), g = PUESTO[S.me.pos].g, q = squad(S.me.club).filter(p => p[1] === g).map(p => p[3]).sort((a, b) => b - a), d = ovr() - (q[[0, 2, 2, 1][g]] ?? 40); if (d < -9 && S.b.dt < 45) return null; const rol = d > 3.500 ? 'Figura' : d > .3 ? 'Titular' : 'Rotación'; return { i: S.me.club, wk: Math.round(Math.max(sueldoDe(lg, ovr()) * (1 + (S.b.hin - 50) / 250), sueldo() * .9) * (S.fl.objk === S.w.y ? 1.180 : 1)), an: ri(1, 3), rol, prima: Math.round(sueldoDe(lg, ovr()) * 2), gol: Math.round(sueldoDe(lg, ovr()) * .12), num: S.me.num, renueva: 1 }; }
/* Pedir más, las cláusulas y el resto del mercado están en js/pases.js */

/* ---------- Sponsors: las marcas, según dónde jugás, están en js/sponsors.js ---------- */
const MARCAS = [
  ['Rotisería Lo de Tito', 'Rotisería', 0, 0, 25], ['Kiosco 25 Horas', 'Kiosco', 3, 0, 32], ['Remises El Rayo', 'Transporte', 6, 0, 45], ['Gomería Hermanos Pérsico', 'Gomería', 5, 2, 42], ['Yerba La Porfiada', 'Yerba', 14, 0, 110], ['Botines Toperol', 'Botines', 12, 5, 130], ['Alfajores Doña Coca', 'Golosinas', 20, 4, 210], ['Fernet Compadrito', 'Bebidas', 26, 8, 330], ['Peluquería Fade Boys', 'Estética', 10, 12, 90], ['Ropa Esquina Sur', 'Indumentaria', 22, 18, 360], ['Celulares Tirá Señal', 'Telefonía', 32, 14, 620], ['Galletitas Recreo', 'Golosinas', 38, 5, 750], ['Supermercados Changuito', 'Consumo', 44, 8, 1100], ['Botines Zurda Pro', 'Botines', 48, 20, 1800], ['Perfume Vestuario Nº 5', 'Perfumería', 40, 42, 1700], ['Banco del Potrero', 'Banco', 55, 30, 2900], ['Autos Pampa Motors', 'Automotriz', 58, 48, 4200], ['Relojes Tiempo Extra', 'Relojería', 55, 66, 5200], ['Aerolínea Cóndor Azul', 'Aerolínea', 68, 45, 6500], ['Botines Rayo Mundial', 'Botines', 76, 40, 9800], ['Joyería Quilate', 'Joyería', 66, 80, 9000], ['Gaseosa Burbuja', 'Bebidas', 82, 50, 14000]
].map(([n, r, fam, luj, w]) => ({ n, r, fam, luj, w }));
function ofertaSponsor() { const c = MARCAS.filter(m => S.b.fam >= m.fam && S.b.luj >= m.luj && !S.spo.some(s => s.n === m.n || s.r === m.r) && !(S.fl['ns' + m.n] > S.w.wk + S.w.y * 50)); if (!c.length || S.spo.length >= 4) return null; const m = wpick(c, m => m.w); return { n: m.n, r: m.r, fam: Math.max(0, m.fam - 6), luj: Math.max(0, m.luj - 8), w: Math.round(m.w * rnd(.85, 1.250)), sem: ri(16, 44), mal: 0 }; }

/* ---------- Compras: [id, nombre, descripción, precio, lujo, gasto semanal, extra] ---------- */
const COSAS = [
  ['cadena', 'Cadenita de plata', 'Brilla en la foto del vestuario', 180, 3, 0], ['celu', 'Celular nuevo', 'Con la cámara que filma bien de noche', 1400, 4, 0, { fam: 2 }], ['moto', 'Moto 110', 'Para llegar a entrenar sin dos bondis', 2200, 4, 12], ['usado', 'Auto usado con GNC', 'Frena casi siempre', 7500, 7, 40], ['botines', 'Botines a medida', 'Suben un toque el remate', 900, 2, 0, { at: 'rem' }],
  ['play', 'Consola y tele gigante', 'El plantel se instala en tu casa', 2600, 4, 5, { ves: 5 }], ['gim', 'Gimnasio en casa', 'Recuperás 4 de físico extra por semana', 14000, 5, 30, { fis: 4 }], ['viaje', 'Vacaciones en Brasil', 'Sombrero, caipi y foto', 5200, 8, 0, { cab: 12, usa: 1 }], ['reloj', 'Reloj importado', 'Da la hora igual que los otros', 16000, 11, 20], ['0km', 'Auto 0 km', 'Con olor a nuevo', 32000, 12, 120],
  ['vieja', 'Casa para la vieja', 'Lo prometiste a los 9 años', 85000, 6, 60, { cab: 30 }], ['pickup', 'Camioneta importada', 'Ocupa dos lugares en el club', 95000, 16, 320], ['f5', 'Canchitas de fútbol 5', 'Inversión: dejan plata todas las semanas', 60000, 4, -900], ['parri', 'Parrilla propia', 'Inversión: tu apodo en el cartel', 140000, 9, -2000, { fam: 3 }], ['depto', 'Depto en Puerto Madero', 'Vista al río y expensas de terror', 330000, 20, 900],
  ['country', 'Casa en un country', 'Con cancha de once en el fondo', 620000, 26, 1800], ['lancha', 'Lancha en el Delta', 'La usás dos veces por año', 210000, 14, 700], ['depor', 'Deportivo italiano', 'No pasa ningún lomo de burro', 780000, 30, 2600], ['barco', 'Yate con tu apodo', 'Amarrado casi todo el año', 2400000, 34, 6500], ['predio', 'Predio para tu club de origen', 'Seis canchas, vestuarios y pensión', 3000000, 12, 4000, { cab: 40, fam: 8 }]
].map(([id, n, d, p, luj, sem, x = {}]) => ({ id, n, d, p, luj, sem, x }));
const cosa = id => COSAS.find(c => c.id === id);
const lujoBase = () => clamp(S.cosas.reduce((a, id) => a + cosa(id).luj, 0) * .85 + (S.con?.casa ? 9 : 0), 0, 92);
const gastos = () => S.cosas.reduce((a, id) => a + cosa(id).sem, 0);
function comprar(id) { const c = cosa(id); if (S.plata < c.p || S.cosas.includes(id)) return false; S.plata -= c.p; if (!c.x.usa) S.cosas.push(id); suma('luj', c.luj); if (c.x.cab) suma('cab', c.x.cab); if (c.x.fam) suma('fam', c.x.fam); if (c.x.ves) suma('ves', c.x.ves); if (c.x.at) S.me.at[c.x.at] = clamp(S.me.at[c.x.at] + 1, 0, 97); if (c.luj > 10 && nivel() >= 4) { suma('ves', -6); postear('ElAlambrado', `${S.me.ape} llegó al entrenamiento con ${c.n.toLowerCase()} nuevo. En el vestuario hubo miraditas.`); } return true; }

/* ---------- Red social inventada ---------- */
function postear(u, t) { if (S.feed.slice(0, 18).some(p => p.t === t)) return; S.feed.unshift({ u, t, wk: S.w.wk, y: S.w.y }); S.feed.length = Math.min(S.feed.length, 30); }
function logro(id, t) { if (S.logros.some(l => l.id === id)) return false; S.logros.unshift({ id, t, wk: S.w.wk, y: S.w.y, e: edad(), c: S.me.club }); S.nuevoLogro = t; return true; }

/* ---------- Fin de semana: cuentas, desgaste y tendencia de barras ---------- */
function cerrarSemana(jugo) {
  REDES.semana();
  SELE.semana();
  GENTE.semana();
  const L = [], com = REPRE[S.me.repre].com, neto = sueldo() * (1 - com) * (CAP.soy() ? 1.080 : 1), sp = S.spo.reduce((a, s) => a + s.w, 0), g = gastos();
  INV.semana(); S.plata += neto + sp - g; if (S.plata < 0) { S.plata = 0; suma('cab', -5); L.push('Te quedaste sin plata y eso pesa en la cabeza.'); }
  for (const s of [...S.spo]) { s.sem--; if (S.b.fam < s.fam || S.b.luj < s.luj) { s.mal++; if (s.mal >= 4) { S.spo.splice(S.spo.indexOf(s), 1); L.push(`${s.n} te bajó el contrato: tu ${S.b.fam < s.fam ? 'Fama' : 'Lujo'} no alcanza.`); continue; } if (s.mal === 2) L.push(`${s.n} avisa: si no subís ${S.b.fam < s.fam ? 'la Fama a ' + s.fam : 'el Lujo a ' + s.luj}, se van.`); } else s.mal = 0; if (s.sem <= 0) { S.spo.splice(S.spo.indexOf(s), 1); L.push(`Terminó el contrato con ${s.n}.`); } }
  suma('fis', (jugo ? 13 : 19) + (S.me.at.fis - 40) * .08 + (S.cosas.includes('gim') ? 4 : 0) - Math.max(0, edad() - 31) * .8);
  S.b.luj = lerp(S.b.luj, lujoBase(), .09); { const tope = [0, 100, 74, 56, 46, 36][nivel()]; S.b.fam = clamp(S.b.fam - .2 - S.b.fam * .016 - Math.max(0, S.b.fam - tope) * .07); }
  S.b.ves = lerp(S.b.ves, 48, .03); S.b.dt = lerp(S.b.dt, 50, .035); S.b.cab = lerp(S.b.cab, 52, .06); S.b.hin = lerp(S.b.hin, 45, .015);
  const niv = [0, 900000, 160000, 45000, 20000, 9000][nivel()]; S.seg += (niv * Math.pow(S.b.fam / 100, 1.700) * 3 - S.seg) * .035 + S.b.fam * 2; S.seg = Math.max(50, S.seg);
  { const t = PUES.semana(jugo); if (t) L.push(t); } LES.pasa(); return L;
}
function fichaCierre() { const t = S.st.t; S.st.c.unshift({ y: S.w.y, club: S.me.club, lg: lgOf(S.me.club), ...t, ovr: Math.round(ovr()) }); S.st.t = cero(); }
