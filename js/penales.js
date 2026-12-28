/* La tanda de penales: cinco para cada uno y después uno y uno. Elegís en qué orden pateás, el arquero te habla y ves los demás penales de a uno.
   Si sos arquero, atajás todos los de ellos. El estado va en P.tan: k[0] los nuestros y k[1] los de ellos (1 adentro, 0 no), prim quién empieza,
   yo tu lugar en la lista. La cuenta está en M, separada de las escenas, así se puede probar sola (node tools/penales.js) */
const TANDA = {
  M: {
    nueva: (prim, yo) => ({ k: [[], []], prim, yo, mor: 0, mios: [], ataj: 0 }),
    /* De quién es el próximo: 0 nosotros, 1 ellos */
    turno: t => (t.k[0].length + t.k[1].length) % 2 ? 1 - t.prim : t.prim,
    goles: (t, e) => t.k[e].reduce((a, b) => a + b, 0),
    /* Quién ganó, o -1 si sigue. A cada uno le quedan los que faltan hasta cinco; después, de a pares */
    gana(t) { const n = t.k.map(x => x.length), g = [0, 1].map(e => this.goles(t, e)), q = e => n[e] < 5 ? 5 - n[e] : n[e] < n[1 - e] ? 1 : 0; return g[0] > g[1] + q(1) ? 0 : g[1] > g[0] + q(0) ? 1 : -1; },
    /* Qué pasa si el próximo entra (1) o no (0) */
    si(t, v) { const e = this.turno(t); t.k[e].push(v); const r = this.gana(t); t.k[e].pop(); return r; }
  },
  /* En qué orden pateás: [lugar, título, qué significa, lo que cambia en las barras, qué se cuenta] */
  ORD: [
    [1, 'El primero', 'Si la metés, a los demás les tiembla menos la pierna', { dt: 2, ves: 2 }, 'Levantaste la mano antes de que el DT terminara la frase.'],
    [3, 'El del medio', 'Sin apuro. Casi seguro que te toca', { ves: 1 }, 'El tercero. Ni héroe ni fantasma.'],
    [5, 'El quinto', 'El de la foto. O el del meme. O ni llegás a patear', { fam: 2, hin: 2 }, 'Pediste el quinto. El vestuario te miró distinto.'],
    [8, 'Yo no, profe', 'Solo pateás si se hace larguísima. No cae bien', { ves: -5, dt: -4, hin: -3 }, 'Te pusiste a atarte los botines. Los tenías atados.']
  ],
  ORDA: [
    [11, 'Me concentro en atajar', 'Los de ellos son todos tuyos', { cab: 2 }, 'Te fuiste solo hasta el arco, hablando con los palos.'],
    [5, 'También pateo el quinto', 'De arco a arco, como en las leyendas', { fam: 4, hin: 3 }, 'Le dijiste al DT que el quinto lo pateás vos. Se rió. Vos no.']
  ],
  FRASES: ['“Te estudié. Sé dónde vas.”', '“Ya tenés la cara del que la erra.”', '“Dale tranquilo, total la tira tu mamá en el grupo.”', '“¿Vos también? Uh, qué lástima.”', '“Mirá que la pelota está desinflada.”', '“A tu compañero le dije lo mismo.”', '“Acá, al medio. No te vas a animar.”', '“Con esa carrera la mandás al estacionamiento.”'],
  /* Lo que podés hacer antes de patear: f(P, x) toca los datos de la jugada (x) y devuelve lo que se cuenta */
  ANTES: [
    { t: 'Ni lo miro', d: 'Pelota, aire y cabeza', f: (P, x) => { x.q += .04; x.calma *= 1.06; return 'Le hablaste a la pelota. Ella te entiende.'; } },
    { t: 'Le señalo un palo', d: 'Capaz que te cree', f: (P, x) => { const der = chance(.5), cree = chance(.66); x.v = der === cree ? 'der' : 'izq'; return `Le marcaste la ${der ? 'derecha' : 'izquierda'} con el dedo. Tragó saliva. ¿Se la habrá creído?`; } },
    { t: 'Le contesto', d: 'Si te sale bien, lo ponés nervioso', f: (P, x) => { if (chance(clamp(.3 + S.b.cab / 180, .2, .85))) { x.kS = Math.max(.05, x.kS - .22); ENTRE.fx(P, { hin: 2 }); return '“Vos fijate que la red no tenga agujeros.” Se quedó pensando.'; } x.q -= .07; x.calma *= .92; return 'Quisiste ser ingenioso y te salió: “Vos… también”. Te tiemblan un poco las piernas.'; } }
  ],
  /* Lo del arquero antes de que pateen ellos. El lado es + hacia tu izquierda en la pantalla */
  ARQ: [
    { t: 'Le señalo un palo', d: 'Suele ir al otro', f: (P, x) => { const iz = chance(.5); x.lado = iz ? -1 : 1; return `Le regalaste la ${iz ? 'izquierda' : 'derecha'}. Casi todos desconfían y van para el otro lado.`; } },
    { t: 'Le hablo', d: 'Puede achicarse. O agrandarse', f: (P, x) => { if (chance(clamp(.32 + S.b.cab / 190, .2, .8))) { x.d = Math.max(.05, x.d - .3); x.q = Math.min(.97, x.q + .06); return '“Tu viejo te está mirando, ¿no?” Se le fue el color de la cara.'; } x.d = Math.min(.98, x.d + .1); return 'Te contestó con un pico de botín en el pasto. Este no se achica.'; } },
    { t: 'Bailo sobre la línea', d: 'Alguno la tira a cualquier lado', f: (P, x) => { x.fu += .13; return 'Movés los brazos como un lavarropas suelto. El árbitro te mira raro.'; } },
    { t: 'Leo el papelito de la media', d: 'Cacho, el utilero, los estudió', una: 1, f: (P, x) => { const iz = chance(.5); x.lado = iz ? 1 : -1; return `Dice: “fuerte a la ${iz ? 'izquierda' : 'derecha'}”. Abajo dice: “yerba, pan, lavandina”.`; } }
  ],
  /* Quiénes patean: los mejores de cada plantel, sin arqueros. El quinto y el primero son los de más confianza */
  lista(P, e) { let L = []; try { L = e.i < 0 ? SELE.cracks(e.nm, P.m.sub).map(x => x[0]) : squad(e.i) || []; } catch { } const q = L.filter(p => p[1] > 0).slice().sort((a, b) => b[3] + b[1] * 3 - a[3] - a[1] * 3).slice(0, 10).map(p => RIV.ape(p[0])), o = [...new Set(q)]; while (o.length < 10) o.push('El ' + [9, 10, 7, 8, 11, 5, 6, 3, 4, 2][o.length]); return [o[1], o[2], o[3], o[4], o[0], ...o.slice(5)]; },
  /* Chance de que la meta uno que no manejás */
  meta: (P, t, e) => clamp(.76 + (P.E[e ? 1 - P.mio : P.mio].str - P.E[e ? P.mio : 1 - P.mio].str) / 160 + (e ? 0 : t.mor) - (Math.min(t.k[0].length, t.k[1].length) > 4 ? .04 : 0), .52, .9),
  queda: x => ({ r: x, ok: x === 'gol' ? 1 : 0 }),
  /* Todo el recorrido. u: { li, p3() , jug(kind, extra), auto(), di(texto, clase) }. Deja el resultado en P.pen */
  async juega(P, u) {
    const M = this.M, arq = S.me.pos === 'ARQ', t = P.tan = M.nueva(chance(.5) ? 0 : 1, arq ? 11 : 5), li = u.li; t.nom = [this.lista(P, P.Y), this.lista(P, P.R)]; t.usa = {};
    const tira = document.createElement('div'); tira.className = 'tnd'; t.pinta = () => { const f = e => { const n = Math.max(5, t.k[0].length, t.k[1].length), de = Math.max(0, n - 5), E = e ? P.R : P.Y, va = M.gana(t) < 0 && M.turno(t) === e && !t.fin; return `<div class="${va ? 'va' : ''}"><i style="background:${colK(E.k).a}"></i><span>${esc(E.nm)}</span><b>${Array.from({ length: 5 }, (_, i) => { const v = t.k[e][de + i]; return `<u class="${v === undefined ? de + i === t.k[e].length && va ? 'y' : '' : v ? 'g' : 'n'}"></u>`; }).join('')}</b><em class="num">${M.goles(t, e)}</em></div>`; }; tira.innerHTML = f(0) + f(1); tira.setAttribute('aria-label', `Penales: ${P.Y.nm} ${M.goles(t, 0)}, ${P.R.nm} ${M.goles(t, 1)}`); }; t.pinta(); li.append(tira);
    try {
      if (!u.auto()) { const L = arq ? this.ORDA : this.ORD, i = await this.mitad(P, u, L); const o = L[i] || L[0]; t.yo = o[0]; ENTRE.fx(P, o[3]); if (t.yo === 8 && S.con?.pen && !P.m.sel) ENTRE.fx(P, { dt: -4 }); u.di(o[4], 'y'); }
      while (M.gana(t) < 0 && u.vivo()) {
        const e = M.turno(t), n = t.k[e].length, si = M.si(t, 1), no = M.si(t, 0), yo = !e && n + 1 === t.yo; let ok;
        if (u.auto()) ok = yo ? chance(.5 + .32 * specJugada(P, 'penal').q) : e && arq ? !chance(.1 + .25 * specJugada(P, 'penalAtaja').q) : chance(this.meta(P, t, e)); else if (yo) ok = await this.mio(P, t, u, si, no); else if (e && arq) ok = await this.atajo(P, t, u, si, no); else ok = await this.otro(P, t, u, e, n, si, no);
        ok = ok ? 1 : 0; t.k[e].push(ok); if (yo) { t.mios.push(ok); t.mor += ok ? n === 0 ? .06 : .03 : -.05; if (M.gana(t) >= 0) t.def = 1; } if (e && arq && !ok) { t.ataj++; if (M.gana(t) === 0) t.def = 1; } t.pinta();
      }
      const g = M.gana(t); t.fin = 1; t.pinta(); t.g = g; const a = M.goles(t, 0), b = M.goles(t, 1); P.pen = P.mio ? [b, a] : [a, b]; P.tp = !!(t.mios[0] || t.ataj > 1); if (!u.vivo()) return; this.cuenta(P, t, u); if (!u.auto()) await this.final(P, t, u);
    } finally { tira.remove(); }
  },
  /* Lo que queda escrito en el relato */
  cuenta(P, t, u) { const f = e => t.k[e].map((v, i) => `${e === 0 && i + 1 === t.yo ? S.me.ape : t.nom[e][i % 10]} ${v ? '✓' : '✗'}`).join(', '); u.di(`${P.Y.nm}: ${f(0)}.`); u.di(`${P.R.nm}: ${f(1)}.`); if (t.mios.length) u.di(t.mios[0] ? t.def ? `¡${S.me.ape} metió el que valía el partido!` : `${S.me.ape} la metió cuando quemaba.` : t.def ? `Se la sacaron a ${S.me.ape}. Era la última.` : `${S.me.ape} no pudo.`, t.mios[0] ? 'g' : 'y r'); if (t.ataj) u.di(t.ataj > 1 ? `¡${S.me.ape} no dejó pasar ${t.ataj} penales!` : `${S.me.ape} se quedó con uno.`, 'g'); },
  /* Lo que está en juego en este penal */
  juego(P, t, e, si, no) { const a = e ? 1 : 0, b = 1 - a; return si === a && no === b ? 'Este define todo' : e ? si === 1 ? 'Si la meten, se termina' : no === 0 ? 'Si la erra, ¡ganamos!' : '' : si === 0 ? 'Si entra, ¡ganamos!' : no === 1 ? 'Si no entra, se termina' : ''; },

  /* ---------- tu penal y los que atajás ---------- */
  async mio(P, t, u, si, no) {
    const x = { ...specJugada(P, 'penal'), ...this.base(P), v: ['quieto', 'izq', 'der'][ri(0, 2)] }, j = this.juego(P, t, 0, si, no); if (no === 1) { x.calma *= lerp(.9, 1, S.b.cab / 100); x.q -= .03; } x.q = clamp(x.q, .05, .98); x.tanda = si === 0 ? 2 : 1; x.min = ''; x.cart = `Tu penal, el ${t.k[0].length + 1}°`;
    await this.antes(P, t, u, { t: j || 'Te toca', s: `${pick(this.FRASES)}`, q: 'El arquero', L: shuffle(this.ANTES), x, cam: 'mio' }); if (u.auto()) return chance(.5 + x.q * .32); const r = await u.jug('penal', x); return r.r === 'gol';
  },
  async atajo(P, t, u, si, no) {
    const x = { ...specJugada(P, 'penalAtaja'), ...this.base(P), fu: .07 }, n = t.k[1].length, nom = t.nom[1][n % 10], j = this.juego(P, t, 1, si, no); x.d = clamp(x.d + .08, .05, .98); x.tanda = no === 0 ? 2 : 1; x.cart = `Patea ${nom}`;
    if (n === 0 || n === 2 || j) await this.antes(P, t, u, { t: j || (n ? 'Otra vez vos y la pelota' : 'El arco es tuyo'), s: `Viene ${nom}. ${pick(['Acomoda la pelota dos veces.', 'No te mira.', 'Te mira demasiado.', 'Se seca las manos en el short.', 'Respira como si subiera una escalera.'])}`, L: shuffle(this.ARQ.filter(o => !o.una || !t.usa[o.t])).slice(0, 3), x, cam: 'arq' });
    if (u.auto()) return !chance(.1 + x.q * .25); const r = await u.jug('penalAtaja', x); return r.r !== 'ataja';
  },
  base: () => ({ arr: 58, viento: null }),
  /* La caminata: vos hacia la pelota (o el rival hacia la suya) mientras elegís qué hacer */
  async antes(P, t, u, o) {
    const p3 = u.p3(), ap = i => { const a = o.L[i]; t.usa[a.t] = 1; return a.f(P, o.x); }; if (u.auto()) return;
    const cab = `<h3>${o.t}</h3><p>${o.q ? `${o.q}: ` : ''}${esc(o.s)}</p>`, bs = (c, k) => o.L.map((a, i) => `<button class="${c}" data-i="${i}"><span>${a.t}<em>${a.d}</em></span></button>`).join('');
    if (!p3) return this.plano(`<h2>${o.t}</h2><p class="x">${o.q ? `${o.q}: ` : ''}${esc(o.s)}</p>`, bs('op'), ap);
    const est = this.limpia(p3), arq = o.cam === 'arq', c = this.cam(), K = arq ? this.quien(p3, 1, t.k[1].length, P, t) : p3.yo, G = arq ? this.miArq(p3) : p3.R[0], ot = (arq ? p3.R : p3.Y).filter(m => m !== K && m.i), pr = () => c.aspect < .9; this.pon(K, 0, 26, Math.PI); this.pon(G, 0, .6, 0); G.hace('lista'); ot.slice(0, 9).forEach((m, i) => { this.pon(m, (i - 4) * .7, 50.5, Math.PI); m.hace('abrazo'); }); p3.pelotaEn(0, 11, .11, .01, [0, 0, 0]); p3.bal.visible = true; est.alienta(.22); SND.da?.('bombos', { g: .3 });
    let sel = -1, V = null; V = { escena: p3.escena, cam: c, dura: 60, html: `<div></div><div></div><div class="var-o">${cab}${bs('bt')}</div>`, paso: (d, s, txt) => {
      if (u.auto()) { V.dura = 0; return; } if (!txt.dataset.ya) { txt.dataset.ya = 1; txt.classList.add('var', 'les', 'pnl'); txt.addEventListener('click', () => { if (sel >= 0) V.dura = 0; }); $$('[data-i]', txt).forEach(b => b.onclick = e => { e.stopPropagation(); if (sel >= 0) return; sel = +b.dataset.i; vib(15); SND.tick?.(); $('.var-o', txt).innerHTML = `<p>${esc(ap(sel))}</p>`; V.dura = V.t() + 3.2; txt.classList.add('lista'); }); }
      const y = Math.max(12.6, 26 - s * 1.75); if (K.y > 12.62) K.lleva(.3, y, d); else { K.lleva(.3, 12.6, d, [0, 0]); K.hace('posa', { w: 0 }); } K.paso(d); G.paso(d); for (const m of ot.slice(0, 9)) m.paso(d);
      const v = pr(); this.fov(c, 34, 46); if (arq) { c.position.set(v ? .55 : 1, 1.95, -1.35); c.lookAt(v ? .15 : .3, v ? .35 : 1.1, 12); } else { const q = Math.min(1, s / 7); c.position.set(lerp(-1.5, -1.9, q), 1.35, K.y - lerp(4.2, 3, q) * (v ? 1.15 : 1)); c.lookAt(v ? .65 : .7, v ? .82 : 1.15, K.y + 2); }
      est.foco(0, arq ? 9 : K.y, 14); est.paso(d, c); if (p3.bs) p3.bs.visible = false;
    } }; await CERE.corre(u.li, V, 1e9); if (sel < 0 && !u.auto()) ap(0); this.limpia(p3);
  },
  /* Lo mismo sin 3D, con una pantalla común */
  plano: (cab, bs, ap) => new Promise(r => { espera(`${cab}<div class="lis">${bs}</div>`, (d, f) => $$('[data-i]', d).forEach(b => b.onclick = () => { const i = +b.dataset.i, x = ap(i); d.innerHTML = `<p class="x">${esc(x)}</p><button class="bt pri gde" id="ok">Seguir</button>`; $('#ok', d).onclick = () => f(i); }), 'sit').then(r); }),

  /* ---------- las escenas ---------- */
  cam: () => new T.PerspectiveCamera(36, 1, .05, 1200),
  fov(c, h, v) { const f = c.aspect < .9 ? v : h; if (c.fov !== f) { c.fov = f; c.updateProjectionMatrix(); } },
  limpia(p3) { TRAPO.limpia(p3); for (const m of [...p3.Y, ...p3.R]) { m.raiz.visible = false; m.ac = null; m.v = 0; m.lean = 0; m.at3 = 0; m.raiz.scale.setScalar(m.esc); m.pos(0, 52); } p3.bal.visible = false; p3.bal.scale.setScalar(1); p3.est.bola = null; p3.est.lento = 1; p3.est.redes[0].quieta(); return p3.est; },
  pon(m, x, y, r) { m.raiz.visible = true; m.ac = null; m.v = 0; m.pos(x, y); m.rum = m.rq = r; },
  miArq: p3 => p3.Y[0],
  /* El muñeco de cada pateador. Si el nombre es el de la figura de ellos, patea la figura */
  quien(p3, e, n, P, t) { const L = [9, 10, 7, 6, 5, 8, 2, 3, 1, 4], T = e ? p3.R : p3.Y; if (e && p3.figR && P.fig && t.nom[1][n % 10] === P.fig.nom) return p3.figR; const q = L.map(i => T[i]).filter(m => m !== p3.yo && !(e && m === p3.figR)); return q[n % q.length]; },
  /* Los dos equipos en la mitad de la cancha y el DT que pregunta quién patea */
  async mitad(P, u, L) {
    const t = P.tan, p3 = u.p3(), pr = `${esc(nomPartido(P.m))}. ${t.prim ? 'Empiezan ellos' : 'Empezamos nosotros'}`, bs = c => L.map((o, i) => `<button class="${c}" data-i="${i}"><span>${o[1]}<em>${o[2]}</em></span></button>`).join(''); if (!p3) { let k = 0; await this.plano(`<h2>¡Penales!</h2><p class="x">El DT arma la lista en un papel mojado. ${pr}.</p>`, bs('op'), i => { k = i; return L[i][4]; }); return k; }
    const est = this.limpia(p3), c = this.cam(), A = [...p3.Y], B = [...p3.R]; const iy = A.indexOf(p3.yo); A.splice(iy, 1); A.splice(5, 0, p3.yo); A.forEach((m, i) => { this.pon(m, -8.2 + i * .7, 51, Math.PI); m.hace('abrazo', { i: i === 0 ? -1 : i === 10 ? 1 : 0 }); }); B.forEach((m, i) => { this.pon(m, 1.4 + i * .7, 51, Math.PI); m.hace('abrazo', { i: i === 0 ? -1 : i === 10 ? 1 : 0 }); }); est.alienta(.45); SND.da?.('canto', { g: .4 }); let sel = -1, V;
    V = { escena: p3.escena, cam: c, dura: 90, html: `<div></div><div class="var-r pnt"><h2>¡Penales!</h2><p>${pr}</p></div><div class="var-o"><p>El DT arma la lista. ¿Cuándo pateás?</p>${bs('bt')}</div>`, paso: (d, s, txt) => {
      if (u.auto()) { V.dura = 0; return; } if (!txt.dataset.ya) { txt.dataset.ya = 1; txt.classList.add('var', 'les', 'pnl', 'mit'); txt.addEventListener('click', () => { if (sel >= 0) V.dura = 0; }); $$('[data-i]', txt).forEach(b => b.onclick = e => { e.stopPropagation(); if (sel >= 0) return; sel = +b.dataset.i; vib(15); SND.tick?.(); $('.var-o', txt).innerHTML = `<p>${esc(L[sel][4])}</p>`; V.dura = V.t() + 2.6; txt.classList.add('lista'); }); }
      if (s > .3) txt.classList.add('ya'); for (const m of [...A, ...B]) m.paso(d); const q = Math.min(1, s / 6), e = q * q * (3 - 2 * q), v = c.aspect < .9; this.fov(c, 34, 48); c.position.set(lerp(3.5, p3.yo.x + .7, e), lerp(2.6, 1.6, e), lerp(39, 51 - (v ? 5.4 : 4.6), e)); c.lookAt(lerp(-.6, p3.yo.x + .05, e), lerp(1.1, v ? .85 : 1, e), 51); est.foco(lerp(0, p3.yo.x, e), 51, 13); est.paso(d, c); if (p3.bs) p3.bs.visible = false;
    } }; await CERE.corre(u.li, V, 1e9); this.limpia(p3); return Math.max(0, sel);
  },
  /* Un penal que mirás de afuera. Devuelve 1 si entró */
  async otro(P, t, u, e, n, si, no) {
    const p3 = u.p3(), ok = chance(this.meta(P, t, e)), r = ok ? 'gol' : wpick([['atajado', 6], ['afuera', 2.6], ['palo', 1.6]], x => x[1])[0], nom = t.nom[e][n % 10], j = this.juego(P, t, e, si, no), bien = e ? !ok : ok;
    const D = { gol: e ? ['Adentro', 'Gol de ellos'] : ['¡Adentro!', '¡Golazo de penal!'], atajado: e ? [`¡La sacó ${pick(['nuestro arquero', 'el nuestro'])}!`, '¡La atajó!'] : ['La atajó', 'Se la sacaron'], afuera: ['¡Afuera!', 'A la tribuna'], palo: ['¡Palo!', '¡Al palo!'] }[r], fin = pick(D);
    if (!p3) { const d = document.createElement('div'); d.className = 'cere var les pnl p2d ya'; d.innerHTML = `<div></div><div class="var-r pnt"><h2>${fin}</h2><p>${esc(nom)}${j ? ' · ' + j : ''}</p></div><div></div>`; u.li.append(d); this.suena(r, bien); await new Promise(f => { const h = setTimeout(f, 1500); d.onclick = () => { clearTimeout(h); f(); }; }); d.remove(); return ok; }
    const est = this.limpia(p3), c = this.cam(), K = this.quien(p3, e, n, P, t), G = e ? this.miArq(p3) : p3.R[0], zu = K.o.zur ? -1 : 1, F = this.tiro(r, p3), dl = Math.hypot(F.tx, 11), ux = F.tx / dl, uy = -11 / dl, en = (vx, vy, at, la) => [-vx * at + vy * la, 11 - vy * at - vx * la], I = en(0, -1, 3.4, 1.5 * zu), Sx = en(ux, uy, .39, .27 * zu), t0 = rnd(.9, 1.5), tk = t0 + 1.34, cs = (n * 2 + e) % 3, gt = pick([0, 0, 1]), fe = pick([8, 8, 2, 3]), co3 = rnd(.55, .85); this.pon(K, I[0], I[1], Math.PI); K.mira(0, 0, 1); K.hace('posa', { w: 0 }); this.pon(G, 0, .3, 0); G.hace('lista'); p3.bal.visible = true; est.alienta(.25);
    let kk = 0, vo = 0, re = 0, P2 = null, w = [0, 0, 0], V, b = { x: 0, y: 11, z: .11 }; const g = F.g, tr = F.t, m2 = d => { const f = tk - V.t(); return f; };
    V = { escena: p3.escena, cam: c, dura: tk + tr + 2.1, html: `<div></div><div class="var-r pnt"><h2>${fin}</h2></div><div class="pnq"><b>${esc(nom)}</b>${j ? `<span>${j}</span>` : ''}</div>`, paso: (d, s, txt) => {
      if (u.auto()) { V.dura = 0; return; } if (!txt.dataset.ya) { txt.dataset.ya = 1; txt.classList.add('var', 'les', 'pnl', 'mir'); } const f = tk - s, v = s - tk;
      /* el que patea */
      if (f > 0) { const q = clamp(1 - (f - .19) / 1.15, 0, 1), z = q * q * (2.1 - 1.1 * q); if (q > 0) { if (K.ac?.n === 'posa') K.ac = null; K.lleva(lerp(I[0], Sx[0], z), lerp(I[1], Sx[1], z), d, f < .42 ? [Sx[0] + ux * 9, Sx[1] + uy * 9] : null); } if (f < GOLPE.D * GOLPE.C) { const nu = K.ac?.n !== 'patear'; K.hace('patear', { d: GOLPE.D, f: .85, g: gt }); if (nu) K.ac.t = GOLPE.D * GOLPE.C - f; } }
      else if (v < .55) { const q = clamp(v / .55, 0, 1), a = .62 * q * (2 - q); K.lleva(Sx[0] + ux * a, Sx[1] + uy * a, d, [Sx[0] + ux * 9, Sx[1] + uy * 9]); }
      else if (v > tr + .25) { if (ok) { /* corre unos pasos con el puño arriba y después cada uno lo grita a su manera, de cara a la cámara */ const z = v - tr - .25; if (z < co3) { K.lleva(K.x + 1.5 * d * zu, K.y + 3.1 * d, d); K.hace('festejo', { w: 9 }); } else { K.lleva(K.x, K.y, d, [c.position.x, c.position.z]); K.hace('festejo', { w: fe }); } } else { K.lleva(K.x, K.y, d, [0, 0]); K.hace('lamento', { w: n % 2 }); } }
      if (f <= 0 && !kk) { kk = 1; SND.kick(.8); est.alienta(.5); } K.paso(d); if (Math.abs(f) < .17) { const wr = clamp(1 - Math.abs(f) / .17, 0, 1); GOLPE.apoya(K, { x: 0, y: 11, z: .11 }, ux, uy, gt, clamp(1 - Math.abs(f) / .1, 0, 1) * .95, wr * wr * (3 - 2 * wr), zu, f < 0 ? Math.min(.5, -f * 9) : -Math.min(.5, f * 7)); }
      /* el arquero */
      if (v > .02 && v < tr + .6) { const q = clamp((v - .02) / Math.max(.2, g.f.t - .06), 0, 1); G.lleva(lerp(0, g.x, q), lerp(.3, .5, q), d, [lerp(0, g.x, q), 9]); if (!vo) { vo = 1; G.hace('volar', { lado: g.s, inc: g.inc, alto: g.alto, d: Math.max(.24, g.f.t - .04) }); } } else if (v > tr + .9) { if (ok && G.ac?.n === 'volar') { G.hace('lamento', { w: 1 }); } else if (!ok && r === 'atajado' && G.ac?.n === 'volar') G.hace('festejo', { w: 8, re: 1 }); } G.paso(d);
      /* la pelota */
      if (v >= 0) { const q = re && P2 ? FIS.en(P2, v - tr) : FIS.en(F.P, v); b = { x: q[1], y: q[2], z: q[3] }; w = [q[5], q[6], q[7]]; est.bola = [b.x, Math.max(.11, b.z), b.y]; } p3.pelotaEn(b.x, b.y, b.z, d, v >= 0 ? w : [0, 0, 0]);
      if (v >= tr && !re) { re = 1; txt.classList.add('ya', bien ? 'si' : 'no'); if (r === 'atajado') { const s1 = Math.sign(b.x) || 1; P2 = FIS.rebote({ x: b.x, y: Math.max(.45, b.y), z: b.z }, i => [s1 * FIS.az(2.5, 6), FIS.az(2.5, 6) + i, FIS.az(1, 4)], this.piso(p3)).P; } this.suena(r, bien); const loc = P.mio === 0; est.alienta(bien === loc ? 1 : .2); if (bien && loc) est.fiesta?.(1); vib(bien ? 40 : 90); t.k[e].push(ok ? 1 : 0); t.pinta(); t.k[e].pop(); }
      const ve = c.aspect < .9, z = clamp(v / 1.2, 0, 1), cz = z * z * (3 - 2 * z); this.fov(c, 34, 50); if (cs === 0) { c.position.set(.95 * zu, 1.9, lerp(21.5, 19, clamp(s / tk, 0, 1))); c.lookAt(lerp(-.35 * zu, 0, cz), ve ? .7 : 1, 4); } else if (cs === 1) { c.position.set(-2.3 * zu, 1.05, lerp(19.4, 17.4, clamp(s / tk, 0, 1))); c.lookAt(lerp(-.2 * zu, 0, cz), ve ? .75 : 1.15, 3); } else { c.position.set(-.6 * zu, 5.4, lerp(25, 23, clamp(s / tk, 0, 1))); c.lookAt(0, ve ? .2 : .6, 4); }
      est.foco(0, 6, 13); est.paso(d, c); if (p3.bs) { p3.bs.visible = true; p3.bs.position.set(b.x, .016, b.y); }
    } }; await CERE.corre(u.li, V, .7); this.limpia(p3); return ok;
  },
  suena(r, bien) { if (r === 'atajado') SND.manos(); else if (r === 'palo') SND.palo(); else if (r === 'gol') SND.red(); if (bien) SND.aplauso(1); else SND.uh(); },
  piso(p3) { return { muro: -9.2, alto: 2.5, roza: p3.est.clima === 'nieve' ? 2.7 : 2.2 }; },
  /* Arma la trayectoria que termina en r y la volada del arquero que corresponde */
  tiro(r, p3) {
    const o = this.piso(p3), az = FIS.az; let F = null, tx, tz; for (let i = 0; i < 12; i++) { const s = Math.random() < .5 ? -1 : 1; [tx, tz] = r === 'gol' ? [s * az(1.7, 3.2), az(.25, 1.9)] : r === 'atajado' ? [s * az(1, 2.5), az(.3, 1.5)] : r === 'palo' ? [s * az(3.6, 3.74), az(.4, 1.8)] : Math.random() < .5 ? [s * az(4.1, 5), az(.3, 2)] : [s * az(.5, 3), az(3, 4.2)]; F = FIS.hacia({ x: 0, y: 11, z: .11 }, { x: tx, y: 0, z: tz }, az(.44, .54), [0, az(-12, 12), 0], o); if (r === 'atajado' ? F.fin : F.fin?.r === r) break; }
    let t = F.fin?.t ?? .5, x = tx, z = tz; if (r === 'atajado') for (const q of F.P) if (q[2] <= .55) { t = q[0]; x = q[1]; z = q[3]; break; } const mal = r !== 'atajado' && Math.random() < .6, X = r === 'atajado' ? x : mal ? -Math.sign(tx) * az(1.4, 2.4) : clamp(tx * .72, -2.4, 2.4), Z = clamp(r === 'atajado' ? z : az(.4, 1.3), .15, 2.4), s = Math.sign(X) || 1, inc = Math.acos(clamp((Z - .15) / 2.15, .12, .93)), lat = Math.sin(inc) * 2.05; return { P: F.P, t, tx, tz, g: { f: { t }, s, inc, alto: .12, x: X - s * lat } };
  },
  /* Los que ganaron corren todos juntos y los otros se quedan en la mitad */
  async final(P, t, u) {
    const p3 = u.p3(), gan = t.g === 0, n = P.pen, tit = gan ? '¡Ganamos por penales!' : 'Perdimos por penales', det = `${P.E[0].nm} ${n[0]} - ${n[1]} ${P.E[1].nm}`, yo = t.def && gan ? 'Y lo definiste vos.' : t.def ? 'Vas a soñar un tiempo con ese penal.' : ''; gan ? SND.gol() : SND.lamento(); if (!p3) return;
    const est = this.limpia(p3), c = this.cam(), A = gan ? p3.Y : p3.R, B = gan ? p3.R : p3.Y, H = gan ? t.def || S.me.pos !== 'ARQ' && t.mios[0] ? p3.yo : p3.Y[0] : p3.R[0], loc = gan === (P.mio === 0); this.pon(H, 0, 13, 0); A.filter(m => m !== H).forEach((m, i) => { this.pon(m, (i - 4.5) * 1.1, 29 + (i * 7 % 5) * .7, Math.PI); }); B.forEach((m, i) => { this.pon(m, (i - 5) * 1.3 + (gan ? 7 : 0), 45 + (i * 5 % 3), Math.PI); m.hace('lamento', { w: i % 2 }); }); est.alienta(loc ? 1 : .35); if (loc) { est.fiesta?.(1); est.papelitos(0, 16, 6); } vib(gan ? [60, 50, 60, 50, 220] : 200);
    await CERE.corre(u.li, { escena: p3.escena, cam: c, dura: 7.5, html: `<div></div><div class="var-r pnt"><h2>${tit}</h2><p>${esc(det)}</p>${yo ? `<p>${yo}</p>` : ''}</div><b class="sg">Tocá para seguir</b>`, paso: (d, s, txt) => {
      if (!txt.dataset.ya) { txt.dataset.ya = 1; txt.classList.add('var', 'les', 'pnl', 'mir', gan ? 'si' : 'no'); } if (s > .35) txt.classList.add('ya'); if (gan) { H.hace('festejo', { w: s < 2.2 ? 8 : 2 }); } else H.hace('festejo', { w: 8 }); H.lleva(0, 13, d, [0, 30]);
      A.filter(m => m !== H).forEach((m, i) => { const a = i * .68 + .3, R = i % 2 ? 1.1 : 1.9, X = Math.cos(a) * R, Y = 13.4 + Math.sin(a) * R, dx = X - m.x, dy = Y - m.y, l = Math.hypot(dx, dy), q = Math.min(l, 6.6 * d); if (l > .1) m.lleva(m.x + dx / l * q, m.y + dy / l * q, d); else { m.lleva(X, Y, d, [0, 13]); m.hace('festejo', { w: 2 }); } }); for (const m of [...A, ...B]) m.paso(d);
      const v = c.aspect < .9, q = Math.min(1, s / 5), e = q * q * (3 - 2 * q); this.fov(c, 36, 50); if (gan) { const a = lerp(.5, 1.25, e), R = (v ? 8 : 6.6); c.position.set(Math.sin(a) * R, lerp(1.2, 2.3, e), 13 - Math.cos(a) * R); c.lookAt(0, v ? 1.6 : 1.35, 14.2); } else { const y = p3.yo; c.position.set(y.x + lerp(2.4, 1.3, e), 1.5, y.y - lerp(5.6, 3.8, e) * (v ? 1.15 : 1)); c.lookAt(y.x, v ? .8 : 1.1, y.y + 1); } est.foco(gan ? 0 : p3.yo.x, gan ? 13 : p3.yo.y, 13); est.paso(d, c); if (p3.bs) p3.bs.visible = false;
    } }, 1.6); this.limpia(p3);
  },
  /* Lo que deja en la carrera. Se llama al cerrar el partido */
  cierra(P, o, d) {
    const t = P.tan; if (!t) return; const g = t.mios.reduce((a, b) => a + b, 0), e = t.mios.length - g, w = d > 0, yo = S.me.apo || S.me.ape; suma('hin', clamp(g * 4 - e * (w ? 2 : 7) + t.ataj * 3 + (t.def && w ? 5 : 0), -10, 13)); suma('cab', clamp(g * 4 - e * (w ? 3 : 9) + t.ataj * 2 + (w ? 3 : -2), -12, 12)); suma('fam', clamp(g + t.ataj + (t.def ? 3 : 0), 0, 7));
    if (t.def && w) { logro('tanda' + S.w.y + S.w.wk, `Definiste una tanda de penales contra ${P.R.nm}`); postear('PotreroTV', S.me.pos === 'ARQ' && t.ataj ? `${yo} se quedó con el último penal. Le están lavando los guantes en un altar.` : `El último penal, el que valía todo, y ${yo} la mandó a guardar. Sangre de heladera.`); } else if (e && !w) postear('LaVozDelTablon', pick([`Fuerza ${yo}. Los penales los erra el que los patea.`, `${yo} erró el penal y yo también, desde el sillón.`])); else if (t.ataj > 1) postear('PotreroTV', `${t.ataj} penales sacó ${yo} en la tanda. ${t.ataj}.`); if (t.ataj >= 3) logro('tandaA', `${t.ataj} penales atajados en una tanda`);
    if (t.mios.length || t.ataj) o.x.push(t.mios.length ? g ? 'Metiste tu penal en la tanda.' : 'Erraste tu penal en la tanda.' : `Sacaste ${t.ataj} ${t.ataj === 1 ? 'penal' : 'penales'} en la tanda.`);
  }
};
