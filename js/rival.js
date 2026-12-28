/* Cómo juega cada rival y quién es su figura. Cambia las jugadas que te tocan, los goles y la dificultad */
const RIV = {
  /* k: cuánto se repite cada jugada. L: goles tuyos y de ellos. n: jugadas de más o de menos. calma: tiempo para pegarle. des: desgaste */
  EST: {
    parejo: { n: 'Juegan parejo', d: 'Sin sorpresas: ni se regalan ni te asfixian.' },
    atras: { n: 'Se meten atrás', d: 'Dos líneas pegadas al área. Poco mano a mano: te van a quedar remates con gente adelante, centros y tiros libres.', k: { mano: .3, gambeta: .6, tiro: 1.300, centro: 1.500, libre: 1.500, cabezazo: 1.400, quite: .7, dos: .3, volea: 1.500 }, L: [.88, .74], calma: 1.080, def: 1 },
    presion: { n: 'Presionan arriba', d: 'Te comen los tobillos y tenés menos tiempo para pegarle, pero dejan espacios a la espalda.', k: { mano: 1.900, gambeta: 1.400, pase: 1.200, dos: 1.900 }, L: [1.080, 1.060], calma: .88 },
    contra: { n: 'Salen de contra', d: 'Te dan la pelota y esperan el error. Si la perdés, se vienen todos.', k: { quite: 1.500, centro: 1.200, tiro: 1.100 }, L: [1, 1.080], calma: 1 },
    toque: { n: 'Se adueñan de la pelota', d: 'Tocan y tocan. Vas a tener menos jugadas, y con campo para correr.', k: { mano: 1.500, quite: 1.600, gambeta: 1.300, centro: .7, dos: 1.600 }, L: [.96, 1.040], calma: 1, menos: 1 },
    aspero: { n: 'Pegan de lo lindo', d: 'Pierna fuerte y silbato flojo. Más tiros libres para vos, y terminás más cansado.', k: { libre: 3, gambeta: .9 }, L: [.96, .94], calma: .97, des: 1.250, pen: 1.700 }
  },
  az: (...v) => Math.abs(Math.sin(v.reduce((a, x, i) => a + x * [12.9898, 78.233, 37.719][i], 0)) * 43758.5453) % 1,
  /* Cada club tiene su estilo del año. Si es bastante más débil, casi siempre se mete atrás */
  estilo(P) {
    const id = P.R.i < 0 ? hx(P.R.nm) : P.R.i, dif = P.Y.str - P.R.str, h = this.az(id, S.w.wk, S.w.y); if (dif > 5 && h < clamp(.3 + dif * .035, 0, .8)) return 'atras'; if (dif < -7 && h < .4) return h < .2 ? 'toque' : 'presion';
    const E = ['parejo', 'presion', 'contra', 'toque', 'aspero', 'parejo', 'atras']; return E[Math.floor(this.az(id, S.w.y, 3) * E.length)];
  },
  ape: n => { const p = n.split(' '); return p.length > 1 ? p.slice(1).join(' ') : n; },
  /* La figura: el mejor del plantel. f dice cuánto se destaca del resto, de 0 a 1 */
  figura(i) { if (i < 0) return null; const p = squad(i).slice().sort((a, b) => b[3] - a[3] || (b[4] || 0) - (a[4] || 0))[0]; return p ? { p, nom: this.ape(p[0]), pos: POSN[p[1]], f: clamp((p[3] - S.w.str[i]) / 11, .25, 1) } : null; },
  arma(P) { P.est = this.estilo(P); P.fig = P.R.i < 0 ? SELE.figura(P.R.nm, P.m.sub) : this.figura(P.R.i); },
  /* Qué te cambia a vos la figura de ellos, para la previa */
  aviso(P) { const f = P.fig; if (!f) return ''; const arq = S.me.pos === 'ARQ', d = S.me.pos === 'DEF'; return { ARQ: arq ? 'Hoy el duelo es de arquero a arquero' : 'A este hay que ponérsela lejos', DEF: arq ? 'Sube en las pelotas paradas' : 'Te va a marcar él', MED: 'Por él pasa todo el juego de ellos', DEL: arq || d ? 'Es tu problema de esta tarde' : 'Si lo dejan, te arruina la tarde' }[f.pos]; },
  jug(P, kind, o) {
    const E = this.EST[P.est]; if (!E) return o; const g = P.fig, f = g?.f || 0; o.est = P.est; o.calma *= E.calma || 1; o.q = clamp(o.q + (P.bq || 0), .05, .98); if (E.def) o.mas = 1; if (!g) return o;
    if (g.pos === 'DEF') { o.fig = { pos: 'DEF', f, nom: g.nom }; o.aj = .06 * f; } else if (g.pos === 'ARQ') { o.fig = { pos: 'ARQ', f, nom: g.nom }; o.kS = Math.min(.97, o.kS + .15 * f); o.aj = .07 * f; } else if (['quite', 'atajada', 'penalAtaja'].includes(kind)) { o.fig = { pos: g.pos, f, nom: g.nom }; o.d = Math.min(.97, o.d + .1 * f); o.aj = .05 * f; } return o;
  },
  /* El relato nombra a la figura o al estilo cada tanto */
  relato(P, kind) {
    const L = [], g = P.fig, n = g?.nom, tira = ['tiro', 'mano', 'libre', 'penal', 'cabezazo', 'volea', 'taco', 'chilena'].includes(kind); if (g) {
      if (g.pos === 'ARQ' && tira) L.push(`Enfrente, ${n}, que viene atajando hasta los piropos…`, `Tenés el arco en la mira. El problema es ${n}…`); if (g.pos === 'DEF' && ['tiro', 'gambeta', 'cabezazo', 'mano', 'pase', 'centro', 'volea', 'taco'].includes(kind)) L.push(`${n} te sigue a sol y sombra. Te la dan igual…`, `Recibís con el aliento de ${n} en la nuca…`);
      if (kind === 'quite' && ['MED', 'DEL'].includes(g.pos)) L.push(`Se viene ${n} con pelota dominada, y viene cebado…`, `${n} te encara. Toda la cancha mira…`); if (kind === 'atajada' && ['MED', 'DEL'].includes(g.pos)) L.push(`¡Le queda a ${n}!…`, `Saca el remate ${n}…`); if (kind === 'penalAtaja' && ['MED', 'DEL'].includes(g.pos)) L.push(`Penal para ellos. La agarra ${n}…`);
    }
    const E = { atras: { tiro: 'Hay veinte piernas adelante, pero te queda…', centro: 'No hay por dónde entrar: a buscarla por afuera…', libre: 'De tanto aguantar, hicieron falta en la puerta del área…' }, presion: { mano: 'Presionaron todos arriba y quedó un campo a la espalda…', pase: 'Te salen tres a presionar: largala rápido…', tiro: 'Se la robás en la salida y te queda…' }, contra: { quite: 'Perdieron la pelota arriba y sale la contra de ellos…' }, toque: { quite: 'Van veinte toques seguidos. Alguien tiene que cortar esto…', mano: 'La robaste con el equipo de ellos adelantado…' }, aspero: { libre: 'Te bajaron con todo. El juez, esta vez, la vio…', gambeta: 'Vienen los hachazos: encará y saltá…' } }[P.est]?.[kind]; if (E) L.push(E);
    return L.length && chance(.55) ? pick(L) : pick(KTXT[kind]);
  }
};
