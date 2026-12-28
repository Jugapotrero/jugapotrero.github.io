/* El mercado de pases: rumores antes de que abra, reunión con el dirigente, cláusulas, acuerdo entre clubes y último día con reloj.
   Estado en S.mer: rad clubes que te siguen { i, n interés 0-100, r lo que hiciste } · pre la oferta a la que le diste el sí · nu hay algo nuevo para ver
   Cada oferta (S.ofertas) suma: ac acuerdo entre clubes (libre, si, cla, neg) · tp carácter del dirigente · pac paciencia · cl cláusulas · ped lo que ya te dieron */
const TEMP = {
  agarrado: { n: 'Cuida cada peso', d: 'Tiene una calculadora en la mano y no la suelta.', p: 3, b: { wk: -.16, prima: -.14, resc: .12, num: .14, pas: .06 } },
  apurado: { n: 'Está apurado', d: 'Tiene otra reunión en veinte minutos. Y un avión. Y hambre.', p: 2, b: { '*': .13 } },
  fanfa: { n: 'Le gusta alardear', d: 'Te mostró tres relojes y todavía no te dijo hola.', p: 3, b: { prima: .16, casa: .2, num: .1, wk: .03, resc: -.12 } },
  hincha: { n: 'Es más hincha que dirigente', d: 'Se emocionó cuando entraste. Tiene la camiseta abajo del saco.', p: 4, b: { num: .2, pen: .2, rol: .12, tit: .08, resc: -.2 } },
  contador: { n: 'Paga por resultados', d: 'Trajo una planilla. Vos sos la fila 48.', p: 3, b: { tit: .22, gol: .2, val: .2, wk: -.08, casa: -.1 } }
};
/* Lo que podés pedir. b: chance de base · si: cuándo tiene sentido · f: qué cambia · ok: lo que contesta si acepta */
const PIDO = {
  wk: { t: 'Más sueldo', d: 'Entre 10% y 18% más por semana', b: .5, v: 2, f: o => o.wk = Math.round(o.wk * rnd(1.100, 1.180)), ok: '“Está bien. Pero a mi señora le digo que fue menos.”' },
  prima: { t: 'Más plata al firmar', d: 'La mitad más de prima', b: .54, f: o => o.prima = Math.round(o.prima * 1.500), ok: '“Te la doy en dos cheques. Uno es bueno.”' },
  gol: { t: 'Más premio por gol', d: 'Casi el doble por cada gol', b: .58, si: () => !['ARQ', 'DEF'].includes(S.me.pos), f: o => o.gol = Math.round(o.gol * 1.900), ok: '“Si me hacés veinte, te los pago llorando de alegría.”' },
  val: { t: 'Premio por arco en cero', d: 'Cobrás cada vez que no les hacen goles', b: .58, si: () => ['ARQ', 'DEF'].includes(S.me.pos), f: o => o.cl.val = Math.round(o.wk * .14), ok: '“Cero goles, plata. Un gol, nada. Me gusta. Es como mi matrimonio.”' },
  rol: { t: 'Que me aseguren el puesto', d: 'Subís un escalón en el equipo', b: .34, si: o => ['Promesa', 'Rotación'].includes(o.rol), f: o => o.rol = { Promesa: 'Rotación', Rotación: 'Titular' }[o.rol], ok: '“Yo le aviso al técnico. Él no sabe, pero yo le aviso.”' },
  tit: { t: 'Premio si salimos campeones', d: 'El doble del premio de siempre', b: .6, f: o => o.cl.tit = 1, ok: '“Campeones, dice. Firmo ya. Y si pasa, lo pago cantando.”' },
  resc: { t: 'Cláusula de rescisión baja', d: 'El próximo que te quiera la paga y te vas sin trabas', b: .4, si: o => o.an > 1, f: o => o.cl.resc = 1, ok: '“La pongo. Pero si te vas a los seis meses, no me saludes.”' },
  num: { t: 'La camiseta 10', d: 'Un poco de Fama y la gente ilusionada', b: .46, si: o => S.me.pos !== 'ARQ' && o.num !== 10, f: o => o.num = 10, ok: '“La tiene el Tano. Yo hablo con el Tano. Dios me ayude.”' },
  pen: { t: 'Los penales los pateo yo', d: 'Te tocan bastantes más penales', b: .5, si: () => ['DEL', 'EXT', 'ENG'].includes(S.me.pos), f: o => o.cl.pen = 1, ok: '“Hecho. Pero el primero que errás, lo pagás vos.”' },
  pas: { t: 'Pasajes para mi familia', d: 'La distancia deja de enfriar a los tuyos', b: .66, si: o => paisDe(o.i) !== 'Argentina', f: o => o.cl.pas = 1, ok: '“Que venga su madre. ¿Cocina?”' },
  casa: { t: 'Casa y auto', d: 'Lujo desde el primer día', b: .5, si: o => LG[lgOf(o.i)].niv <= 3, f: o => o.cl.casa = 1, ok: '“Hay un departamento con vista. Vista a otro departamento, pero vista.”' }
};
const CLAU = { val: x => `${plata(x)} por arco en cero`, tit: () => 'Premio doble por título', resc: () => 'Rescisión baja', pen: () => 'Pateás los penales', pas: () => 'Pasajes para tu familia', casa: () => 'Casa y auto' };

