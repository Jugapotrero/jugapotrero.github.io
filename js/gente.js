/* Tu gente: familia, amigo, representante y pareja. Cada persona tiene una relación de 0 a 100, escribe por el chat cada tanto
   y se acuerda de lo que hiciste. Todos los personajes son inventados. La pantalla está en js/chat.js.
   Estado en S.gte: v relación, c mensajes, pe lo que espera respuesta, pr promesas, u cuándo salió cada charla, m memoria, q en cola */
const SEMG = 43;
const PERS = {
  ma: { n: 'Mami', q: 'Tu vieja, Norma', v: 74, c: '#b8577e', h: 'mensaje de mamá' },
  her: { n: 'Caro', q: 'Tu hermana', v: 62, c: '#7a5bb5', h: 'hermana' },
  am: { n: 'El Chino', q: 'Tu amigo del barrio', v: 68, c: '#3f7d58', h: 'amigo' },
  tio: { n: 'Tío Quique', q: 'Tu representante y tu tío', v: 74, c: '#a3702c', re: 1 },
  chanta: { n: 'Rolo Mancuso (nº 4)', q: 'Tu representante', v: 50, c: '#3a4a7a', re: 1 },
  agencia: { n: 'Vera, de Doble Cinco', q: 'Tu representante', v: 52, c: '#2f6b7a', re: 1 },
  juli: { n: 'Juli', q: 'Tu pareja. Hace muebles', v: 62, c: '#b5623c', pa: 1 },
  lu: { n: 'Lu', q: 'Tu pareja. Trabaja en un vivero', v: 62, c: '#5d8a3a', pa: 1 }
};
/* Lo que podés prometer: qué actividad de la semana lo cumple y cómo se cuenta */
const PROM = { casa: 'pasar a tomar mates', pibes: 'ir al picadito', cita: 'hacer un plan de a dos', gol: 'dedicarle un gol' };

/* Charlas. [id, persona, mensajes, opciones, extra]
   opción: [lo que contestás, cambio en la relación, efectos, lo que te responden, extra]. Un texto que empieza con * es narración.
   extra de la opción: ch probabilidad (si falla: mal, dm, fm) · pr [promesa, semanas] · f función · sig [charla, semanas mín, máx] · me recuerdo
   extra de la charla: si condición · cada semanas antes de repetir · w peso · una sola vez · urg no espera turno · re: solo aparece cuando pasa algo · vis: qué dice si la dejás en visto */
