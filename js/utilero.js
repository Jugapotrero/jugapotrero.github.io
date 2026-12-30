/* El utilero: antes del partido elegís con qué camiseta sale tu equipo, la titular o la suplente, mirando con cuál va el rival.
   Manda el local. De visitante, la que se confunde con la de ellos no se puede usar; de local, el que se cambia es el rival.
   P.tit son las titulares de los dos y P.E[].k con lo que juegan: lo que pinte la cancha o la tribuna va con P.tit. */
const UTILERO = {
  /* Desde acá dos camisetas se confunden (KIT.confunde, de 0 a 1) */
  LIM: .5, choca(a, b) { try { return KIT.confunde(a, b); } catch { return 0; } }, mal(a, b) { return this.choca(a, b) >= this.LIM; },
  dos: k => [k, KIT.suple(k)].filter(Boolean),
  /* La titular del equipo s. La despedida (js/retiro.js) arma su partido aparte y no tiene P.tit */
  tit: (P, s) => P.tit?.[s] || P.E[s].k,
  /* Sin que elijas: titular contra titular, y si se confunden se cambia el visitante, después el local, después los dos */
  auto(P) { P.tit = P.E.map(e => e.k); const [L, V] = P.tit.map(k => this.dos(k)); let m = 9; for (const l of L) for (const v of V) { const c = this.choca(v, l); if (c < m - .15 && m >= this.LIM) { m = c; P.E[0].k = l; P.E[1].k = v; } } },
  /* Con qué sale el rival si vos vas con k */
  rival(P, k) { const M = P.mio, [t, s] = this.dos(P.tit[1 - M]), c = this.choca(t, k); if (c < this.LIM || !s || M && this.dos(P.tit[1]).some(q => !this.mal(q, t))) return t; return this.choca(s, k) < c - .15 ? s : t; },
  opciones(P) { const o = this.dos(P.tit[P.mio]).map((k, j) => { const r = this.rival(P, k); return { k, r, n: j ? 'Suplente' : 'Titular', mal: this.mal(k, r) }; }); if (o.every(x => x.mal)) o.forEach(x => x.mal = false); return o; },
  html(P) {
    if (!P.jugo) return ''; const o = this.opciones(P), es = k => k.i === P.E[P.mio].k.i, el = P.R.k, tit = el.i === P.tit[1 - P.mio].i; if (o.length < 2) return '';
    return `<section class="uti" id="uti"><div class="tit"><h3>Tu camiseta</h3><span>${P.neutral ? '' : P.mio ? 'De visitante' : 'De local'}</span></div><div class="uti-g"><div class="uti-y" role="group" aria-label="Con qué camiseta salen">${o.map((x, j) => `<button data-ut="${j}" aria-pressed="${es(x.k)}" ${x.mal ? 'disabled' : ''}>${camiseta(x.k, 110, '', 1)}<b>${x.n}</b>${x.mal ? '<small>Se confunde</small>' : ''}</button>`).join('')}</div><div class="uti-r">${camiseta(el, 110, '', 1)}<b>El rival</b><small>${tit ? 'Titular' : 'Suplente'}</small></div></div></section>`;
  },
  /* Los toques. al() avisa que cambiaron las camisetas */
  pone(P, d, al) { const s = $('#uti', d); if (!s) return; $$('[data-ut]', s).forEach(b => b.onclick = () => { const x = this.opciones(P)[+b.dataset.ut]; P.E[P.mio].k = x.k; P.E[1 - P.mio].k = x.r; SND.tick(); s.outerHTML = this.html(P); this.pone(P, d, al); $(`[data-ut="${b.dataset.ut}"]`, d)?.focus({ preventScroll: true }); al(); }); }
};