/* Trabas del último día: [id, título, qué pasa, opciones, condición]
   opción: [qué hacés, minutos, atributo o barra, base, si sale, si no sale]. Sin atributo sale siempre, pero tarda */
const TRABA = [
  ['cuota', 'La última cuota', 'Los clubes se pusieron de acuerdo en todo menos en la última cuota. Uno dice marzo. El otro, también, pero de otro año.', [['Resigno un poco de prima', 35, 0, 1, 'Pusiste de la tuya y se dieron la mano. Los dos te miran como a un santo.', '', o => o.prima = Math.round(o.prima * .55)], ['Que mi representante los siente juntos', 70, 'rep', .55, 'Los encerró en una sala con sándwiches. Salieron amigos.', 'Salieron peor. Uno se llevó los sándwiches.'], ['Espero que se arreglen', 135, 0, 1, 'Dos horas y pico. Pero se arreglaron.']]],
  ['medica', 'La revisación médica', 'Falta el apto médico y el doctor está en el cumpleaños de quince de la hija.', [['Voy al salón de fiestas', 45, 'fam', .5, 'Te revisó entre el vals y la torta. Apto. Te llevaste un souvenir.', 'Te hicieron bailar. El doctor no tenía el estetoscopio.'], ['Otro médico, el del barrio', 65, 'fis', .5, 'Te tomó el pulso, te miró la lengua y firmó. “Este corre.”', 'Pidió una placa. La máquina de placas está de vacaciones.'], ['Espero a que vuelva', 125, 0, 1, 'Volvió con serpentina en el pelo. Apto.']]],
  ['nombre', 'El apellido mal escrito', 'En el contrato pusieron tu apellido con una letra de más. Legalmente, están contratando a otro.', [['Lo corrijo con lapicera', 10, 'cab', .4, 'Pasó. Nadie miró dos veces.', 'Lo miraron dos veces. Hay que imprimir todo de nuevo.'], ['Que lo impriman de nuevo', 60, 'rep', .7, 'La impresora arrancó al segundo golpe.', 'Se quedó sin tinta en la hoja 11 de 12.'], ['Que lo rehaga la escribana', 115, 0, 1, 'Quedó impecable. Hasta le puso moño.']]],
  ['presi', 'El presidente no atiende', 'Falta la firma del presidente de tu club. El teléfono suena y suena. Alguien lo vio en un asado.', [['Voy al asado', 50, 'hin', .52, 'Firmó con chimichurri en el dedo. La mancha tiene valor legal.', 'Te sentaron, te sirvieron y no había lapicera.'], ['Le escribo que quiero irme', 25, 'dt', .4, '“Andá tranquilo, pibe.” Mandó la firma por foto.', 'Te clavó el visto.'], ['Que lo busque el vice', 120, 0, 1, 'Lo encontró durmiendo la siesta. Firmó dormido.']]],
  ['sistema', 'Se cayó el sistema', 'Los pases se cargan en una página. La página dice “vuelva a intentarlo más tarde”.', [['Apretar “recargar” sin parar', 40, 'cab', .45, 'A la intento 214, entró. Gritaste como un gol.', 'Te bloqueó por robot. Le explicaste que no. No te cree.'], ['Llamar a un primo que sabe de computadoras', 60, 'rep', .5, 'Tu primo dijo “probá con otro navegador”. Era eso.', 'Tu primo dijo “apagá todo”. Apagaron todo.'], ['Llevar los papeles a mano', 130, 0, 1, 'Llegaron en moto, con casco y sello.']]],
  ['transito', 'La autopista cortada', 'Tenés que firmar en persona y hay un camión de sandías volcado en la autopista.', [['Bajo y sigo en moto', 40, 'vel', .55, 'Un hincha te llevó a cambio de una selfie. Llegaste peinado para atrás.', 'La moto era de reparto. Hicieron dos entregas antes.'], ['Corto camino por colectora', 65, 'cab', .55, 'Conocías el atajo de cuando tomabas el 60.', 'No era por ahí. Era por allá.'], ['Espero a que limpien', 120, 0, 1, 'Te comiste media sandía. Llegaste.']]],
  ['dt', 'El DT se plantó', 'Tu técnico dice que sin reemplazo no te deja ir. Está sentado en la puerta de la oficina. Literal.', [['Hablo con él', 35, 'dt', .5, 'Te abrazó. “Andate antes de que me arrepienta.”', '“Yo te hice debutar”, dijo. No te hizo debutar.'], ['Le consigo reemplazo', 70, 'ves', .5, 'Convenciste a un compañero de jugar en tu lugar. Le debés una vida.', 'El reemplazo que propusiste se retiró en 2019.'], ['Que lo arregle la dirigencia', 125, 0, 1, 'Le prometieron dos refuerzos. No van a venir, pero se levantó.']], () => !sinContrato()],
  ['canje', 'El del canje no quiere', 'En el pase entra un jugador de ellos a cambio, y el muchacho dice que allá hace mucho calor.', [['Lo llamo y le hablo del club', 40, 'ves', .5, 'Le contaste del buffet. Está haciendo la valija.', 'Le contaste de la humedad. Un error.'], ['Que pongan plata en lugar de él', 60, 'rep', .5, 'Aceptaron. Él también: ni se enteró.', 'No hay más plata. Había, dicen, pero no.'], ['Buscan a otro', 120, 0, 1, 'Encontraron a uno que ama el calor.']], () => !sinContrato()],
  ['dni', 'El documento', 'Te piden el DNI. Está en el otro pantalón. El otro pantalón está en lo de tu vieja.', [['Mami, sacale una foto', 20, 'ma', .45, 'La foto salió movida, pero se lee.', 'Mandó una foto del gato. Dice que el gato está arriba del DNI.'], ['Que lo traiga un remís', 65, 'hin', .62, 'El remisero es hincha. Llegó en veinte.', 'Se quedó hablando con tu vieja. Ravioles de por medio.'], ['Voy yo', 125, 0, 1, 'Fuiste, volviste, y trajiste dos táper.']]],
  ['tercero', 'Un tercero en discordia', 'Apareció otro club a último momento y ofrece más. Los dirigentes se pusieron a mirar el techo.', [['“Yo ya di mi palabra”', 30, 'cab', .55, 'Se hizo un silencio. El otro club cortó. Sigue lo tuyo.', 'La palabra, en ese edificio, cotiza poco.'], ['Que igualen la oferta', 70, 'rep', .48, 'Igualaron. Y a vos también te subieron un poquito.', 'No igualaron. Pidieron un cuarto intermedio.', o => o.wk = Math.round(o.wk * 1.060)], ['Dejo que comparen', 130, 0, 1, 'Compararon. Ganaste vos, por cansancio.']]],
  ['foto', 'Se filtró una foto', 'Hay una foto tuya con la camiseta nueva puesta, y todavía no firmaste nada. Tu club está furioso.', [['Digo que es para un disfraz', 20, 'cab', .4, 'Es carnaval en algún lado. Zafaste.', 'La camiseta tenía tu apellido.'], ['Pido disculpas a la gente', 50, 'hin', .55, 'Te perdonaron. Algunos hasta te desearon suerte.', 'Contestaron doce mil personas. Ninguna te deseó suerte.'], ['Espero que baje la espuma', 125, 0, 1, 'A las dos horas hablaban de otra cosa.']], () => !sinContrato()],
  ['formacion', 'Los derechos de formación', 'Un club de barrio reclama su parte: dice que te formó. Fuiste dos veces, y una llovía.', [['Les dono pelotas y arreglo', 40, 0, 1, 'Firmaron la renuncia y te hicieron socio honorario.', '', o => { S.plata = Math.max(0, S.plata - Math.max(60, sueldo() * .5)); }], ['Busco un testigo', 65, 'am', .5, 'El Chino declaró que esa tarde no salieron del kiosco. Caso cerrado.', 'El Chino declaró. Mejor no hubiera declarado.'], ['Que resuelva la liga', 130, 0, 1, 'La liga resolvió. Era un formulario.']]]
];
const MERC = {
  e: () => S.mer ||= { rad: [], pre: null, nu: 0 },
  cierra: () => S.w.wk === 3 || S.w.wk === 24,
  /* El dirigente que te toca: inventado, siempre el mismo para cada club y año */
  dir(o) {
    const lg = lgOf(o.i), h = hx(cn(o.i) + S.w.y), X = { eng: ['Mister Harrowgate', 'Mister Pembleton'], esp: ['Don Eusebio Carvallal', 'Don Íñigo Berrazaga'], ita: ['Dottor Santarelli', 'Commendatore Pugliatti'], ale: ['Herr Böttinger', 'Herr Lindenau'], fra: ['Monsieur Dufresnoy', 'Monsieur Labadie'], por: ['Senhor Valadares', 'Senhor Quintela'], bra: ['Seu Nivaldo', 'Doutor Peçanha'] }[lg.slice(0, 3)];
    const L = paisDe(o.i) === 'Argentina' ? ['Rubén Tortorelli', 'Mirta Basterrica', 'Cacho Villafuerte', 'Norberto Quintales', 'Susana Del Pozo', 'Hugo Peralbo', 'Tito Garmendia', 'Alicia Roncoroni'] : X || ['El director deportivo', 'El secretario del club']; return L[h % L.length];
  },
  cara(o) { const n = this.dir(o), h = hx(n), m = /Mirta|Susana|Alicia/.test(n); return FOTO.cara({ k: ['l', ['2b2f38', '3a4a6a', '4a3a2c', '38443a'][h % 4], 'f4f1e6'], n: 0, vi: 0, tat: 0, al: 1, cp: 0, piel: PIELES[h % 6], pelo: ['#b9bcc2', '#5a5350', '#e9e4d8', '#2a1b11'][h % 4], pe: m ? 5 : [0, 2, 4, 6][h % 4], barba: m ? 0 : [0, 3, 0, 2, 1][h % 5], ca: h % 8 }, '', { w: 256 }); },
  /* Completa una oferta recién generada (o una de una carrera vieja) */
  pone(o) {
    if (o.tp) return o; o.cl ||= {}; o.ped ||= []; o.tp = pick(Object.keys(TEMP)); o.pac = TEMP[o.tp].p; if (o.renueva) { o.ac = 'si'; return o; }
    const p = nivel() >= 5 ? .92 : .5 + (S.fl.pideSalir ? .25 : 0) + (S.con.rol === 'Figura' ? -.16 : S.con.rol === 'Titular' ? -.04 : .1) - (S.b.dt - 50) / 500 + (S.con.fin === S.w.y ? .18 : 0); o.ac = S.me.club < 0 || sinContrato() ? 'libre' : S.con.resc ? 'cla' : chance(p) ? 'si' : 'neg'; return o;
  },
  AC: { libre: ['Tenés el pase en tu poder', 'b'], si: ['Los clubes ya arreglaron', 'b'], cla: ['Pagan tu cláusula', 'b'], neg: ['Los clubes todavía negocian', 'm'] },
  lista: o => ['libre', 'si', 'cla'].includes(o.ac),
  clau: cl => Object.entries(cl || {}).filter(([k, v]) => CLAU[k] && v).map(([k, v]) => CLAU[k](v)),

  /* ---------- rumores ---------- */
  siembra() { const e = this.e(); e.rad = generarOfertas(4).slice(0, 4).map(o => ({ i: o.i, n: ri(24, 62) })); e.nu = e.rad.length ? 1 : 0; e.pre = null; this.rumor(); },
  semana() {
    const e = this.e(), f = S.me.forma[S.me.forma.length - 1]; if (ventana() || !e.rad.length) return; for (const r of e.rad) r.n = clamp(r.n + (f ? (f - 6.500) * 6 : 0) + rnd(-7, 8)); const fuera = e.rad.filter(r => r.n < 12); e.rad = e.rad.filter(r => r.n >= 12);
    if (fuera[0]) postear('ElAlambrado', `${cn(fuera[0].i)} se bajó: ya no sigue a ${REDES.yo()}. Miran otras vidrieras.`); else if (chance(.55)) this.rumor();
  },
  rumor() {
    const e = this.e(); if (!e.rad.length) return; const r = wpick(e.rad, r => r.n + 5), C = cn(r.i), yo = REDES.yo(), L = r.n > 62 ? [['Merlo', `${C} prepara una oferta por ${yo}. Quieren tenerlo desde el primer día.`], ['Grova', `En ${C} ya hablan del número de camiseta de ${yo}. Va en serio.`], ['ElAlambrado', `El utilero de ${C} preguntó qué talle usa ${yo}. Sacá tus conclusiones.`]] : r.n > 38 ? [['Merlo', `${C} pidió informes por ${yo}. Por ahora, solo informes.`], ['Grova', `${C} mandó a alguien a ver a ${yo}. Fue con anteojos negros y un paraguas. No llovía.`], ['LaVozDelTablon', `¿${yo} a ${C}? Mi cuñado dice que sí. Mi cuñado también dijo que venía Messi.`]] : [['ElAlambrado', `${C} le puso “me gusta” a un video de ${yo}. Tranquilos. O no.`], ['Neutral', `Como hincha neutral digo que ${yo} en ${C} sería un robo. A favor de ${C}.`], ['DatoMata', `1 — Dirigentes de ${C} vistos comiendo un choripán en la cancha de ${yo}.`]]; const [u, x] = pick(L); postear(u, x);
  },
  /* Qué hacés con un rumor. Una sola vez por club */
  reac(k, q) {
    const e = this.e(), r = e.rad[k]; if (!r || r.r) return null; r.r = q; const C = cn(r.i), yo = REDES.yo();
    if (q === 'gui') { r.n = clamp(r.n + ri(16, 26)); suma('hin', -4); suma('dt', -4); suma('fam', 4); postear('PotreroTV', `${yo} le puso un corazón a la foto de la cancha de ${C}. A las 3:40 de la mañana.`); return `En ${C} lo tomaron como un sí. En tu club, también.`; }
    if (q === 'des') { r.n = clamp(r.n - ri(22, 34)); suma('hin', 5); suma('dt', 4); postear('PotreroTV', `${yo}: “Tengo contrato y acá estoy bárbaro”. ${C} tomó nota.`); return `Tu gente respiró. ${C} miró para otro lado.`; }
    const ok = chance(clamp(.35 + GENTE.v(S.me.repre) / 220 + REPRE[S.me.repre].q * .08, .1, .9)); r.n = clamp(r.n + (ok ? ri(14, 24) : -ri(6, 14))); return ok ? `${REPRE[S.me.repre].n} llamó a ${C} y cayó simpático. Les interesás más que antes.` : `${REPRE[S.me.repre].n} llamó a ${C} y habló cuarenta minutos de otra cosa.`;
  },
  /* Se abre el mercado: los que te seguían en serio aparecen con una oferta y se suman otros */
  abre(n = 0) {
    const e = this.e(), S1 = e.rad.filter(r => chance(clamp(r.n / 100 + .12, .05, .96))), base = generarOfertas(n), usa = new Set(), out = []; for (const r of S1) { const o = ofertaDe(r.i); if (o) { if (r.n > 60) o.wk = Math.round(o.wk * 1.080); usa.add(r.i); out.push(o); } } const tot = Math.max(n, Math.min(6, Math.max(base.length, out.length + 1))); for (const o of base) if (out.length < tot && !usa.has(o.i)) out.push(o);
    e.rad = []; e.pre = null; e.nu = 0; return out.map(o => this.pone(o)).sort((a, b) => b.wk - a.wk);
  },

  /* ---------- la reunión ---------- */
  pedidos: o => Object.entries(PIDO).filter(([k, x]) => (o.ped.filter(p => p === k).length < (x.v || 1)) && !(o.nego || []).includes(k) && (!x.si || x.si(o))).map(([k]) => k),
  chance(o, k) { const T = TEMP[o.tp].b, R = REPRE[S.me.repre]; return clamp(PIDO[k].b + (T[k] || 0) + (T['*'] || 0) + R.q * .04 + (GENTE.v(S.me.repre) - 50) / 330 + (o.rol === 'Figura' ? .1 : 0) + (o.renueva ? (S.b.hin - 50) / 400 : 0) + (o.hielo || 0) - o.ped.length * .11, .04, .93); },
  /* Pide algo. Devuelve { ok, t, fin }: fin 1 se terminó la reunión, 2 además retiraron la oferta */
  pide(o, k) {
    if (chance(this.chance(o, k))) { PIDO[k].f(o); o.ped.push(k); return { ok: 1, t: PIDO[k].ok }; } o.pac--; (o.nego ||= []).push(k);
    if (o.pac > 0) return { ok: 0, t: pick(['“No.” Ni parpadeó.', 'Se rió. No era un chiste.', '“¿Y qué más? ¿El escudo también?”', 'Anotó algo en un papel. Lo tachó. Te mostró la tachadura.', '“Eso, acá, no se lo dimos ni al goleador.”', 'Miró a la secretaria. La secretaria miró al techo.']) };
    if (!o.renueva && chance(.34)) return { ok: 0, fin: 2, t: '“Hasta acá llegamos.” Se levantó, agarró la oferta y se la guardó en el saco.' }; return { ok: 0, fin: 1, t: '“Esto es lo último. Lo tomás o lo dejás.” Y cerró la carpeta.' };
  },
  /* Romper el hielo: una vez por reunión */
  HIELO: [['Le hablo del club', 'hin', 'Le nombraste a un ídolo de 1974. Se le llenaron los ojos.', 'Le nombraste a un ídolo del clásico rival.'], ['Le acepto el café', 'cab', 'Estaba horrible y te lo tomaste entero. Eso acá vale oro.', 'Se te volcó sobre el contrato. Justo en tu sueldo.'], ['Le llevo unas facturas', 'ves', 'Se comió tres medialunas y aflojó la corbata.', 'Es celíaco.']],
  hielo(o, i) { const [, b, ok, no] = this.HIELO[i], si = chance(clamp(.55 + (S.b[b] - 50) / 200, .15, .92)); o.hi = 1; if (si) o.hielo = .1; else o.pac = Math.max(1, o.pac - 1); return { ok: si, t: si ? ok : no }; },

  /* ---------- acuerdo entre clubes ---------- */
  /* Cada semana de mercado las negociaciones se mueven. Devuelve lo que hay que contar */
  avanza() {
    const e = this.e(), L = []; if (!ventana()) return L; for (const o of [...S.ofertas]) { if (o.ac !== 'neg') continue; const C = cn(o.i), x = RNG.next(), yo = e.pre === o.i; if (x < .34 + (yo ? .1 : 0)) { o.ac = 'si'; L.push({ o, t: `${C} y ${cn(S.me.club)} se pusieron de acuerdo.`, yo }); postear('Merlo', `Hay acuerdo entre ${C} y ${cn(S.me.club)} por ${REDES.yo()}. Falta la firma.`); } else if (x > (yo ? .95 : .88)) { S.ofertas.splice(S.ofertas.indexOf(o), 1); if (yo) e.pre = null; L.push({ t: `${C} se cansó de negociar con tu club y se fue a buscar a otro.`, yo }); } }
    return L;
  },
  oferta() { const e = this.e(); return e.pre === null || e.pre === undefined ? null : S.ofertas.find(o => o.i === e.pre) || null; },

  /* ---------- último día ---------- */
  /* Estado del juego del reloj: h minutos desde las 18, L trabas que quedan */
  dia(o) { const L = shuffle(TRABA.filter(t => !t[4] || t[4]())).slice(0, 3); return { o, h: ri(0, 25), L, k: 0, us: [] }; },
  val(a) { return a === 'rep' ? GENTE.v(S.me.repre) + REPRE[S.me.repre].q * 6 : a === 'ma' || a === 'am' ? GENTE.v(a) : S.b[a] ?? clamp(S.me.at[a]); },
  prob(p) { return p[2] ? clamp(p[3] + (this.val(p[2]) - 50) / 170, .08, .93) : null; },
  hora: m => { const t = Math.min(1440, 1080 + m), h = Math.floor(t / 60) % 24; return `${String(h).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`; },
  /* Intenta destrabar. Si sale mal se pierde ese tiempo y la mitad más */
  juega(D, i) { const T = D.L[D.k], p = T[3][i], pr = this.prob(p), ok = pr === null || chance(pr); D.h += Math.round(p[1] * (ok ? 1 : 1.400) + rnd(-4, 6)); if (ok) { p[6]?.(D.o); D.k++; D.us = []; } else D.us.push(i); return { ok, t: ok ? p[4] : p[5], fin: D.h >= 360 ? 'no' : D.k >= D.L.length ? 'si' : '' }; },
  cae(o) { const C = cn(o.i), yo = REDES.yo(), e = this.e(); e.pre = null; suma('cab', -9); suma('hin', -5); suma('dt', -4); suma('fam', 4); postear('Merlo', `Se cayó el pase de ${yo} a ${C}: no llegaron los papeles a tiempo.`); postear('ElAlambrado', `${yo} se queda en ${cn(S.me.club)}. Mañana, a entrenar y a mirar el piso.`); },
  /* Un llamado de último momento, cada tanto, si no firmaste nada en este mercado */
  sorpresa() { if (S.fl.fv === S.w.y * 100 + (S.w.wk > 10 ? 2 : 1) || sinContrato() || !chance(.3)) return null; const o = generarOfertas(3).filter(o => !S.ofertas.some(q => q.i === o.i)).sort((a, b) => S.w.str[b.i] - S.w.str[a.i])[0]; if (!o || S.w.str[o.i] < S.w.str[S.me.club] - 1) return null; this.pone(o); o.ac = 'neg'; o.wk = Math.round(o.wk * 1.120); return o; },

  /* ---------- la presentación ---------- */
  /* [lo que decís, efectos, titular, marca] */
  FRASE: [
    ['“Vengo a trabajar. Lo demás se habla en la cancha.”', { dt: 6, cab: 3 }, x => `${x.yo}, en ${x.c}: “Vengo a trabajar”. Y se fue a trabajar.`],
    ['“Vine a salir campeón.”', { hin: 9, fam: 4 }, x => `${x.yo} en ${x.c}: “Vine a salir campeón”. Queda grabado. En serio, está grabado.`, 'prom'],
    ['Beso el escudo y no digo nada', { hin: 6, fam: 2, ves: -1 }, x => `${x.yo} besó el escudo de ${x.c}. ${x.exs ? 'Ya van varios escudos, pero este lo besó con ganas.' : 'La platea se derritió.'}`],
    ['“Mi vieja ya compró la platea.”', { hin: 4, cab: 6, fam: 3 }, x => `La mamá de ${x.yo} ya tiene platea en ${x.c}. Fuentes cercanas dicen que lleva termo.`, 'ma'],
    ['Hago cincuenta jueguitos', { fam: 7, hin: 4, dt: -2 }, x => `${x.yo} hizo jueguitos en su presentación en ${x.c}. Contamos 50. Uno fue con la rodilla.`]
  ],
  frases: () => { const L = [MERC.FRASE[0], MERC.FRASE[1]]; L.push(pick(MERC.FRASE.slice(2))); return L; },
  dijo(f) { const x = { yo: REDES.yo(), c: cn(S.me.club), exs: S.exs.length > 2 }; for (const k in f[1]) suma(k, f[1][k]); postear('PotreroTV', f[2](x)); if (f[3] === 'prom') S.fl.prom = { y: S.w.y, i: S.me.club }; if (f[3] === 'ma') GENTE.suma('ma', 5); },
  /* A fin de año te cobran (o te festejan) lo que prometiste */
  cuentas(campeon) { const p = S.fl.prom; if (!p || p.y !== S.w.y) return ''; S.fl.prom = 0; if (p.i !== S.me.club) return ''; if (campeon) { suma('hin', 10); suma('fam', 5); return 'Dijiste que venías a salir campeón. Y saliste campeón. Hay remeras.'; } suma('hin', -6); return 'Dijiste que venías a salir campeón. La tribuna tiene memoria y una bandera que lo recuerda.'; }
};
