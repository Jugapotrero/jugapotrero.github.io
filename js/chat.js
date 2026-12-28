/* El chat con tu gente: la lista en Vida, el aviso en Semana y la conversación. Los personajes y lo que dicen están en js/gente.js */
const CHAT = {
  /* Cara fija de cada uno. Tu familia comparte tu tono de piel; tu hermana, además, tu color de pelo */
  LOOK: {
    ma: { pe: 5, pelo: '#8d8780', ca: 3, k: ['l', 'b8577e', 'f0d9e2'] }, her: { pe: 10, ca: 1, k: ['l', '7a5bb5', 'ffffff'] }, am: { pe: 8, pelo: '#17120e', piel: '#c98f68', ca: 6, barba: 5, k: ['l', '2f7a52', 'f4f1e6'] },
    tio: { pe: 4, pelo: '#b9bcc2', ca: 2, barba: 3, cp: 3, k: ['l', 'c9a14a', '5a3a1c'] }, chanta: { pe: 2, pelo: '#17120e', piel: '#e0a982', ca: 5, barba: 2, k: ['l', '2b2f38', 'd7d2c4'] }, agencia: { pe: 5, pelo: '#2a1b11', piel: '#e8b793', ca: 0, k: ['l', '2f4a63', 'ffffff'] },
    juli: { pe: 10, pelo: '#7a4526', piel: '#e8b793', ca: 7, k: ['l', 'b5623c', 'f4e6d0'] }, lu: { pe: 1, pelo: '#4b2f1c', piel: '#c98f68', ca: 3, k: ['l', '6d9440', 'f0f4e2'] }
  },
  cara(k, cls = '') { const L = { piel: S.me.piel, pelo: S.me.pelo, barba: 0, ...this.LOOK[k] }; return FOTO.cara({ n: 0, vi: 0, tat: 0, al: 1, cp: 0, ...L }, 'gt-c ' + cls, { w: 192, z: 1.080 }); },
  /* Con qué cara habla cada uno cuando aparece en una historia de la semana */
  QUIEN: { 'Tu vieja': 'ma', 'Tu vieja, por videollamada': 'ma', 'Tu hermana': 'her', 'Tu amigo el Chino': 'am', 'Tu mejor amigo': 'am', 'Tus amigos de siempre': 'am', 'Tu tío Quique': 'tio', 'Rolo Mancuso': 'chanta', 'Agencia Doble Cinco': 'agencia', Juli: 'juli', 'Tu pareja': 'lu', 'Alguien especial': 'lu' },
  SIRVE: { fam: 'Cuanto mejor están, más cabeza te suma cada semana.', re: 'Con mejor relación pelea más los contratos y trae más clubes.' },
  ult(k) { const c = GENTE.e().c[k]; return c?.length ? c[c.length - 1] : null; },
  /* El último renglón de lo que mandaron */
  frase(k) { const u = this.ult(k); return u ? (u[0] === 1 ? 'Vos: ' : '') + u[1] : 'Todavía no hablaron.'; },
  falta(p) { const n = p.h - GENTE.ab(); return n <= 0 ? 'Es ahora: queda solo esta semana' : `Quedan ${n + 1} semanas`; },
  barra: k => `<i class="gt-b" style="--v:${GENTE.v(k) / 100}"><b></b></i>`,
  que(p) { return p.k === 'her' ? 'estar cuando se recibe' : PROM[p.que]; },
  /* Qué actividad cumple la promesa */
  con: p => p.que === 'gol' ? 'Se cumple con un gol tuyo' : `Se cumple con “${ACC[p.que].n}” en tu semana`,

  /* ---------- en Semana ---------- */
  aviso() {
    const L = GENTE.sin(), k = L.find(k => GENTE.e().pe[k]) || L[0]; if (!k) return ''; const n = L.length - 1;
    return `<button class="gt-av" data-chat="${k}">${this.cara(k)}<span><b>${esc(PERS[k].n)}</b><small>${esc(this.frase(k))}</small></span>${n ? `<em>+${n}</em>` : ''}${ico('flecha')}</button>`;
  },
  promesas() { const L = GENTE.e().pr; return L.length ? `<div class="gt-ps">${L.map(p => `<p>${ico('tilde')}<span>Le prometiste a <b>${esc(PERS[p.k].n)}</b> ${this.que(p)}. ${this.falta(p)}.<small>${this.con(p)}</small></span></p>`).join('')}</div>` : ''; },
  /* En la lista de actividades, marca la que cumple una promesa */
  marca(id) { const p = GENTE.prom(id)[0]; return p ? `Se lo prometiste a ${esc(PERS[p.k].n)}` : ''; },

  /* ---------- en Vida ---------- */
  html() {
    const e = GENTE.e(); return `<section><div class="tit"><h2>Tu gente</h2><span>Tocá para chatear</span></div><div class="gt-l">${GENTE.hoy().map(k => `<button class="gt-f ${e.no[k] ? 'nu' : ''}" data-chat="${k}">${this.cara(k)}<span class="t"><b>${esc(PERS[k].n)}</b><small>${esc(this.frase(k))}</small></span><span class="r">${e.no[k] ? '<em>1</em>' : ''}<small>${GENTE.est(k)}</small>${this.barra(k)}</span></button>`).join('')}</div>${GENTE.par() ? '' : '<p class="ch mut">Todavía no estás en pareja. Puede aparecer alguien en alguna historia de la semana.</p>'}</section>`;
  },
  ata(r = app) { $$('[data-chat]', r).forEach(b => b.onclick = () => this.abre(b.dataset.chat)); },

  /* ---------- la conversación ---------- */
  glo: ([w, t], cl = '') => `<p class="g${w} ${cl}">${esc(t)}</p>`,
  hist(k) { let u = ''; return (GENTE.e().c[k] || []).map(m => { const f = m[2] + '.' + m[3], s = f !== u ? `<p class="gd">Semana ${Math.min(SEMN, m[3])}, ${m[2]}</p>` : ''; u = f; return s + this.glo(m); }).join(''); },
  abre(k) {
    const e = GENTE.e(), P = PERS[k]; delete e.no[k]; if (!e.pe[k]) SV.guardar();
    const d = dialogo(`<header><button data-cerrar aria-label="Volver">${ico('flecha')}</button>${this.cara(k)}<div><h2>${esc(P.n)}</h2><p>${esc(P.q)}</p></div><div class="gr"><small>${GENTE.est(k)}</small>${this.barra(k)}</div></header><div class="gt-m" aria-live="polite">${this.hist(k)}</div><footer></footer>`, 1, 'wap'), m = $('.gt-m', d), pie = $('footer', d), baja = () => m.scrollTo({ top: m.scrollHeight, behavior: quieto ? 'auto' : 'smooth' });
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, sale = () => { cierra(); pintar(); }, espera = ms => new Promise(r => setTimeout(r, quieto ? 0 : ms));
    $('[data-cerrar]', d).onclick = sale; capa.onclick = ev => { if (ev.target === capa) sale(); }; m.scrollTop = m.scrollHeight;
    const fin = () => { const pr = e.pr.find(p => p.k === k); pie.innerHTML = `${pr ? `<p class="gt-n">Prometiste ${this.que(pr)}. ${this.falta(pr)}.<br>${this.con(pr)}.</p>` : `<p class="gt-n">${this.SIRVE[P.re ? 're' : 'fam']}</p>`}<button class="bt" id="gtv">Volver</button>`; $('#gtv', pie).onclick = sale; };
    const ops = GENTE.op(k); if (!ops.length) return fin();
    pie.innerHTML = ops.map((t, i) => `<button class="gt-o" data-o="${i}">${esc(t)}</button>`).join('');
    $$('[data-o]', pie).forEach(b => b.onclick = async () => {
      const i = +b.dataset.o, r = GENTE.contesta(k, i); SV.guardar(); pie.innerHTML = ''; m.insertAdjacentHTML('beforeend', this.glo([1, ops[i]], 'nu')); SND.tick(); baja();
      for (const t of r.L) { const nar = t[0] === '*'; if (!nar) m.insertAdjacentHTML('beforeend', '<p class="g0 gt-e" aria-hidden="true"><i></i><i></i><i></i></p>'); baja(); await espera(nar ? 500 : clamp(420 + t.length * 13, 500, 1500)); if (!d.isConnected) return; $('.gt-e', m)?.remove(); m.insertAdjacentHTML('beforeend', this.glo(nar ? [2, t.slice(1)] : [0, t], 'nu')); if (!nar) SND.tick(); baja(); }
      const dv = Math.round(r.dv), fx = fxs(r.fx, .5); if (dv || fx) m.insertAdjacentHTML('beforeend', `<div class="gt-x">${dv ? `<div class="fx gr"><span class="${dv > 0 ? 'm' : 'n'}">${ico('ves')}${dv > 0 ? '+' : '−'}${Math.abs(dv)} con ${esc(P.n)}</span></div>` : ''}${fx}</div>`);
      $('.gr', d).innerHTML = `<small>${GENTE.hoy().includes(k) ? GENTE.est(k) : 'Ya no están juntos'}</small>${this.barra(k)}`; if (S.nuevoLogro) { aviso('A la vitrina: ' + S.nuevoLogro); S.nuevoLogro = null; } fin(); baja();
    });
  }
};
