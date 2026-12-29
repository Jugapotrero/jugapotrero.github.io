/* La stamina del partido. Arranca según tu Físico y baja minuto a minuto según el esfuerzo que elijas (P.esf: 0 mínimo, 1 medio, 2 máximo).
   Más esfuerzo, más situaciones; con poca, jugás peor; en cero, el DT te saca. Se recupera con bebidas (S.eb): pocas, para
   que haya que elegir en qué partido van. Salen a veces de un gol (o del arco en cero) y se compra una por semana con fichas (S.fic), que se ganan ganando y siendo
   figura. La plata no sirve. La medida: jugando bien, una bebida cada dos partidos (node tools/energia.js) */
const STAM = {
  TOPE: 5, INI: 3, GOL: .25, PRECIO: 5, POR: 2, SUBE: [35, 15], N: ['Mínimo', 'Medio', 'Máximo'],
  D: [['Te cuidás: menos jugadas y recuperás aire', 'Ritmo normal', 'Más jugadas, pero te fundís y te podés lesionar'], ['Te cuidás: reaccionás más lento', 'Ritmo normal', 'Más reflejos, pero te cansás más']],
  /* las carreras de antes podían tener quince: se quedan con el tope */ tiene() { S.eb = Math.min(this.TOPE, S.eb ?? this.INI); S.fic ??= 0; return S.eb; },
  arranca(P) { if (!P.jugo) return; this.tiene(); P.sta = clamp(40 + S.b.fis * .620, 40, 100); P.esf = S.cfg.esf ?? 1; P.beb = 0; P.esA = [0, 0]; P.exs = 0; },
  en: P => P.sta !== undefined && P.min >= P.in && P.min < P.out && !P.ro && !P.fuera,
  /* Cuánto baja en un minuto. La resistencia ayuda; el barro y los rivales que presionan, no */
  baja(P) { const b = [-.100, .600, 1.550][P.esf]; return b < 0 ? b : b * (1 - (S.me.at.fis - 50) / 190) * (RIV.EST[P.est]?.des || 1) * (P.des || 1) * (['lluvia', 'nieve'].includes(P.clima) ? 1.100 : 1) * (S.me.pos === 'ARQ' ? .700 : 1); },
  /* Pasa un minuto. Puede devolver un aviso (t), una jugada de más (k) o que te sacan (sale) */
  minuto(P, auto) {
    if (!this.en(P)) return null; if (auto && P.sta < 18 && P.esf) P.esf = 0; P.sta = clamp(P.sta - this.baja(P), 0, 100); P.esA[0] += [.600, 1, 1.350][P.esf]; P.esA[1]++; if (P.min >= 90) return null;
    if (P.sta <= 0) { P.out = P.min; for (const e of P.ev) if (['key', 'sit', 'sale'].includes(e.k) && e.t >= P.min) e.k = 'no'; return { sale: 1 }; } if (P.sta <= 18 && !P.stA) { P.stA = 1; return { t: S.eb && P.beb < this.POR ? 'Te pesan las piernas. Bajá el esfuerzo o tomate una bebida.' : 'Te pesan las piernas. Bajá el esfuerzo o te sacan.' }; }
    if (P.esf === 2 && S.me.pos !== 'ARQ' && P.exs < 4 && P.min < P.out - 1 && chance(.024)) { P.exs++; const ES = RIV.EST[P.est]; return { k: wpick(Object.entries(PUESTO[S.me.pos].k).map(([k, v]) => [k, v * (ES?.k?.[k] ?? 1)]), x => x[1])[0] }; } return null;
  },
  /* Con el esfuerzo al mínimo algunas jugadas se te pasan. Los penales no */
  salta: (P, e) => P.sta !== undefined && !P.esf && S.me.pos !== 'ARQ' && e.kind !== 'penal' && chance(.500),
  /* Lo que suma o resta al pulso en cada jugada */
  q: P => P.sta === undefined ? 0 : -Math.max(0, 35 - P.sta) / 35 * .160 + (S.me.pos === 'ARQ' ? [-.050, 0, .050][P.esf] : 0),
  fisK: P => P.esA?.[1] ? P.esA[0] / P.esA[1] : 1,
  les: P => P.sta === undefined ? 1 : (P.esf === 2 ? 1.600 : P.esf ? 1 : .700) * (P.sta < 20 ? 1.500 : 1),
  puede: P => P.sta !== undefined && S.eb > 0 && P.beb < STAM.POR && P.sta < 99,
  toma(P) { if (!this.puede(P)) return null; const x = this.SUBE[P.beb++], a = P.sta; S.eb--; P.sta = Math.min(100, a + x); P.stA = 0; SND.toca(); vib(20); return P.beb === 1 ? 'Te bajaste una bebida energética de un trago. Volvió un poco el aire.' : 'La segunda del partido. Ya casi no hace nada.'; },
  /* ---------- lo que se gana ---------- */
  suma(n) { this.tiene(); const a = S.eb; S.eb = Math.min(this.TOPE, a + n); return S.eb - a; },
  premio(P, d, o) {
    if (!P.jugo) return; this.tiene(); let g = 0; /* una por partido como mucho */ for (let k = S.me.pos === 'ARQ' ? +!P.g[1 - P.mio] : P.gm; k > 0 && !g; k--) if (chance(this.GOL)) g = 1; const b = this.suma(g), f = (d > 0 ? P.cla ? 2 : 1 : 0) + (P.nt >= 8 ? 1 : 0); S.fic += f; const L = []; if (f) L.push(f === 1 ? '1 ficha' : `${f} fichas`); if (b) L.push(b === 1 ? '1 bebida energética' : `${b} bebidas energéticas`); if (L.length) o.x.push(`Ganaste ${L.join(' y ')}.`); if (g > b) o.x.push(`No te entran más bebidas: el tope es ${this.TOPE}.`);
  },
  titulo(n = 1) { this.tiene(); S.fic += 10 * n; return `${10 * n} fichas`; },
  yaC: () => S.ebw === semAbs(), compra() { this.tiene(); if (S.fic < this.PRECIO || S.eb >= this.TOPE || this.yaC()) return false; S.ebw = semAbs(); S.fic -= this.PRECIO; S.eb++; return true; },
  /* ---------- pantallas ---------- */
  LATA: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10l1.500 3v12l-1.500 2H7l-1.500-2V7zM13 8l-4 6h3l-1 4 4-6h-3z" fill="currentColor" fill-rule="evenodd"/></svg>',
  html(P) { return P.sta === undefined ? '' : `<div class="sta-b"><span>Stamina</span><i role="img"><em></em></i><b class="num"></b></div><div class="sta-c"><div class="seg" role="group" aria-label="Esfuerzo">${this.N.map((n, i) => `<button data-esf="${i}">${n}</button>`).join('')}</div><button class="bt chi" data-beb>${this.LATA}<b class="num"></b></button></div><p></p>`; },
  monta(P, el, di) { const d = $('.sta', el); if (!d || P.sta === undefined) return; $$('[data-esf]', d).forEach(b => b.onclick = () => { P.esf = S.cfg.esf = +b.dataset.esf; vib(10); this.pinta(P, el); }); $('[data-beb]', d).onclick = () => { const t = this.toma(P); if (t) di(t, 'y'); this.pinta(P, el); }; this.pinta(P, el); if (!S.fl.staT) { S.fl.staT = 1; di('Administrá la stamina: elegí cuánto te esforzás y guardá las bebidas para cuando las necesites.', 'y'); } },
  pinta(P, el) {
    const d = $('.sta', el); if (!d || P.sta === undefined || !$('em', d)) return; const v = Math.round(P.sta), en = this.en(P); d.classList.toggle('no', !en); d.dataset.n = v < 20 ? 'r' : v < 45 ? 'a' : 'v'; $('em', d).style.transform = `scaleX(${v / 100})`; $('.sta-b i', d).setAttribute('aria-label', `Stamina ${v} de 100`); $('.sta-b b', d).textContent = v; $$('[data-esf]', d).forEach(b => b.setAttribute('aria-pressed', +b.dataset.esf === P.esf));
    const b = $('[data-beb]', d); b.disabled = !en || !this.puede(P); $('b', b).textContent = S.eb; b.setAttribute('aria-label', `Tomar una bebida energética. Te quedan ${S.eb}`); $('p', d).textContent = !en ? P.min < P.in ? 'Entrás descansado' : 'Ya no estás en la cancha' : P.beb >= this.POR ? 'Ya tomaste las dos de este partido' : this.D[S.me.pos === 'ARQ' ? 1 : 0][P.esf];
  },
  /* En el entretiempo */
  entreH(P) { if (P.sta === undefined || P.in >= 46) return ''; const v = Math.round(P.sta); return `<div class="pn sta-e" id="staE"><div class="sta" data-n="${v < 20 ? 'r' : v < 45 ? 'a' : 'v'}"><div class="sta-b"><span>Stamina</span><i><em style="transform:scaleX(${v / 100})"></em></i><b class="num">${v}</b></div></div><button class="bt ${this.puede(P) ? 'pri' : ''}" data-tom ${this.puede(P) ? '' : 'disabled'}>${this.LATA}${!S.eb ? 'No te quedan bebidas' : P.beb >= this.POR ? 'Ya tomaste dos' : v >= 99 ? 'Estás entero' : `Tomar una (+${this.SUBE[P.beb]}) · ${S.eb === 1 ? 'queda 1' : `quedan ${S.eb}`}`}</button></div>`; },
  entreA(P, d) { const x = $('[data-tom]', d); if (x) x.onclick = () => { if (!this.toma(P)) return; $('#staE', d).outerHTML = this.entreH(P); this.entreA(P, d); }; },
  /* En Vida */
  tienda() { this.tiene(); const p = S.fic >= this.PRECIO && S.eb < this.TOPE && !this.yaC(); return `<section><h2>Bebidas energéticas</h2><div class="pn sta-t"><div class="num3"><div><b class="num">${S.eb}<small style="font-size:.5em">/${this.TOPE}</small></b><span>Bebidas</span></div><div><b class="num">${S.fic}</b><span>${S.fic === 1 ? 'Ficha' : 'Fichas'}</span></div></div><button class="bt ${p ? 'pri' : ''}" id="ebC" ${p ? '' : 'disabled'}>${this.LATA}${S.eb >= this.TOPE ? 'No te entran más' : this.yaC() ? 'Ya compraste la de esta semana' : `Comprar una · ${this.PRECIO} fichas`}</button><p class="ch mut">En el partido la primera te devuelve ${this.SUBE[0]} de stamina y la segunda apenas ${this.SUBE[1]}. ${S.me.pos === 'ARQ' ? 'Terminar con el arco en cero' : 'Cada gol'} tiene un 25 % de chances de darte una, hasta una por partido. Con fichas comprás una por semana: ganás 1 por triunfo, 2 si es clásico, otra por ser la figura y 10 por título.</p></div></section>`; }
};