const CHARLA = {};
[
  /* ---------- Tu vieja ---------- */
  ['ma_comer', 'ma', ['hijo comiste', 'te lo pregunto en serio', 'mandame foto del plato'], [
    ['Le mando foto de la ensalada', 3, { fis: 2 }, 'eso es la guarnición. y la comida??'],
    ['Milanesa con puré, vieja', 6, { cab: 4 }, 'ESE ES MI HIJO. se la mostré a la del 4º B', { ch: .7, dm: -2, fm: { cab: -1 }, mal: ['dice Caro que esa foto es de internet', 'tiene marca de agua'] }],
    ['Estoy entrenando, después hablamos', -4, { dt: 1 }, ['bueno no te molesto mas', '*Es el “no te molesto más” más largo de tu vida.']]]],
  ['ma_ravioles', 'ma', ['el domingo hago ravioles', x => GENTE.fallo('ma') ? 'la otra vez te esperé con la mesa puesta. te lo digo sin rencor. con un poquito' : 'venís o le doy tu silla al perro'], [
    ['Voy, guardame un lugar', 3, {}, 'le aviso al perro', { pr: ['casa', 2] }],
    ['No llego, tengo concentración', -3, { dt: 1 }, ['bueno', 'el perro está contentísimo']],
    ['¿Y si me los mandás en un táper?', 2, { cab: 3 }, ['te mandé cuatro', 'los táper VUELVEN']]], { si: () => enAr(), cada: 70, vis: 'comió el perro. dos platos' }],
  ['ma_face', 'ma', ['le escribí a tu DT por facebook', 'no te enojes'], [
    ['¿Qué le pusiste, vieja?', 4, { dt: 3 }, ['que te haga abrigar en el entretiempo', 'me puso un corazón']],
    ['Borralo ya', -5, { cab: -1 }, ['no sé borrar', 'le mandé otro para explicarle']]], { una: 1, si: () => nivel() <= 5 }],
  ['ma_viejo', 'ma', ['tu padre no te lo va a decir', 'pero grabó tu último partido arriba del video del casamiento de tu prima', 'ahora hay que decirle a tu prima'], [
    ['Decile que lo quiero', 6, { cab: 8 }, ['le dije', 'dijo “bueno”. después se fue a regar. está lloviendo']],
    ['¿Y qué dijo del partido?', 3, { cab: 3, dt: 1 }, 'que te perfiles mejor. y que comas']], { una: 1, si: () => S.st.tot.pj > 5 }],
  ['ma_heladera', 'ma', ['no te quiero molestar', 'pero la heladera hace ruido a lancha'], [
    ['Te compro una nueva', 11, { $$: -220, cab: 5 }, ['NO GASTES', 'que tenga luz adentro']],
    ['Te mando un técnico', 5, { $$: -35 }, 'vino. tomó mates tres horas. ahora hace ruido a moto'],
    ['Este mes no llego', -2, { cab: -2 }, 'no pasa nada hijo. le bajo el volumen a la radio y se compensa']], { una: 1, si: () => S.plata > 400 }],
  ['ma_cumple', 'ma', ['el jueves cumplo años', 'no quiero nada eh'], [
    ['Voy a cenar con vos', 4, {}, 'no hacía falta. hago lechón', { pr: ['casa', 2] }],
    ['Bueno, si no querés nada…', -12, { cab: -3 }, ['aja', '*Caro te mandó un mensaje aparte. Dice solamente “sos un animal”.']],
    ['Te mando un regalo', 7, { $$: -60, cab: 2 }, 'es hermoso. no lo voy a usar para que no se gaste']], { cada: 129, vis: 'no te preocupes. sopló las velas el perro' }],
  ['ma_vecina', 'ma', ['la hija de la vecina te quiere sacar una foto', 'le dije que sí', 'están todos en el living. son catorce'], [
    ['Videollamo y saludo a todos', 6, { hin: 4, fam: 2, cab: 2 }, 'llamaste justo cuando la abuela hablaba mal de vos. un éxito'],
    ['Vieja, avisame antes', -3, { cab: 1 }, ['les dije que estabas en el baño', 'desde las tres']]], { si: () => S.b.fam > 12 }],
  ['ma_audio', 'ma', ['*Te mandó un audio de siete minutos. Dura siete minutos porque se lo olvidó prendido.', 'perdon se grabó la novela'], [
    ['Lo escuché igual, ¿con quién se queda?', 6, { cab: 5 }, 'con el doctor. pero el doctor es malo. TE CUENTO'],
    ['Vieja, estoy en el gimnasio', -2, { fis: 2 }, 'abrigate al salir']]],
  ['ma_bufanda', 'ma', ['te tejí una bufanda del club', 'mide tres metros. me distraje'], [
    ['La uso en la próxima nota', 7, { hin: 4, fam: 2 }, 'te vi en la tele. te da dos vueltas y te sobra para el micrófono'],
    ['La guardo en casa', 1, { cab: 2 }, 'guardala con naftalina']], { una: 1, si: () => S.w.wk > 10 && S.w.wk < 30 }],
  ['ma_casanueva', 'ma', ['hijo hoy dormí en la casa nueva', 'me levanté tres veces a prender y apagar las luces', 'tu padre dice que me calme'], [
    ['Te lo prometí a los nueve, vieja', 12, { cab: 14 }, ['no me hagas llorar que tengo el horno prendido', 'puse una foto tuya en la entrada. de tamaño natural']]], { una: 1, si: () => S.cosas.includes('vieja') }],
  ['ma_gol', 'ma', x => [`GOOOL HIJO GOOOOL`, x.n > 1 ? `${x.n} GOLES. TU PADRE SE COLGÓ DE LA PARRA` : 'te vi por la tele del bar porque la nuestra se colgó. la golpeó tu padre'], [
    ['Fue para vos, vieja', 9, { cab: 6 }, 'YA SÉ. le avisé a todo el bar'],
    ['Me salió de casualidad', 2, { cab: 2, ves: 1 }, 'no digas eso adelante de la gente']], { re: 1, cada: 90 }],
  ['ma_sel', 'ma', ['HIJO', 'HIJO', 'LA SELECCION', '*Los próximos nueve mensajes son letras sueltas.'], [
    ['Vieja, respirá', 8, { cab: 7 }, 'estoy respirando desde las diez de la mañana. ya planché la camiseta. planché tres'],
    ['Es un paso más', 2, { cab: 3, dt: 2 }, 'no te hagas el humilde conmigo que yo te cambié los pañales']], { re: 1, cada: 200 }],
  ['ma_les', 'ma', ['te vi salir en el carrito', 'decime la verdad. la verdad de verdad'], [
    ['Me duele, pero voy a estar bien', 7, { cab: 6 }, 'te estoy mandando caldo con el remisero. le dije que maneje despacio por el caldo'],
    ['No es nada', -3, { cab: -1 }, ['cuando eras chico dijiste eso con el dedo en la puerta', 'mandame la radiografía. la miro contra la ventana']]], { re: 1, cada: 90 }],
  ['ma_roja', 'ma', ['te echaron', 'te leí los labios', 'yo no te crié así'], [
    ['Perdón, vieja', 5, { cab: 3 }, 'a mi no. a la mamá del árbitro'],
    ['Dije “¡qué bruto!”', 2, { cab: 4 }, 'jaja no. pero te quiero']], { re: 1, cada: 60 }],
  ['ma_lejos', 'ma', ['hijo que hora es allá', 'acá son las seis y ya apagué la olla', 'desde que te fuiste cocino para uno de más'], [
    ['Te llamo ahora', 10, { cab: 9, fis: -1 }, ['*Hablaron dos horas. Te mostró la planta, el patio y a tu viejo durmiendo.']],
    ['Vengan a visitarme, yo pago', 14, { cab: 8, $: -.6 }, 'tu padre ya bajó la valija. está arriba de la mesa. comemos alrededor'],
    ['Estoy con mil cosas', -7, { cab: -3 }, 'bueno. abrigate']], { si: () => !enAr(), cada: 215, vis: 'debe ser la diferencia horaria' }],

  /* ---------- Tu hermana ---------- */
  ['her_vende', 'her', ['encontré tu camiseta de la novena', 'hay un tipo que me da plata por ella', 'ya se la vendí. te aviso para que no sea robo'], [
    ['Mitad y mitad', 6, { cab: 4, $$: 25 }, 'un 70/30 y no le cuento a mamá lo del jarrón'],
    ['¡Tenía valor sentimental!', -4, { cab: -2 }, 'tenía olor. son cosas distintas'],
    ['Quedate la plata, para los apuntes', 9, { cab: 3 }, ['ay', 'bueno. gracias. no te acostumbres a que sea buena']]], { una: 1 }],
  ['her_tele', 'her', ['necesito que me hagas de entrevistado para la facultad', 'materia: comunicación. tema: “el fracaso”', 'pensé en vos enseguida'], [
    ['Dale, preguntá', 8, { cab: 4 }, 'me saqué un nueve. la profesora dice que tenés mucho material'],
    ['Preguntale al arquero', 1, { ves: 1 }, 'le pregunté. lloró. me saqué un diez']], { una: 1 }],
  ['her_redes', 'her', ['quién te maneja las redes??', 'ayer subiste una foto de un enchufe'], [
    ['Fue sin querer. ¿Las querés manejar vos?', 8, { fam: 3, $$: -20 }, ['obvio', 'regla uno: vos no tocás nada'], { me: 'redes', sig: ['her_redes2', 5, 9] }],
    ['Era arte', 2, { cab: 3 }, 'era un enchufe. tuvo 40 mil me gusta igual'],
    ['No te metas', -6, {}, 'ok señor enchufe']], { una: 1, si: () => S.b.fam > 8 }],
  ['her_redes2', 'her', ['no te enojes', 'subí la foto tuya durmiendo en el micro con la boca abierta', 'va por los dos millones'], [
    ['Sos una genia del mal', 6, { fam: 8, ves: 3, hin: 2 }, 'gracias. mañana sale el video de cuando le tenías miedo a las palomas'],
    ['Bajala ya', -5, { fam: 3, cab: -2 }, 'la bajé. ya es una remera']], { re: 1, una: 1 }],
  ['her_novio', 'her', x => ['te quiero presentar a mi novio', 'es bueno. es ingeniero. hace pan', x.r ? `es hincha de ${x.r}` : 'el fútbol no le gusta'], [
    ['Que venga al asado', 7, { cab: 3 }, 'llevó pan. papá lo mira como a un delantero sin arco. va bien'],
    ['Le hago un examen', 4, { cab: 5 }, 'aprobó el truco y la parrilla. se fue a marzo en offside'],
    ['Ni loco', -9, { cab: -1 }, 'no te pedí permiso, te conté']], { una: 1, x: () => ({ r: GENTE.contra() }) }],
  ['her_recibe', 'her', ['ME RECIBO', 'es en serio. rindo la última y me recibo', 'te guardo un lugar en primera fila. no lo ocupes con el bolso'], [
    ['No me lo pierdo por nada', 6, { cab: 5 }, 'llevá huevos y harina. y ropa que no quieras', { pr: ['casa', 3], me: 'recibe' }],
    ['Voy a hacer lo posible', -5, {}, ['“lo posible”', 'ok']]], { una: 1, si: () => S.w.y > DB.season + 1 && enAr(), vis: 'me recibí. por si te interesa el dato' }],
  ['her_aniv', 'her', ['mamá y papá cumplen treinta años de casados', 'pensé en mandarlos a las Cataratas', 'cuando digo “pensé” quiero decir que lo pagás vos'], [
    ['Hecho, con hotel y todo', 11, { $$: -260, cab: 6 }, ['papá se llevó el termo a la Garganta del Diablo', 'volvió sin el termo'], { f: () => GENTE.suma('ma', 9) }],
    ['Vamos a medias', 5, { $$: -130 }, 'a medias. vos pagás la ida y la vuelta. yo pago las fotos', { f: () => GENTE.suma('ma', 5) }],
    ['Un almuerzo en casa está bien', 0, { cab: 1 }, 'cocinás vos entonces']], { una: 1, si: () => S.plata > 900 && S.w.y > DB.season }],
  ['her_bajon', 'her', ['che', 'mamá no se da cuenta pero yo sí', '¿estás bien? posta te pregunto'], [
    ['La verdad, no mucho', 10, { cab: 13 }, ['voy para allá con facturas', '*Se quedó hasta tarde. No arreglaron nada y se arregló bastante.']],
    ['Sí, todo bien', -2, { cab: 1 }, 'mentís peor que cuando rompiste el televisor. bueno. acá estoy']], { si: () => S.b.cab < 38, cada: 45, w: 6 }],
  ['her_ausente', 'her', ['le avisé al Chino que te lesionaste', 'me dijo que andaba con mucho laburo', 'los dos sabemos que no tiene laburo'], [
    ['Me lo merezco un poco', 4, { cab: -3 }, 'un poco sí. escribile vos'],
    ['Él se lo pierde', -1, { cab: -5 }, 'no te hagas el duro. te conozco desde que usabas babero']], { re: 1, cada: 60 }],
  ['her_pase', 'her', x => [`así que ${x.c}`, 'ya le pedí la camiseta a tu nombre. talle M. la mía eh'], [
    ['Te mando dos', 5, { cab: 2 }, 'una para mí y una para vender. digo, para guardar'],
    ['Tengo miedo de no estar a la altura', 8, { cab: 7 }, 'tenías miedo de la bicicleta sin rueditas y ahora mirate. te caíste, sí. pero después no']], { re: 1, cada: 45 }],

  /* ---------- El Chino ---------- */
  ['am_picado', 'am', x => [GENTE.fallo('am') ? 'hermano. la otra vez jugamos con un cono en tu lugar' : 'hermano falta uno para el jueves', GENTE.fallo('am') ? 'tocó más pelotas que vos. ¿venís o lo llamamos?' : 'cancha de siempre, el que pierde paga la coca'], [
    ['Contá conmigo', 3, {}, 'le aviso al cono que está suspendido', { pr: ['pibes', 2] }],
    ['Si se entera el DT me mata', -2, { dt: 2 }, 'jugás con bigote postizo. ya lo tengo comprado'],
    ['No puedo, pero la coca la pago yo', 3, { $$: -8 }, 'sos un señor. un señor que no viene, pero un señor']], { si: () => enAr() && !S.me.les, cada: 60, vis: 'jugó mi viejo de nueve. metió dos' }],
  ['am_plata', 'am', ['te tengo que pedir algo y me da vergüenza', 'se me fundió el motor', 'necesito 300 lucas. te las devuelvo, posta'], [
    ['Pasame el alias', 9, { $$: -300 }, ['sos mi hermano', 'el alias es CHINO.TIGRE.MOTOR'], { me: 'presto', sig: ['am_devuelve', 7, 14] }],
    ['Te mando la mitad y no me debés nada', 6, { $$: -150 }, 'con eso llego a medio motor. la mitad que anda'],
    ['No presto plata a amigos', -11, { cab: -2 }, ['ok', 'no, está bien', 'ok']]], { una: 1, si: () => S.plata > 1100 }],
  ['am_devuelve', 'am', ['bajá a la puerta', '*Está el Chino con un sobre. Adentro hay 300 lucas, un alfajor y una lista de cuotas que nadie le pidió.'], [
    ['Agarro la plata y le doy un abrazo', 9, { $$: 300, cab: 8 }, 'cuentas claras. el alfajor lo empecé yo, perdón'],
    ['Guardala, es para tus pibes', 14, { cab: 10 }, ['no tengo pibes', 'pero la guardo por las dudas']]], { re: 1, una: 1 }],
  ['am_gol', 'am', ['le dije a todo el laburo que el próximo gol es para mí', 'no me hagas quedar como un gil'], [
    ['El próximo es tuyo', 3, { cab: 2 }, 'hacé una C con la mano. o una de Chino, no sé, algo', { pr: ['gol', 5] }],
    ['Los goles no se prometen', 0, { cab: 1 }, 'dijo el filósofo. dale, dedicame uno']], { cada: 110, si: () => !['ARQ', 'DEF'].includes(S.me.pos) && !S.me.les && convocatoria().e !== 'no' }],
  ['am_entradas', 'am', ['me conseguís entradas para el finde?', 'somos catorce'], [
    ['Te consigo dos', 3, { cab: 1 }, 'hacemos turnos. siete minutos cada uno'],
    ['Van los catorce', 9, { ves: -3, hin: 3, dt: -2 }, 'llevamos bandera. está mal escrita pero es enorme'],
    ['Imposible esta vez', -4, {}, 'miramos por el agujero de la pared como cuando éramos chicos. zafa']], { cada: 129 }],
  ['am_laburo', 'am', ['me echaron hermano', 'cerró la fábrica. diecisiete años tenía la fábrica. yo tres'], [
    ['Vení a laburar conmigo', 14, { cab: 6, $$: -250 }, ['¿de qué?', 'no importa. acepto'], { me: 'asis', sig: ['am_asis', 6, 10] }],
    ['Hablo en el club a ver si hay algo', 9, { cab: 3 }, 'entré de canchero. corto el pasto por donde vos corrés. te lo dejo más bajito', { ch: .65, dm: 3, mal: 'no me tomaron. pero me regalaron una gorra. gracias igual' }],
    ['Fuerza, algo va a salir', -5, { cab: -2 }, 'sí. gracias']], { una: 1, si: () => S.plata > 500 && S.w.y > DB.season, vis: 'dejá, ya conseguí algo' }],
  ['am_asis', 'am', ['jefe. te armé la agenda de la semana', 'está en una servilleta. no la uses de servilleta'], [
    ['Perfecto, te hago caso', 7, { fis: 9, cab: 4 }, 'martes: siesta. miércoles: siesta. jueves: revisar siesta'],
    ['Usemos el celular, Chino', 1, { dt: 2 }, 'le saqué una foto a la servilleta']], { re: 1, una: 1 }],
  ['am_foto', 'am', ['mirá lo que encontré', '*Es una foto del equipo del barrio. Están el Gordo, vos con dos dientes menos, el Chino y un perro de arquero.', 'el perro fue la valla menos vencida del torneo'], [
    ['La pongo en el vestuario', 8, { cab: 8, ves: 2 }, 'ponela alta que el Gordo salió con los ojos cerrados'],
    ['Qué épocas, hermano', 6, { cab: 6 }, 'jugábamos hasta que no se veía la pelota. y después también']], { una: 1 }],
  ['am_malo', 'am', ['te quiero mucho', 'pero el otro día jugaste horrible', 'te lo digo yo porque los demás te lo dicen en la cancha'], [
    ['Tenés razón, estuve mal', 6, { cab: 5, dt: 1 }, 'mirá que tampoco era para que me dieras la razón tan rápido. arriba'],
    ['Hoy no estoy para chistes', -5, { cab: -2 }, 'uh. perdón. mañana te llevo facturas']], { si: () => S.st.t.pj > 3 && formaAct() < 6.100, cada: 60, w: 4 }],
  ['am_les', 'am', ['estoy abajo', 'traje la Play, dos docenas de empanadas y al Gordo', 'abrí que se enfría el Gordo'], [
    ['Suban', 9, { cab: 15, fis: 3 }, '*Se quedaron tres días. Te olvidaste de que te dolía.'],
    ['Quiero estar solo, Chino', -4, { fis: 4, cab: -2 }, ['bueno', 'te dejo las empanadas en la puerta. dos menos, el viaje es largo']]], { re: 1, cada: 90 }],
  ['am_traidor', 'am', x => ['DECIME QUE ES MENTIRA', `${x.c.toUpperCase()}???`, 'a mi viejo le tuve que dar un vaso de agua. y después otra cosa'], [
    ['Es mi trabajo, hermano', -10, { cab: -4 }, ['sí', 'está bien. dame unos días']],
    ['Te lo quería contar yo. Perdoname', 3, { cab: 3 }, 'te banco a vos. a la camiseta esa no la miro']], { re: 1, cada: 100 }],
  ['am_lejos', 'am', ['son las cuatro de la mañana y te estoy viendo por un stream en árabe', 'no sé cómo se dice tu apellido en árabe pero lo gritaron'], [
    ['Andá a dormir, loco', 6, { cab: 6 }, 'mañana duermo. o el lunes'],
    ['Vení a visitarme, te pago el pasaje', 12, { cab: 10, $: -.4 }, ['SAQUÉ EL PASAPORTE', 'salgo con cara de susto. me lo sacó un fotógrafo de casamientos']]], { si: () => !enAr(), cada: 215 }],
  ['am_padrino', 'am', ['no te rías', 'voy a ser papá', 'quiero que seas el padrino. ya lo hablé con todos. votaron. ganaste contra el Gordo'], [
    ['Es el mejor pase de mi carrera', 15, { cab: 18 }, ['estoy llorando en el colectivo', 'el chofer también. le conté'], { f: () => logro('padrino', 'Padrino de la criatura del Chino') }],
    ['¿Seguro que no es mejor el Gordo?', 2, { cab: 4 }, 'el Gordo se durmió cuando le conté. sos vos. no se discute', { f: () => logro('padrino', 'Padrino de la criatura del Chino') }]], { una: 1, si: () => edad() > 21 && GENTE.v('am') > 80, w: 8 }],
  ['am_lejania', 'am', ['hace mucho que no hablamos', 'no te estoy reclamando', 'bueno sí'], [
    ['Tenés razón. Juntémonos', 8, { cab: 3 }, 'llevo yo la pelota. vos llevá la cara de arrepentido', { pr: ['pibes', 3] }],
    ['Estoy en otra, Chino', -14, { cab: -4 }, ['se nota', '*Salió del grupo “Los del paredón”. Lo había creado él.']]], { si: () => GENTE.v('am') < 32 && enAr(), cada: 60, w: 9 }],

  /* ---------- Tío Quique ---------- */
  ['tio_contrato', 'tio', ['Sobri, leí tu contrato. Dos veces.', 'No entendí la cláusula 9 así que llamé al club y les dije que no me gustaba.', 'Me la sacaron.'], [
    ['¡Sos un fenómeno, tío!', 7, { cab: 4, $: .4 }, 'Averigüé después: era la que te obligaba a cortar el pasto.'],
    ['Tío, eso lo tiene que ver un abogado', -4, { dt: 1 }, 'Tengo un amigo escribano. Bueno, vende lapiceras.']], { una: 1 }],
  ['tio_traje', 'tio', ['Sobri, tengo reunión con un dirigente.', 'El traje es el de tu bautismo. El mío, no el tuyo. Bah, el que usé.'], [
    ['Comprate uno bueno, va por mí', 11, { $$: -110, luj: 1 }, 'Me queda pintado. Parezco el malo de una novela. Me subieron el café a una mesa mejor.'],
    ['Con ese vas bien', 1, {}, 'Fui. Se descosió en “buenas tardes”.']], { una: 1, si: () => S.plata > 300 }],
  ['tio_llamo', 'tio', ['Me llamó un club.', 'O una encuesta.', 'Corté por las dudas.'], [
    ['Llamá de nuevo, tío', 3, { cab: 3 }, 'Era un club. Les caí bárbaro. Dicen que en el próximo mercado te llaman a vos.', { ch: .55, f: () => S.gte.m.of = 1, dm: 1, mal: 'Era una encuesta. Prefiero el dulce de batata, les dije.' }],
    ['La próxima atendé, por favor', -4, {}, 'Me puse nervioso. Tenía la boca llena de vigilante.']], { cada: 90 }],
  ['tio_tarjeta', 'tio', ['Hice tarjetas nuevas.', 'Dicen “Quique, representante FIFA”.', 'FIFA es por Fútbol Internacional Familia Asociada. Lo pensé yo.'], [
    ['Guardame una', 6, { cab: 5 }, 'Te mandé doscientas. Eran quinientas la mínima.'],
    ['Nos van a hacer juicio, tío', 0, { cab: 2 }, 'Las corregí con birome. Ahora dice FIFO.']], { una: 1 }],

  /* ---------- Rolo Mancuso ---------- */
  ['rolo_rumor', 'chanta', ['PIBE', 'filtro que te quiere un grande y te sube el precio solo', 'dame el ok y en media hora sos tendencia'], [
    ['Dale, filtralo', 6, { fam: 8, hin: -2 }, 'listo. cinco portales. en uno pusieron la foto de otro pero suma igual', { ch: .6, dm: 3, fm: { fam: 4, dt: -8, hin: -5 }, mal: ['se enteró tu DT', 'negá todo. yo ya lo negué'] }],
    ['Ni se te ocurra', -5, { dt: 2 }, 'sos muy honesto pibe. eso no cotiza']], { cada: 80 }],
  ['rolo_tel', 'chanta', ['pibe agendame, número nuevo', 'el otro lo tiene un señor de Rafaela que ahora también cree que te representa'], [
    ['¿Y si le va mejor que a vos?', 4, { cab: 5 }, 'me dolió. me gustó. nos va a ir bien juntos'],
    ['Rolo, dame un número fijo', 1, {}, 'fijo no tengo pibe. si me quedo quieto me encuentran']], { una: 1 }],
  ['rolo_marca', 'chanta', ['tengo una marca de colchones', 'una foto acostado y cobrás. NI TE LEVANTAS'], [
    ['Va, acostado juego bien', 6, { $: .8, fam: 2, ves: -2 }, 'salió divina. roncaste en la toma doce. la usaron'],
    ['No es para mí', -3, { cab: 1 }, 'le digo al arquero. ese duerme parado']], { cada: 150, si: () => S.b.fam > 10 }],
  ['rolo_viaje', 'chanta', ['estoy en un hotel cinco estrellas negociando por vos', 'la cuenta la puse a tu nombre. es una inversión'], [
    ['Pago, pero traeme algo', 8, { $: -.5 }, 'te traje un club interesado y seis toallas', { f: () => S.gte.m.of = 1 }],
    ['La cuenta la pagás vos', -10, { cab: 3 }, 'me voy por la ventana entonces. planta baja, tranquilo']], { cada: 200, si: () => nivel() <= 3 && S.plata > 800 }],

  /* ---------- La agencia ---------- */
  ['age_plan', 'agencia', ['Estimado, buenos días.', 'Le adjuntamos su Plan de Carrera. Son 94 diapositivas.', 'En la 61 usted es embajador del queso cremoso.'], [
    ['Lo miro esta noche', 6, { cab: 2, fam: 2 }, 'Excelente. Le recomendamos la 77, donde aprende a sonreír con los ojos.'],
    ['¿No hay un resumen?', 2, { cab: 1 }, 'Sí, estimado. Tiene 60.']], { una: 1 }],
  ['age_foto', 'agencia', ['Estimado, tenemos una producción de fotos el martes.', 'El concepto es “el futbolista como edificio”.'], [
    ['Voy, no entiendo, pero voy', 7, { luj: 6, fam: 4, fis: -5 }, 'Quedó sublime. En la número 14 se lo ve claramente como un edificio.'],
    ['El martes entreno', -4, { dt: 3 }, 'Comprendido. Lo reemplazamos por un edificio.']], { cada: 120 }],
  ['age_datos', 'agencia', ['Estimado, según nuestros datos usted sonríe un 12% menos cuando pierde.', 'Los sponsors preguntan si se puede corregir.'], [
    ['Trabajo la sonrisa', 4, { luj: 3, cab: -3 }, 'Perfecto. Le enviamos un espejo.'],
    ['Prefiero ganar', 3, { cab: 4, dt: 1 }, 'Una alternativa válida. Lo cargamos en el sistema.']], { una: 1 }],
  /* Cualquiera sea tu representante, cuando hay ofertas */
  ['re_ofertas', 're', x => [pick(x.r === 'agencia' ? ['Estimado, hay propuestas sobre la mesa. ¿Qué priorizamos?', 'Estimado, abrió el mercado. Su carpeta pesa cuatro kilos. ¿Por dónde empezamos a negociar?', 'Estimado, tres directivos preguntaron por usted antes del desayuno. ¿Qué les pedimos?'] : x.r === 'tio' ? ['Sobri, hay clubes. Clubes de verdad, llamé para confirmar. ¿Qué les digo que querés?', 'Sobri, tengo el teléfono al rojo. Y el almuerzo también. ¿Qué pido?', 'Hay ofertas, sobri. Las anoté en la mano y me lavé. Pero me acuerdo de todo. ¿Qué buscamos?'] : ['PIBE se movió el teléfono. los cuatro teléfonos. qué pido??', 'pibe estoy en un baño con señal y tres dirigentes esperando. rápido: qué queremos', 'PIBE hay mercado. dame una palabra y yo hago una novela'])], [
    ['Pedí plata', 3, {}, x => x.r === 'agencia' ? 'Procedemos. Mejoramos los sueldos ofrecidos.' : 'Pedí. Se rieron, pero subieron los sueldos. Mirá las ofertas de nuevo.', { f: () => S.ofertas.forEach(o => o.wk = Math.round(o.wk * (1.050 + GENTE.v(S.me.repre) / 1000))) }],
    ['Que me aseguren jugar', 3, {}, 'Hablé con ellos: donde te querían para completar el banco, ahora te prometen pelea por el puesto.', { f: () => S.ofertas.forEach(o => o.rol = { Promesa: 'Rotación', Rotación: 'Titular' }[o.rol] || o.rol) }],
    ['Un buen premio por firmar', 3, {}, 'Listo. Pagan más al firmar. Yo ya me compré unos zapatos con mi parte.', { f: () => S.ofertas.forEach(o => o.prima = Math.round(o.prima * 1.350)) }]], { si: () => ventana() && S.w.wk !== 3 && S.w.wk !== 24 && S.ofertas.length > 0, cada: 40, w: 30, urg: 1, vis: '*Se cansaron de esperarte y dejaron las ofertas como estaban.' }],
  ['re_firma', 're', x => [x.r === 'agencia' ? `Estimado, felicitaciones por su incorporación a ${x.c}.` : x.r === 'tio' ? `¡Sobri, lo hicimos! ¡${x.c}! Firmé en el renglón equivocado pero vale igual.` : `PIBE ${x.c.toUpperCase()}. te dije o no te dije. te dije otra cosa, pero te dije`], [
    ['Gracias por pelearla', 9, { cab: 3 }, 'Esto recién empieza. Descansá, que mañana hay fotos.'],
    ['Podríamos haber sacado más', -5, { cab: 1 }, 'Siempre se puede sacar más. Lo aprendí de los dentistas.']], { re: 1, cada: 60 }],
  ['re_frio', 're', ['Hace rato que no me contestás ni un “ok”.', 'Para defenderte necesito saber qué querés.'], [
    ['Perdón. Hablemos más seguido', 14, { cab: 2 }, 'Así da gusto. Vuelvo al teléfono.'],
    ['Vos conseguí ofertas y listo', -8, {}, 'Como quieras. Después no me preguntes por qué piden tan poco por vos.']], { si: () => GENTE.v(S.me.repre) < 28, cada: 60, w: 8 }],

  /* ---------- Tu pareja ---------- */
  ['pa_cita', 'pa', x => [GENTE.fallo('pa') ? 'La última vez cené con la silla. Buena conversadora, pero repite.' : '¿Cuánto hace que no salimos sin que alguien te pida una foto?', '¿Hacemos algo? Sin fútbol. O con poco.'], [
    ['Esta semana salimos, prometido', 3, {}, 'Lo anoté. Con birome.', { pr: ['cita', 2] }],
    ['Estoy fundido, dejémoslo', -5, { fis: 3 }, 'Dale. Descansá.'],
    ['Compro empanadas y miramos una película', 5, { cab: 6, $$: -12 }, '*Se durmieron los dos a los veinte minutos. Fue perfecto.']], { cada: 50, vis: 'Comí sin vos. Estaba rico.' }],
  ['pa_partido', 'pa', ['Fui a verte. Entendí casi todo.', 'Una pregunta: el de amarillo que corre solo, ¿no tiene amigos?'], [
    ['Es el árbitro. Y no, no tiene', 7, { cab: 6 }, 'Pobre. La próxima le grito algo lindo.'],
    ['Después te explico el reglamento', 1, { cab: 2 }, 'Tengo tiempo. Tengo hasta un cuaderno.']], { una: 1, si: () => S.st.t.pj > 2 }],
  ['pa_paparazzi', 'pa', ['Estamos en una revista.', 'Me pusieron “misteriosa compañía”. Salí con la bolsa del súper.', '¿Esto va a ser siempre así?'], [
    ['Pido que no publiquen más fotos tuyas', 9, { fam: -3, cab: 4 }, 'Gracias. De verdad.'],
    ['Es parte de esto, va a pasar', -6, { fam: 2 }, 'Parte de lo tuyo. No de lo mío.'],
    ['Al menos salimos lindos', 3, { cab: 4, fam: 2 }, 'Vos saliste lindo. Yo salí con un zapallo.']], { una: 1, si: () => S.b.fam > 28 }],
  ['juli_repisa', 'juli', ['Te hice una repisa para los trofeos.', 'Le calculé tres lugares. ¿Son pocos?'], [
    ['Son los justos. Es hermosa', 8, { cab: 8 }, 'El primero lo ocupó una planta. Es provisorio.'],
    ['Haceme una de veinte', 6, { cab: 9 }, 'Así me gusta. Ya estoy midiendo la pared.']], { una: 1 }],
  ['juli_silla', 'juli', ['Un señor me encargó seis sillas.', 'Cuando vino a buscarlas preguntó por vos. Ni miró las sillas.'], [
    ['Las sillas son mejores que yo', 9, { cab: 5 }, 'Obvio. Vos cojeás más.'],
    ['¿Le firmaste algo?', -3, { fam: 1 }, 'Le firmé las sillas. Con mi nombre.']], { una: 1, si: () => S.b.fam > 18 }],
  ['lu_ricardo', 'lu', ['Floreció Ricardo.', 'Es la primera vez en seis años. No sabía que podía.'], [
    ['Es por mi última actuación', 6, { cab: 7 }, 'No te vio. Está de espaldas a la tele. Pero que siga creyendo.'],
    ['¿Lo celebramos?', 8, { cab: 5, $$: -20 }, '*Brindaron con el cactus. Le tocó agua, como corresponde.']], { una: 1 }],
  ['lu_cancha', 'lu', ['Le conté al canchero lo del hongo del césped.', 'Ahora me escribe todos los días. Creo que soy del cuerpo técnico.'], [
    ['Pedí contrato', 7, { cab: 5, dt: 2 }, 'Pedí dos bolsas de tierra y una platea. Me dieron la tierra.'],
    ['¿Le hablaste de mí?', 1, { cab: 2 }, 'No surgió. Estábamos con el hongo.']], { una: 1, si: () => nivel() <= 4 }],
  ['pa_suegros', 'pa', ['El sábado viene mi familia a comer.', 'Mi papá te quiere preguntar algo de fútbol. No le hables de fútbol.'], [
    ['Voy y me porto bien', 4, {}, 'Trajeron postre. Traé paciencia.', { pr: ['cita', 2] }],
    ['Justo tengo recuperación', -7, { fis: 4 }, 'Justo. Siempre justo.']], { una: 1, si: () => GENTE.v(GENTE.par()) > 50 }],
  ['pa_bajon', 'pa', ['Anoche te moviste toda la noche.', '¿Es el partido o es otra cosa?'], [
    ['Tengo miedo de no volver a jugar bien', 10, { cab: 14 }, ['Vení.', '*No te dio ningún consejo. Hizo té. Funcionó.']],
    ['Nada, el colchón', -3, { cab: -1 }, 'El colchón. Bueno. Cuando el colchón quiera hablar, estoy.']], { si: () => S.b.cab < 36, cada: 50, w: 6 }],
  ['pa_oferta', 'pa', x => [`Leí que te quieren de ${x.p}.`, '¿Nos iríamos? Pregunto por el “nos”.'], [
    ['Si vamos, vamos juntos', 9, { cab: 4 }, 'Bueno. Entonces me fijo cómo se dice “hola”.', { me: 'juntos' }],
    ['Todavía no sé nada', -1, {}, 'Cuando sepas, que me entere por vos.'],
    ['Yo voy igual, vos fijate', -16, { cab: -4 }, ['Ah.', 'Ok. Me fijo.'], { me: 'solo' }]], { una: 0, cada: 80, w: 25, si: () => !!GENTE.afuera(), x: () => ({ p: GENTE.afuera() }) }],
  ['pa_viaje', 'pa', x => [x.p === 'Argentina' ? 'Así que volvemos al país.' : `Así que ${x.p}.`, S.gte.m.juntos ? 'Ya saqué las valijas. Una es solo de abrigos. La otra, por si hay fiesta.' : S.gte.m.solo ? 'La otra vez me dijiste que me fijara. Me estuve fijando.' : 'Estuve mirando pasajes. ¿Saco uno o ninguno?'], [
    ['Vení conmigo', 14, { cab: 10, $: -.5 }, 'Voy. Pero elijo yo la casa.', { ch: () => S.gte.m.juntos ? 1 : S.gte.m.solo ? .3 : .75, dm: -4, fm: { cab: -6 }, mal: ['Todavía no puedo dejar todo.', 'Probemos a distancia. A ver qué pasa.'], f: () => { S.gte.m.dist = 0; }, fn: () => { S.gte.m.dist = 1; } }],
    ['Probemos a distancia', -5, { cab: -3 }, 'Probemos. Vos atendé el teléfono.', { f: () => { S.gte.m.dist = 1; } }],
    ['Mejor cada uno por su lado', -40, { cab: -9 }, ['Gracias por decirlo de frente.', '*Se despidieron en la puerta. Tardaron dos horas en despedirse.'], { f: () => GENTE.corta() }]], { re: 1, cada: 1, vis: 'Entiendo el silencio como un “no”.' }],
  ['pa_dist', 'pa', ['Hoy te extrañé en el supermercado.', 'No sé por qué. Nunca vamos juntos al supermercado.'], [
    ['Te mando el pasaje. Vení', 13, { cab: 12, $: -.5 }, 'Llego el jueves. Me quedo hasta que me eches.', { f: () => { S.gte.m.dist = 0; } }],
    ['Te llamo esta noche', 6, { cab: 5, fis: -2 }, '*Cenaron por videollamada. A los dos se les quemó algo.'],
    ['Falta poco para las vacaciones', -5, {}, 'Faltan cinco meses.']], { si: () => S.gte.m.dist, cada: 14, w: 14, vis: 'Seguro estás entrenando.' }],
  ['pa_noche', 'pa', ['Te vi en una historia ajena a las 4:12.', 'Buen trencito. Ibas de locomotora.'], [
    ['Tendría que haberte avisado. Perdón', 4, { cab: 1 }, 'Sí. Bueno. ¿Había cotillón al menos?'],
    ['Fue una salida nomás', -8, { cab: -2 }, 'No es la salida. Es enterarme por un desconocido con vincha luminosa.']], { re: 1, cada: 60 }],
  ['pa_les', 'pa', ['Ya hablé con el médico, con el kinesiólogo y con tu vieja.', 'Tu vieja sabía más.'], [
    ['Quedate conmigo estos días', 9, { cab: 10, fis: 3 }, 'Ya estaba yendo. Llevo libros y una pelota chiquita para que no llores.'],
    ['Prefiero que no me veas así', -5, { cab: -3 }, 'Te vi durmiendo con medias y ojotas. Peor que eso no hay.']], { re: 1, cada: 40 }],
  ['pa_crisis', 'pa', ['Tenemos que hablar.', 'En persona. No por acá.'], [
    ['Tenés razón. Hagamos tiempo esta semana', 4, { cab: -2 }, 'Esta semana. No la otra.', { pr: ['cita', 2], me: 'ultima' }],
    ['Creo que ya no da', -20, { cab: -8, fis: 2 }, ['Yo también lo creo.', '*Se abrazaron un rato largo. Después devolviste las llaves.'], { f: () => GENTE.corta() }]], { si: () => GENTE.v(GENTE.par()) < 24, cada: 30, w: 60, urg: 1, vis: '*No contestaste. Fue la respuesta.', fv: () => GENTE.corta() }],

  /* ---------- Variantes, para que en una carrera larga no se repitan ---------- */
  ['ma_les2', 'ma', ['le prendí una vela a tu rodilla', 'bueno a lo que sea que te duela. la vela es general'], [
    ['Gracias, vieja. Ya se siente', 7, { cab: 6 }, 'se me quemó el mantel. pero si sirvió, sirvió'],
    ['Vieja, me ve un médico', -1, { fis: 2 }, 'que te vea. la vela no se superpone con nada']], { re: 1, cada: 90 }],
  ['ma_les3', 'ma', ['voy a cuidarte', 'no me digas que no. ya estoy en el colectivo', 'llevo la olla'], [
    ['Te espero abajo', 10, { cab: 9, fis: 3 }, '*Reorganizó tu cocina. Nunca más vas a encontrar el colador.'],
    ['Quedate tranquila, estoy bien', -3, { cab: 1 }, 'me bajo en la próxima. igual te dejo la olla con el chofer']], { re: 1, cada: 90, si: () => enAr() }],
  ['am_les2', 'am', ['averigüé lo tuyo en internet', 'según un foro te quedan dos semanas o sos una planta'], [
    ['Soy una planta, vení a regarme', 8, { cab: 10 }, 'voy con el agua. y con cerveza, que es agua con cosas'],
    ['Dejá de leer foros', 2, { cab: 4 }, 'ya abrí un hilo con tu caso. te mandan fuerza desde Paraná']], { re: 1, cada: 90 }],
  ['am_les3', 'am', ['te hicimos un partido homenaje en el paredón', 'ya sé que no te moriste', 'pero estaba la gente y las pelotas'], [
    ['¿Quién ganó?', 7, { cab: 9 }, 'vos. contamos tus goles de la primaria'],
    ['Avisen antes, che', 1, { cab: 3 }, 'el homenajeado nunca sabe. es así']], { re: 1, cada: 90 }],
  ['pa_les2', 'pa', ['Te dejé la pastilla, el hielo y el control remoto a la misma distancia.', 'Lo medí.'], [
    ['Sos lo mejor que me pasó', 9, { cab: 8 }, 'Ya sé. Tomá la pastilla.'],
    ['Falta el agua', 2, { cab: 4 }, 'El agua está más lejos. Es rehabilitación.']], { re: 1, cada: 60 }],
  ['ma_gol2', 'ma', ['te vi meter el gol', 'el locutor te dijo por el nombre completo', 'como yo cuando te portabas mal'], [
    ['Esta vez me porté bien', 7, { cab: 5 }, 'tu padre lo grabó. grabó el gol y nueve minutos de su propio pie'],
    ['Lo iba a festejar señalándote', 6, { cab: 4 }, 'señalaste a un señor con gorro. pero lo agarré como mío']], { re: 1, cada: 90 }],
  ['ma_roja2', 'ma', ['a los nueve minutos ya te estaba diciendo “tranquilo” a la tele', 'no me escuchás ni por la tele'], [
    ['La próxima te escucho', 5, { cab: 4 }, 'poneme en altavoz en el vestuario'],
    ['El árbitro estaba ciego', 1, { cab: 2 }, 'puede ser. pero vos ves bien']], { re: 1, cada: 120 }],
  ['ma_lejos2', 'ma', ['fui al súper y compré lo que te gusta a vos', 'después me acordé', 'ahora hay flan para seis'], [
    ['Mandame la receta', 9, { cab: 7 }, 'huevos los que tengas, leche la que pida, horno hasta que esté. mas claro imposible'],
    ['En las vacaciones te lo vacío', 6, { cab: 5 }, 'lo congelo. no se si se puede pero lo congelo']], { si: () => !enAr(), cada: 215 }],
  ['ma_lejos3', 'ma', ['aprendí a decir “mi hijo juega acá” en el idioma de allá', 'por si voy', 'se lo dije a la de la verdulería para practicar. se asustó'], [
    ['Decímelo a mí', 8, { cab: 7 }, '*Te mandó un audio. No es ese idioma. No es ningún idioma. Lo guardaste.'],
    ['Acá todos hablan inglés, vieja', 0, { cab: 1 }, 'peor. ese me sale menos']], { si: () => !enAr(), cada: 215 }],
  ['am_lejos2', 'am', ['fui a la cancha del barrio y había un pibe con tu camiseta de allá', 'le pregunté de dónde la sacó', 'me dijo “es mi primo”. sos primo de medio barrio'], [
    ['Mandale una original de mi parte', 9, { cab: 6, hin: 1, $$: -25 }, 'se la di. duerme con la camiseta. la madre te manda saludos y pregunta con qué se lava'],
    ['Que haga la cola con los otros primos', 3, { cab: 4 }, 'vamos por el número 34']], { si: () => !enAr(), cada: 215 }],
  ['am_lejos3', 'am', ['cuánto sale un café allá', 'es para una discusión con el Gordo'], [
    ['Carísimo', 5, { cab: 3 }, 'GANÉ. el Gordo me debe un café. de acá'],
    ['Acá me lo regalan, soy famoso', 4, { cab: 4, luj: 1 }, 'andá a lavar los platos. te quiero']], { si: () => !enAr(), cada: 215 }],
  ['her_lejos', 'her', ['me salió una beca por allá cerca', 'son tres meses. busco sillón'], [
    ['El sillón es tuyo', 11, { cab: 10 }, '*Vino por tres meses. Trajo ropa para tres años.'],
    ['Te pago un hotel', 1, { $: -.3, cab: 1 }, 'un hotel. a tu hermana. ok príncipe']], { una: 1, si: () => !enAr() }],
  ['her_nota', 'her', ['me hicieron una nota por ser “la hermana de”', 'les dije que vos sos “el hermano de”'], [
    ['Es la verdad', 8, { cab: 5 }, 'salió de título. enmarcalo'],
    ['¿Contaste lo del jarrón?', 4, { cab: 4, fam: 1 }, 'lo conté. mamá se enteró por el diario. suerte con eso']], { una: 1, si: () => S.b.fam > 40 }],
  ['her_dilema', 'her', ['me ofrecieron laburo en dos lados', 'uno paga bien y es un plomo. el otro no paga y me encanta', 'vos qué harías'], [
    ['El que te encanta. Yo te banco', 11, { $$: -150, cab: 6 }, ['no quería que me banques', 'bueno. unos meses. gracias']],
    ['El que paga, y el otro los sábados', 6, { cab: 3 }, 'odio cuando sos razonable'],
    ['Tirá una moneda', 1, { cab: 2 }, 'salió canto. es literal, se paró contra el zócalo']], { una: 1, si: () => S.w.y > DB.season + 3 }],
  ['her_arbitro', 'her', ['me anoté en el curso de árbitra', 'no es por vos', 'un poco es por vos'], [
    ['Te voy a protestar todo', 9, { cab: 6 }, 'te saqué la primera amarilla. está pegada en la heladera'],
    ['¿Por qué harías eso?', -2, {}, 'para tener razón con carnet']], { una: 1, si: () => S.w.y > DB.season + 5 }],
  ['her_regalo', 'her', ['qué le regalamos a papá', 'el año pasado fue un pulóver. el anterior, el mismo pulóver'], [
    ['Una platea para verme', 9, { cab: 5, $$: -70 }, 'dijo “está bien”. en su idioma es un grito', { f: () => GENTE.suma('ma', 4) }],
    ['Otro pulóver', 2, { cab: 3 }, 'lo usó de cortina. fue el mejor año']], { cada: 260 }],
  ['ma_dieta', 'ma', ['vi que la nutricionista te sacó el pan', 'decime cómo se llama', 'solo quiero hablar'], [
    ['Vieja, no la llames', 2, { fis: 3, dt: 1 }, 'ya la llamé. come mis ravioles desde el martes'],
    ['Se llama como vos quieras, salvame', 7, { cab: 6, fis: -4 }, 'va un paquete a tu nombre. dice “medias”. no son medias']], { una: 1 }],
  ['ma_cancha', 'ma', ['el domingo te fui a ver', 'un señor te insultó y le pegué con la cartera', 'despacio. tenía el termo adentro'], [
    ['Vieja, no podés hacer eso', -1, { cab: 3 }, 'ya sé. ahora somos amigos. me convidó un choripán'],
    ['¿Cómo quedó el termo?', 8, { cab: 7, hin: 2 }, 'perfecto. es de los buenos']], { una: 1, si: () => enAr() && S.st.tot.pj > 20 }],
  ['ma_consejo', 'ma', ['tu padre soñó que jugabas de lateral', 'se levantó de mal humor', 'llamá al club y fijate'], [
    ['Decile que sigo en mi puesto', 5, { cab: 4 }, 'volvió a dormir. ahora sueña que sos árbitro. esto no termina más'],
    ['Lateral no estaría mal', 1, { dt: 2 }, 'NO LE DIGAS ESO']], { una: 1, si: () => S.me.pos !== 'DEF' && S.me.pos !== 'ARQ' }],
  ['am_banda', 'am', ['armé una banda de cumbia', 'necesitamos nombre y un baterista que tenga batería'], [
    ['“Los Offside”', 7, { cab: 6 }, 'YA ESTÁ PINTADO EN LA COMBI. con hache no sé por qué'],
    ['Pago la batería y no toco', 8, { $$: -120, cab: 3 }, 'sos el mejor baterista que tuvimos']], { una: 1 }],
  ['am_dieta', 'am', ['empecé el gimnasio', 'día uno: me anoté. día dos: descanso'], [
    ['Te paso mi rutina', 5, { fis: 2 }, 'la leí. con leerla ya transpiré'],
    ['Orgulloso de vos', 6, { cab: 4 }, 'gracias. hoy subí la escalera sin hablar']], { una: 1 }],
  ['am_video', 'am', ['hice un video con tus mejores jugadas', 'dura cuarenta segundos', 'treinta son la vez que te caíste en la pileta'], [
    ['Subilo', 7, { fam: 5, cab: 3 }, 'la pileta ya tiene más vistas que tu debut'],
    ['Borrá lo de la pileta', -2, { cab: 1 }, 'entonces quedan diez segundos y el Gordo saludando']], { una: 1, si: () => S.st.tot.pj > 10 }],
  ['am_quince', 'am', ['mi sobrina cumple quince', 'le dije que ibas. es lo único que pidió. eso y un unicornio'], [
    ['Voy y bailo el vals', 11, { cab: 9, fam: 3, fis: -6 }, 'lloró la nena, la madre, la abuela y el DJ. faltó el unicornio, pero nadie preguntó'],
    ['Le mando un video y un regalo', 5, { $$: -40, cab: 2 }, 'lo pusieron en pantalla gigante. tenías perejil en el diente']], { una: 1, si: () => S.b.fam > 15 && enAr() }],
  ['am_perro', 'am', ['adopté un perro', 'le puse tu apellido', 'ahora grito tu nombre en la plaza y me aplauden'], [
    ['¿Corre bien?', 7, { cab: 6 }, 'corre. vuelve cuando quiere. igualito'],
    ['Cambiale el nombre', -3, {}, 'probé. no atiende por otro']], { una: 1, si: () => S.b.hin > 45 }],
  ['tio_libro', 'tio', ['Sobri, estoy escribiendo tu biografía.', 'Voy por el capítulo “El tío”. Lleva 140 páginas.'], [
    ['¿Y yo cuándo aparezco?', 7, { cab: 6 }, 'En la contratapa. Con foto y todo.'],
    ['Mandala a una editorial', 5, { cab: 2, fam: 1 }, 'Contestaron. Quieren saber más del tío.']], { una: 1, si: () => S.st.tot.pj > 40 }],
  ['tio_reunion', 'tio', ['Tuve reunión por videollamada con un club de afuera.', 'Me dejé el filtro de gatito toda la hora.'], [
    ['¿Y qué dijeron?', 6, { cab: 5 }, 'Que les transmití confianza.'],
    ['Tío, por favor', -2, { cab: 2 }, 'Prometieron llamar. Me dijeron “miau” al cortar.']], { una: 1, si: () => nivel() <= 3 }],
  ['rolo_cena', 'chanta', ['cenamos con un intermediario, un intermediario del intermediario y un tipo que nadie conoce', 'el que nadie conoce era el importante'], [
    ['¿Qué quería?', 5, { cab: 2, fam: 2 }, 'la sal. pero la pidió con una autoridad…'],
    ['¿Quién pagó?', 3, { $: -.3 }, 'mirá tu resumen a fin de mes. con cariño']], { una: 1 }],
  ['rolo_auto', 'chanta', ['te conseguí un auto en canje', 'es de un color que no tiene nombre'], [
    ['Lo quiero', 6, { luj: 6, ves: -3 }, 'llega el viernes. si te para la policía decí que es bordó'],
    ['Que lo done al club', 4, { hin: 5, dt: 2 }, 'mirá qué lindo gesto. ya avisé a la prensa. hace diez minutos']], { una: 1, si: () => S.b.fam > 22 }],
  ['age_idioma', 'agencia', ['Estimado, le contratamos un profesor de “lenguaje corporal frente a cámara”.', 'Primera observación: usted saluda como quien para un colectivo.'], [
    ['Tomo las clases', 5, { fam: 5, luj: 2, fis: -2 }, 'Notable avance. Ayer saludó como quien para un taxi.'],
    ['Es mi estilo', 3, { cab: 4, hin: 2 }, 'Lo registramos como marca. Se llama “El Saludo”.']], { una: 1 }],
  ['age_balance', 'agencia', ['Estimado, cierre de trimestre.', 'Su indicador “cercanía con la gente” subió 4 puntos por la foto en ojotas.'], [
    ['Tengo más fotos en ojotas', 5, { hin: 4, fam: 3, luj: -2 }, 'Por favor, envíe todas.'],
    ['Fue sin querer', 2, { cab: 2 }, 'Eso es lo que más valora el público, estimado.']], { cada: 260 }],
  ['pa_domingo', 'pa', ['Tenés libre el lunes.', 'No te estoy preguntando. Lo miré en el calendario del club.'], [
    ['Soy todo tuyo', 5, {}, 'Llevá campera. No te digo adónde.', { pr: ['cita', 2] }],
    ['¿Dormimos hasta las doce?', 7, { fis: 7, cab: 5 }, '*Durmieron hasta la una. Desayunaron milanesas.']], { cada: 260 }],
  ['pa_receta', 'pa', ['Intenté hacer la receta de tu vieja.', 'Llamé a los bomberos, pero solo para consultarles.'], [
    ['Llego y cocinamos juntos', 8, { cab: 7 }, '*Quedó incomible. Pidieron pizza y guardaron el secreto.'],
    ['No le cuentes a mi vieja', 5, { cab: 4 }, 'Ya sabe. Me llamó ella. No sé cómo hace.']], { una: 1 }],
  ['pa_idolo', 'pa', ['Hoy me pararon en la calle para pedirme un autógrafo.', 'A mí. Firmé con tu nombre. Me salió mejor que a vos.'], [
    ['Contratación inmediata', 7, { cab: 5, fam: 1 }, 'Cobro en desayunos.'],
    ['¿Te molesta todo esto?', 9, { cab: 4 }, 'A veces. Hoy no. Gracias por preguntar.']], { una: 1, si: () => S.b.fam > 35 }],
  ['juli_banco', 'juli', ['Me pidieron hacer los bancos de suplentes del club.', 'Los voy a hacer incómodos. Para que no te acostumbres.'], [
    ['Es lo más lindo que me dijeron', 9, { cab: 8 }, 'Les dejo una astilla del lado del que no corre.'],
    ['Hacé uno cómodo, por las dudas', 4, { cab: 2, fis: 2 }, 'Uno. Al fondo. Con almohadón.']], { una: 1, si: () => enAr() }],
  ['juli_aserrin', 'juli', ['Encontré aserrín en tu botín.', 'Y pasto en mi taller. Creo que somos un ecosistema.'], [
    ['El mejor de todos', 8, { cab: 7 }, 'Bueno. Barré vos que estás más cerca.'],
    ['Con razón pateé torcido', 5, { cab: 5 }, 'Patear torcido es un sello de la casa.']], { una: 1 }],
  ['lu_balcon', 'lu', ['Metí catorce plantas en el balcón.', 'El balcón es para dos plantas o una persona. Elegí.'], [
    ['Las plantas. Miramos desde adentro', 8, { cab: 7 }, 'Respuesta correcta. La de la esquina se llama como tu DT.'],
    ['Nos mudamos a un lugar con jardín', 9, { cab: 5, $: -.4 }, 'Ricardo ya preguntó cuál es su cuarto.']], { una: 1 }],
  ['lu_cesped', 'lu', ['Vi el partido. El césped, un desastre.', '¿El resultado? No sé, estaba mirando el césped.'], [
    ['Ganamos, creo', 6, { cab: 6 }, 'Qué bueno. Igual hay que resembrar.'],
    ['Venite a ver el próximo', 7, { cab: 4 }, 'Voy con semillas en el bolsillo.']], { una: 1 }]
].forEach(([id, p, m, op, o = {}]) => CHARLA[id] = { id, p, m, op, ...o });

