/* Cambiar de puesto en medio de la carrera. Los atributos no se tocan: pesan distinto (PUESTO[pos].w). Mientras te adaptás hay una quita que se va achicando con los partidos.
   S.me.ad = { de: puesto anterior, q: quita inicial, n: partidos de adaptación, f: los que faltan } · S.me.cam: año del último cambio · S.me.ex: partidos en cada puesto.
   Lo pedís vos en Yo o te lo ofrece el DT (evento dtduda). El arco queda aparte. Equilibrio: node tools/puesto.js */
const PUES = {
  L: ['DEF', 'VOL', 'ENG', 'EXT', 'DEL'],
  /* Qué tan lejos queda un puesto del otro */
  LEJ: { 'DEF-VOL': 1, 'ENG-VOL': 1, 'ENG-EXT': 1, 'DEL-EXT': 1, 'DEL-ENG': 1, 'EXT-VOL': 2, 'DEF-EXT': 2, 'DEF-ENG': 2, 'DEL-VOL': 2, 'DEF-DEL': 3 },
  Q: [0, 3, 5, 7], N: [0, 6, 8, 11], T: ['', 'Queda cerca', 'Es un cambio grande', 'Es empezar de nuevo'],
  de: { DEF: 'defensor', VOL: 'volante', ENG: 'enganche', EXT: 'extremo', DEL: 'delantero', ARQ: 'arquero' },
  dist(a, b) { return a === b ? 0 : this.LEJ[[a, b].sort().join('-')] || 3; },
  /* Lo que te resta hoy la falta de costumbre, en puntos */
  quita() { const a = S?.me.ad; return a ? a.q * a.f / a.n : 0; },
  /* Si ya jugaste ahí, se vuelve mucho más rápido */
  sabe: p => (S.me.ex?.[p] || 0) >= 15,
  cuesta(p, dt) { const d = this.dist(S.me.pos, p), s = this.sabe(p), k = (s ? .4 : 1) * (dt ? .75 : 1); return { d, s, q: this.Q[d] * k, n: Math.max(2, Math.round(this.N[d] * k)) }; },
  /* Cuánto valdrías en otro puesto: recién llegado y ya adaptado */
  vale(p, dt) { const v = ovrDe(S.me.at, p); return { hoy: Math.round(v - this.cuesta(p, dt).q), ya: Math.round(v) }; },
  /* Por qué no se puede, o nada */
  no() { return S.me.pos === 'ARQ' ? 'El arco es otra carrera: de ahí no se sale jugando.' : S.me.cam === S.w.y ? 'Ya cambiaste este año. El próximo cambio, la temporada que viene.' : S.me.les > 0 ? 'Primero recuperate de la lesión.' : ''; },
  /* El que mejor te queda sin irse a la otra punta: es el que ve el DT */
  sug() { return this.L.filter(p => p !== S.me.pos && this.dist(S.me.pos, p) < 3).sort((a, b) => this.vale(b, 1).hoy - this.vale(a, 1).hoy)[0]; },
  /* Los dos atributos que más pesan ahí */
  pide(p) { return principal(p).slice(0, 2).map(a => ATR[a]).join(' y '); },
  cambia(p, dt) {
    const m = S.me, c = this.cuesta(p, dt), de = m.pos; m.ex ||= {}; m.ex[de] = Math.max(m.ex[de] || 0, m.ad ? 0 : 15); m.pos = p; m.cam = S.w.y; m.ad = { de, q: c.q, n: c.n, f: c.n }; if (!dt) suma('dt', [0, 1, -2, -4][c.d]);
    /* el objetivo personal pasa a ser uno del puesto nuevo, contando desde ahora */ if (typeof META !== 'undefined' && META.hay() && !S.obj.L[0].ok) { const o = META.arma(S.obj.f).L[0]; if (o.k !== S.obj.L[0].k) S.obj.L[0] = { k: o.k, m: o.m + Math.max(0, Math.round(META.valor({ k: o.k }) || 0)) }; }
    postear('PotreroTV', pick([`${m.apo || m.ape} cambia de puesto: ahora juega de ${this.de[p]}.`, `Novedad táctica: ${m.apo || m.ape}, de ${this.de[de]} a ${this.de[p]}. En la tribuna ya hay opiniones.`])); logro('puesto' + p, `Cambió de puesto: de ${this.de[de]} a ${this.de[p]}`);
  },
  /* Cada semana: jugando se aprende el doble que mirando. Devuelve un aviso cuando termina */
  semana(jugo) { const m = S.me; if (jugo) { m.ex ||= {}; m.ex[m.pos] = (m.ex[m.pos] || 0) + 1; } const a = m.ad; if (!a) return ''; a.f = Math.max(0, a.f - (jugo ? 1 : .5)); if (a.f) return ''; m.ad = null; return `Ya sos ${this.de[m.pos]} con todas las letras: terminó la adaptación.`; },
  falta() { const f = Math.ceil(S.me.ad.f); return `${f === 1 ? 'falta 1 partido' : `faltan ${f} partidos`}`; },
  /* ---------- pantallas ---------- */
  barra() { const a = S.me.ad; return a ? `<div class="pn lesc"><b>${ico('cambia')}Aprendiendo a jugar de ${this.de[S.me.pos]}</b><i class="lesb" style="--v:${clamp(1 - a.f / a.n, .03, 1)}"><b></b></i><p class="ch">Por ahora rendís ${Math.max(1, Math.round(this.quita()))} ${Math.round(this.quita()) > 1 ? 'puntos' : 'punto'} menos: ${this.falta()} para adaptarte.</p></div>` : ''; },
  aviso() { return S.me.ad ? `<section>${this.barra()}</section>` : ''; },
  html() { const n = this.no(); return `<section><div class="tit"><h2>Tu puesto</h2><span>${PUESTO[S.me.pos].n}</span></div>${this.barra()}${n ? `<p class="mut">${n}</p>` : `<button class="fil" id="puesB">${ico('cambia')}<div><b>Cambiar de puesto</b><small>Una vez por temporada. Tus atributos quedan igual, pero pesan distinto</small></div>${ico('flecha')}</button>`}</section>`; },
  ata() { const b = $('#puesB'); if (b) b.onclick = () => this.abre(); },
  async abre() {
    const yo = Math.round(ovr()), p = await espera(`${habla('El DT', '¿De qué te ves?')}<p class="bur">“Traeme una buena razón y lo probamos. Pero el lugar te lo ganás en la cancha.”</p><p class="mut">Hoy, de ${this.de[S.me.pos]}, valés <b>${yo}</b>.</p><div class="ops">${this.L.filter(p => p !== S.me.pos).sort((a, b) => this.dist(S.me.pos, a) - this.dist(S.me.pos, b) || this.vale(b).ya - this.vale(a).ya).map(p => { const c = this.cuesta(p), v = this.vale(p); return `<button class="op" data-p="${p}"><span>${PUESTO[p].n}<em>Arrancás en ${v.hoy} y adaptado llegás a ${v.ya}. ${c.s ? 'Ya jugaste ahí' : this.T[c.d]}: ${c.n} partidos</em></span>${ico('flecha')}</button>`; }).join('')}</div><button class="bt" data-p="">Me quedo donde estoy</button>`, (d, f) => $$('[data-p]', d).forEach(b => b.onclick = () => f(b.dataset.p)), 'inv');
    if (!p) return; const c = this.cuesta(p), v = this.vale(p), si = await espera(`${habla('El DT', `De ${this.de[S.me.pos]} a ${this.de[p]}`)}<p class="bur">${['', '“No es una locura. Movete parecido y mirá al de al lado.”', '“Vas a llegar tarde a todos lados las primeras fechas. Después, vemos.”', '“¿Vos me estás cargando? Bueno. Traé otros botines y mucha paciencia.”'][c.d]}</p><dl class="datos inv-d"><div><dt>Hoy</dt><dd>${yo}</dd></div><div><dt>Al empezar</dt><dd class="${v.hoy < yo ? 'inv-n' : 'inv-m'}">${v.hoy}</dd></div><div><dt>Adaptado</dt><dd class="${v.ya < yo ? 'inv-n' : 'inv-m'}">${v.ya}</dd></div></dl><p>Son unos ${c.n} partidos de adaptación, y mientras tanto podés ir al banco. Acá pesan más ${this.pide(p)}: entrenalos.</p><p class="mut">Hasta la temporada que viene no podés volver a cambiar.</p><button class="bt pri gde" id="si">Quiero jugar de ${this.de[p]}</button><button class="bt" id="no">Lo pienso mejor</button>`, (d, f) => { $('#si', d).onclick = () => f(1); $('#no', d).onclick = () => f(0); }, 'inv');
    if (!si) return; this.cambia(p); if (S.nuevoLogro) S.nuevoLogro = null; SND.ok?.(); SV.guardar(); V3.ves.key = ''; pintar(); aviso(`Ahora sos ${this.de[p]}`);
  }
};