/* Lo que te dicen cuando cumplís o cuando no */
const PROM_SI = {
  ma: ['*Comiste dos platos y te llevaste cuatro táper.', 'hoy la mesa estuvo completa. dormí la siesta contenta'], her: ['viniste', 'te vi llorar cuando dijeron mi nombre. tengo video'], am: ['hacía meses que no me reía así', 'el Gordo pidió tu camiseta. es de él la camiseta, pero la pidió'],
  pa: ['Gracias por hoy.', 'No miraste el teléfono ni una vez. Las conté.'], gol: ['LO GRITÉ EN EL MEDIO DEL LABURO', 'me sancionaron. valió la pena']
};
const PROM_NO = {
  ma: ['guardé tu plato en el freezer', 'al lado del de la otra vez'], her: ['la silla quedó vacía. puse el bolso', 'no pasa nada. pasa, pero no importa'], am: ['nos quedamos esperándote', 'jugó el cono. no te enojes con el cono'],
  pa: ['Al final no salimos.', 'No te digo nada. Eso es lo peor, ¿no?'], gol: ['bueno, el gol no vino', 'dije en el laburo que era una metáfora']
};

const GENTE = {
  ab: () => S.w.y * SEMG + S.w.wk,
  e() {
    if (S.gte) return S.gte; const y = S.w.y, w = S.w.wk;
    S.gte = { v: {}, c: {}, pe: {}, pr: [], u: {}, m: {}, q: [], no: {}, nx: S.w.y * SEMG + w + ri(1, 2) };
    for (const [k, t] of [['ma', 'hijo este es mi numero nuevo. soy mamá'], ['her', 'soy Caro. agendame bien, no “hermana molesta”'], ['am', 'hermano cuando seas famoso acordate quién te prestó los botines'], ['tio', 'Sobri, ya imprimí las tarjetas: “Quique, representante”. Salieron con olor a tinta, se va solo.']]) S.gte.c[k] = [[0, t, y, w]];
    return S.gte;
  },
  /* Con quién estás en pareja: sale de las historias, así vale también para carreras empezadas antes */
  par() { const h = S.his, k = h?.now?.find(x => x.id === 'amor'); if (k && !['ini', 'segunda', 'fin'].includes(k.p)) return 'juli'; if (/^Se casaron/.test(h?.fin?.amor || '')) return 'juli'; return S.fl.pareja ? 'lu' : null; },
  k(p) { return p === 're' ? S.me.repre : p === 'pa' ? this.par() : PERS[p]?.pa ? (this.par() === p ? p : null) : PERS[p]?.re ? (S.me.repre === p ? p : null) : p; },
  hoy() { return ['ma', 'her', 'am', this.par(), S.me.repre].filter(Boolean); },
  v(k) { return k ? this.e().v[k] ?? PERS[k].v : 50; },
  suma(k, d) { if (!k || !d) return 0; const a = this.v(k); if (d > 0) d *= clamp(1.350 - a / 95, .22, 1); this.e().v[k] = clamp(a + d); return this.e().v[k] - a; },
  fallo(p) { return (this.e().m['x' + (this.k(p) || p)] || 0) > 0; },
  est(k) { const v = this.v(k); return v >= 82 ? 'Incondicional' : v >= 64 ? 'Muy buena' : v >= 45 ? 'Bien' : v >= 26 ? 'Distante' : 'Fría'; },
  sin() { const e = this.e(); return this.hoy().filter(k => e.no[k]); },
  afuera() { const y = paisDe(S.me.club), o = ventana() && S.ofertas.find(o => paisDe(o.i) !== y); return o ? paisDe(o.i) : ''; },
  contra() { const M = S.me.club, i = DB.clubs.findIndex((_, i) => i !== M && esClasico(i, M)); return i >= 0 ? cn(i) : ''; },
  dice(k, L, w = 0) { const c = this.e().c[k] ||= [], y = S.w.y, wk = S.w.wk; for (const t of [].concat(L)) if (t) c.push(t[0] === '*' ? [2, t.slice(1), y, wk] : [w, t, y, wk]); if (c.length > 40) c.splice(0, c.length - 40); },
  ctx(C, x = {}) { return { ...(C.x ? C.x() : {}), ...x, r: x.r ?? (C.p === 're' ? S.me.repre : C.x ? C.x().r : undefined) }; },

  /* ---------- mandar y contestar ---------- */
  manda(id, x) {
    const e = this.e(), C = CHARLA[id], k = this.k(C.p); if (!k || e.pe[k]) return false; const q = this.ctx(C, x), t = f => typeof f === 'function' ? f(q) : f;
    this.dice(k, [].concat(t(C.m)).map(t)); e.pe[k] = { id, x: q, n: this.ab() }; e.no[k] = 1; e.u[id] = this.ab(); e.m.ul = this.ab(); return true;
  },
  op(k) { const p = this.e().pe[k]; return p && CHARLA[p.id] ? CHARLA[p.id].op.map(o => o[0]) : []; },
  contesta(k, i) {
    const e = this.e(), p = e.pe[k], C = CHARLA[p.id], [t, dv, fx, r, o = {}] = C.op[i], ch = typeof o.ch === 'function' ? o.ch() : o.ch, ok = ch === undefined || chance(ch), f = ok ? fx : o.fm || {}, out = {}, res = ok ? r : o.mal;
    delete e.pe[k]; this.dice(k, t, 1); for (const q in f) if (q === '$' || q === '$$') { const a = q === '$' ? f.$ * Math.max(60, sueldo()) : f.$$, b = S.plata; S.plata = Math.max(0, S.plata + a); out.$ = S.plata - b; } else { const b = S.b[q]; suma(q, f[q]); out[q] = S.b[q] - b; }
    const d = this.suma(k, ok ? dv : o.dm ?? dv); (ok ? o.f : o.fn)?.(); if (ok && o.me) e.m[o.me] = 1; if (ok && o.sig) e.q.push({ id: o.sig[0], d: this.ab() + ri(o.sig[1], o.sig[2]), h: 1e9 }); if (ok && o.pr) this.promete(k, ...o.pr);
    const L = [].concat(typeof res === 'function' ? res(p.x) : res); this.dice(k, L); return { L, fx: out, dv: d, ok };
  },
  /* ---------- promesas ---------- */
  promete(k, que, sem) { const e = this.e(); e.pr = e.pr.filter(p => p.k !== k); e.pr.push({ k, que, h: this.ab() + sem - 1 }); },
  prom(que) { return this.e().pr.filter(p => p.que === que && this.hoy().includes(p.k)); },
  cumple(p) { const e = this.e(); e.pr = e.pr.filter(x => x !== p); const g = p.que === 'gol'; this.dice(p.k, PROM_SI[g ? 'gol' : PERS[p.k].pa ? 'pa' : p.k]); e.no[p.k] = 1; this.suma(p.k, g ? 14 : 13); suma('cab', g ? 5 : 4); e.m['x' + p.k] = 0; if (PERS[p.k].pa) e.m.ultima = 0; },
  rompe(p) { const e = this.e(); e.pr = e.pr.filter(x => x !== p); const g = p.que === 'gol'; this.dice(p.k, PROM_NO[g ? 'gol' : PERS[p.k].pa ? 'pa' : p.k]); e.no[p.k] = 1; this.suma(p.k, g ? -2 : -13); if (g) return; suma('cab', -3); e.m['x' + p.k] = (e.m['x' + p.k] || 0) + 1; if (PERS[p.k].pa && e.m.ultima) { e.m.ultima = 0; this.dice(p.k, ['Te pedí esta semana.', '*Pasó a buscar sus cosas mientras entrenabas.']); suma('cab', -8); this.corta(); } },

  /* ---------- ganchos con el resto de la carrera ---------- */
  /* Cada actividad de la semana que los toca de cerca */
  agenda(id) {
    const pa = this.par(); if (id === 'casa') { this.suma('ma', 4); this.suma('her', 3); } if (id === 'pibes') this.suma('am', 6); if (id === 'cita') this.suma(pa, 8); if (id === 'boliche') { this.suma('am', 2); if (pa) { this.suma(pa, -2); if (chance(.35)) this.cola('pa_noche'); } }
    for (const p of this.prom(id)) this.cumple(p);
  },
  /* x: datos para el mensaje. Se manda en el próximo cierre de semana y vence si pasa mucho */
  cola(id, x) { const e = this.e(); if (Array.isArray(id)) { const L = id.filter(i => this.puede(i, 1)); if (!L.length) return; id = L.reduce((a, b) => (e.u[b] || 0) < (e.u[a] || 0) ? b : a); } if (!e.q.some(q => q.id === id)) e.q.push({ id, x, d: this.ab(), h: this.ab() + 4 }); },
  partido(P) {
    if (!P.jugo) return; if (P.gm) for (const p of this.prom('gol')) this.cumple(p); if (P.gm && (P.gm > 1 || S.st.tot.g === P.gm)) this.cola(['ma_gol', 'ma_gol2'], { n: P.gm }); if (P.ro) this.cola(['ma_roja', 'ma_roja2']);
    if (S.me.les >= 2) { const pa = this.par(), am = ['am_les', 'am_les2', 'am_les3'], fam = pa && chance(.6) ? ['pa_les', 'pa_les2'] : ['ma_les', 'ma_les2', 'ma_les3']; this.v('am') < 45 ? this.cola('her_ausente') : chance(.6) ? this.cola(am) : this.cola(fam); if (S.me.les > 3) this.cola(fam); } if (P.m.sel && !P.m.sub && S.sel.pj === 1) this.cola('ma_sel');
  },
  pase(ant, of) {
    const e = this.e(), c = cn(of.i), pa = this.par(), otro = paisDe(ant) !== paisDe(of.i); if (paisDe(of.i) !== 'Argentina') e.pr = e.pr.filter(p => !['casa', 'pibes'].includes(p.que));
    if (esClasico(ant, of.i)) this.cola('am_traidor', { c }); if (otro && pa) { e.q = e.q.filter(q => q.id !== 'pa_viaje'); this.cola('pa_viaje', { p: paisDe(of.i) }); } this.cola('re_firma', { c }); if (!otro && chance(.6)) this.cola('her_pase', { c });
  },
  /* Fin de la pareja: también cierra la historia que estuviera en curso */
  corta() {
    const pa = this.par(), e = this.e(), h = S.his; if (!pa) return; if (pa === 'juli') { const ca = /^Se casaron/.test(h.fin.amor || ''); h.now = h.now.filter(x => x.id !== 'amor'); h.fin.amor = ca ? 'Con Juli se separaron bien. Comparten domingos y una repisa.' : 'Con Juli no pudo ser. Te quedó una repisa.'; } else S.fl.pareja = 0;
    delete e.pe[pa]; e.pr = e.pr.filter(p => p.k !== pa); e.q = e.q.filter(q => CHARLA[q.id].p !== 'pa'); for (const m of ['juntos', 'solo', 'dist', 'ultima', 'x' + pa]) e.m[m] = 0; e.v[pa] = 40;
  },
  /* Lo que elegís en las historias de la semana también lo sienten */
  REL: { nocturna: ['am', 5, -3], casorio: ['am', 12, 6, -10], amigos: ['am', 9, 2], cl_apuesta: ['am', 4, -1], mama: ['ma', 5, 1], viejo: ['ma', 5, -4], ex_navidad: ['ma', 12, 5], hermana: ['her', 10, 5], tioinv: ['tio', 8, 3], represent: ['tio', -20, 10], agencia: ['tio', -20, 10], novia: ['lu', 5, 0], aniv: ['lu', 7, 4], mudanza: ['lu', 9, -13], 'h_amor.familia': ['juli', 5, 8], 'h_amor.crisis': ['juli', 13, 1, -13], 'h_amor.ultimatum': ['juli', 13, 0], 'h_amor.pedido': ['juli', 14, 16], 'h_amor.boda': ['juli', 12, 14], 'h_amor.hijo': ['juli', 12, 9] },
  tras(ev, i, ok) { const r = this.REL[ev.cp ? ev.id + '.' + ev.cp : ev.id]; if (r) this.suma(r[0], (r[i + 1] || 0) * (ok ? 1 : .4)); },

  /* ---------- el paso de cada semana ---------- */
  semana() {
    const e = this.e(), a = this.ab(), pa = this.par();
    for (const k of Object.keys(e.pe)) { const p = e.pe[k], C = CHARLA[p.id]; if (!C || !this.hoy().includes(k)) { delete e.pe[k]; continue; } if (a - p.n >= (C.urg ? 2 : 4)) { delete e.pe[k]; this.dice(k, ['*Lo dejaste en visto.', ...[].concat(C.vis || [])]); e.no[k] = 1; this.suma(k, -6); C.fv?.(); } }
    for (const p of [...e.pr]) if (!this.hoy().includes(p.k)) e.pr = e.pr.filter(x => x !== p); else if (a >= p.h) this.rompe(p);
    /* Se enfrían de a poco; a la distancia, más rápido */
    for (const k of this.hoy()) { const v = this.v(k), base = PERS[k].pa ? 40 : k === 'ma' ? 60 : 50; e.v[k] = clamp(v + (base - v) * .009 - (PERS[k].pa && e.m.dist ? .9 : 0) - (!enAr() && !S.con?.pas && ['ma', 'her', 'am'].includes(k) ? .15 : 0)); }
    const L = this.hoy().filter(k => !PERS[k].re).map(k => this.v(k)); suma('cab', (L.reduce((s, v) => s + v, 0) / L.length - 52) * .03);
    /* Un mensaje por semana como mucho: primero lo que acaba de pasar */
    e.q = e.q.filter(q => a <= q.h); if (Object.keys(e.pe).length > 1) return; const i = e.q.findIndex(q => a >= q.d && this.puede(q.id, 1)); if (i >= 0) { const [q] = e.q.splice(i, 1); this.manda(q.id, q.x); e.nx = Math.max(e.nx, a + ri(2, 4)); return; }
    const L2 = Object.keys(CHARLA).filter(id => this.puede(id)), ur = L2.filter(id => CHARLA[id].urg); if (a < e.nx && !ur.length || a - (e.m.ul || 0) < 2) return; const id = wpick(a < e.nx ? ur : L2, id => (CHARLA[id].w || 1) * (e.u[id] ? .15 : 1)); e.nx = a + ri(3, 6); if (id) this.manda(id);
  },
  puede(id, cola) { const e = this.e(), C = CHARLA[id], u = e.u[id], k = this.k(C.p); if (!k || e.pe[k] || C.re && !cola || u && (C.una || this.ab() - u < (C.cada || 215))) return false; if (!cola && e.pr.some(p => p.k === k) && C.op.some(o => o[4]?.pr)) return false; try { return !C.si || !!C.si(); } catch { return false; } }
};

/* Dos actividades nuevas para la semana */
ACC.pibes = { n: 'Picadito en el barrio', d: 'Con el Chino, el Gordo y el paredón', ic: 'casa', fx: { cab: 9, fis: -7, dt: -1 }, si: () => enAr() && !S.me.les, no: 'Ahora no podés' };
ACC.cita = { n: 'Plan con tu pareja', d: 'Los dos, sin teléfono', ic: 'vida', fx: { cab: 10, fis: -2 }, $: () => 18 + sueldo() * .03, si: () => !!GENTE.par(), no: 'Hoy no estás en pareja' };

/* Las dos historias de pareja ya no se pisan */
{ const a = HIST.amor.si, n = EV.find(e => e.id === 'novia'); HIST.amor.si = () => a() && !S.fl.pareja; n.si = () => !GENTE.par() && !S.his?.now?.some(k => k.id === 'amor'); n.op[0].r = 'Se rieron tres horas. Se llama Lu y te regaló un cactus. El cactus se llama Ricardo.'; for (const id of ['aniv', 'mudanza']) { const e = EV.find(e => e.id === id), s = e.si; e.si = () => GENTE.par() === 'lu' && s(); } }
