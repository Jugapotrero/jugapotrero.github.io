/* Las lesiones: te golpeás en una jugada o te lo dicen después del partido, el médico da un plazo y elegís cómo recuperarte.
   Cada semana hay rehabilitación jugable (js/rehab.js): si la hacés bien volvés antes y con menos riesgo. S.me.les son las semanas que faltan; S.les, el detalle;
   S.recai, el riesgo de recaída en las semanas siguientes a la vuelta */
const LES = {
  /* n nombre · sem plazo · w cada cuánto · z zona, para la recaída · ej ejercicios · gk y nk: solo arqueros o solo jugadores de campo · x lo que dice el médico */
  L: {
    contractura: { n: 'Contractura', sem: [1, 1], w: 4, z: 'el muslo', ej: ['fuerza', 'trote'], x: 'Es una contractura. El músculo se cerró como kiosco en feriado.' },
    esguince: { n: 'Esguince de tobillo', sem: [1, 3], w: 4, z: 'el tobillo', ej: ['equilibrio', 'trote'], x: 'Esguince. Tenés el tobillo como una berenjena, pero de las buenas.' },
    desgarro: { n: 'Desgarro en el isquiotibial', sem: [2, 4], w: 4, z: 'el isquio', ej: ['fuerza', 'trote'], x: 'Hay desgarro. Es ese pinchazo que sentiste cuando pensaste “uy, no”.' },
    gemelo: { n: 'Desgarro en el gemelo', sem: [2, 3], w: 2.5, z: 'el gemelo', ej: ['fuerza', 'equilibrio', 'trote'], x: 'El gemelo se rompió un poco. El otro gemelo está bien y manda saludos.' },
    dedo: { n: 'Dedo fracturado', sem: [2, 4], w: 3, z: 'la mano', gk: 1, ej: ['equilibrio', 'trote'], x: 'Te fracturaste un dedo. Por suerte es el que menos usás para firmar.' },
    ligamento: { n: 'Ligamento de la rodilla', sem: [4, 6], w: 1.3, z: 'la rodilla', ej: ['equilibrio', 'fuerza', 'trote'], x: 'Ligamento interno. Ni para festejar ni para llorar: para hacer los deberes.' },
    pie: { n: 'Fisura en el pie', sem: [4, 7], w: 1, z: 'el pie', nk: 1, ej: ['equilibrio', 'fuerza', 'trote'], x: 'Hay una fisura chiquita. El hueso no entiende de fechas.' },
    menisco: { n: 'Rotura de menisco', sem: [6, 9], w: .7, z: 'la rodilla', ej: ['fuerza', 'equilibrio', 'trote'], x: 'Se rompió el menisco. Hay que operar. La operación es corta y la espera, no.' },
    cruzados: { n: 'Ligamentos cruzados', sem: [18, 24], w: .16, z: 'la rodilla', ej: ['equilibrio', 'fuerza', 'trote'], x: 'Son los cruzados. El médico se sacó los anteojos antes de decirlo. Es largo, pero se vuelve.' }
  },
  PLAN: { normal: 'Paso a paso', rapido: 'Acelerando', afuera: 'Clínica afuera' },
  t: n => `${n} ${n === 1 ? 'semana' : 'semanas'}`,
  /* El detalle de la lesión actual. Las de carreras viejas o de las historias no lo traen y se completan */
  e() { if (!S.me.les) return S.les || null; return S.les ||= { id: S.me.les > 3 ? 'ligamento' : 'desgarro', tot: S.me.les, av: 0, q: 0, n: 0, plan: 'normal' }; },
  sortea() { const gk = S.me.pos === 'ARQ', r = S.recai && chance(clamp(S.recai.r * 4, .15, .85)) && this.L[S.recai.id] ? S.recai.id === 'cruzados' ? 'ligamento' : S.recai.id : null, id = r || wpick(Object.entries(this.L).filter(([, l]) => gk ? !l.nk : !l.gk), x => x[1].w)[0], [a, b] = this.L[id].sem; return { id, sem: Math.min(26, ri(a, b) + (r ? 1 : 0)), re: r ? 1 : 0 }; },
  /* Las lesiones de las historias: ya vienen explicadas, no hace falta el diagnóstico */
  fija(id, n) { S.me.les = n; S.les = { id, tot: n, av: 0, q: 0, n: 0, plan: 'normal' }; S.recai = null; },
  /* Pasa una semana (o un partido, en los torneos con la Selección). La semana en que te lastimaste no cuenta */
  pasa() { if (S.les?.hoy) { S.les.hoy = 0; return; } if (S.me.les > 0) S.me.les--; },
  pone(L) { S.me.les = L.sem; S.les = { id: L.id, tot: L.sem, av: 0, q: 0, n: 0, plan: 'normal', nuevo: 1, hoy: 1, re: L.re || 0 }; S.recai = null; const yo = S.me.apo || S.me.ape; if (L.sem >= 4) postear('PotreroTV', L.sem > 12 ? `Lo peor: ${yo} se rompió los cruzados. Fuerza.` : `Parte médico: ${this.L[L.id].n.toLowerCase()} para ${yo}. ${this.t(L.sem)} afuera.`); },
  /* Chance de lesionarte al final del partido. La otra mitad del riesgo se reparte entre las jugadas */
  final: P => ((P.ries || 0) + (P.est === 'aspero' ? .006 : 0) + .012 + Math.max(0, 32 - S.b.fis) / 260) * (P.vivo ? .5 : 1) * STAM.fisK(P) + (S.recai?.r || 0) * (P.vivo ? .35 : .8),
  toca(P, kind, r) {
    P.vivo = 1; if (P.lesi || P.ro || P.ent || P.tanda || P.var === 2 || P.min > 88) return null; const co = ['gambeta', 'apila', 'dos', 'quite', 'atajada'].includes(kind) || ['robada', 'falta', 'bloqueado'].includes(r.r);
    return chance((.0015 + (co ? .003 : 0) + (P.est === 'aspero' ? .002 : 0) + Math.max(0, 32 - S.b.fis) / 1400) * STAM.les(P) + (S.recai?.r || 0) * .12) ? this.sortea() : null;
  },
  OP: [['Pido el cambio', 'Levantás la mano. Es lo que diría tu mamá'], ['Sigo rengueando', 'Jugás peor y puede empeorar. O no ser nada'], ['El aerosol mágico', 'Frío, olor a mentol y mucha fe']],
  /* Se anulan, no se sacan de la lista: el reloj del partido la va leyendo por posición y si se corre se saltea goles o el final */
  sale(P) { P.fuera = 1; P.out = P.min; for (const e of P.ev) if (['key', 'sit', 'sale', 'entra'].includes(e.k) && e.t >= P.min) e.k = 'no'; },
  elige(P, L, i) {
    const z = this.L[L.id].z; if (i === 1) { const x = RNG.next(); suma('hin', 3); suma('ves', 2); if (x < .22) return `Era un golpe. ${z[0].toUpperCase() + z.slice(1)} se despertó y seguís como si nada.`; P.bq = (P.bq || 0) - .16; L.sem = x < .62 ? L.sem : Math.min(26, Math.ceil(L.sem * 1.500)); P.lesi = L; return `Seguís en una pierna y media. La tribuna te aplaude y el médico se tapa la cara.`; }
    if (i === 2 && chance(.36)) { suma('fam', 1); return 'El aerosol funcionó. La ciencia no tiene respuestas, el utilero tampoco.'; } P.lesi = L; this.sale(P); return i === 2 ? 'El aerosol te dejó olor a mentol y la misma lesión. Te sacan en camilla.' : `Te agarrás ${z} y pedís el cambio. Salís entre aplausos.`;
  },
  async golpe(P, p3, li, L) {
    SND.pito(1); SND.uh(); vib([80, 60, 220]); let tx = ''; const z = this.L[L.id].z, tit = pick(['Algo sonó', 'Te quedaste en el piso', 'Eso dolió']); if (p3 && T3.listo) await this.escena(P, p3, li, L, tit, i => tx = this.elige(P, L, i));
    else await espera(`<p class="quien">Minuto ${P.min}</p><h2>${tit}</h2><p class="x">Te duele ${z}. El banco te mira.</p><div class="lis">${this.OP.map(([n, d], i) => `<button class="op" data-i="${i}"><span>${n}<em>${d}</em></span></button>`).join('')}</div>`, (d, f) => $$('[data-i]', d).forEach(b => b.onclick = () => { tx = this.elige(P, L, +b.dataset.i); f(); }), 'sit'); return tx || this.elige(P, L, 0);
  },
  /* Vos en el piso, dos compañeros que se acercan y la cámara baja */
  escena(P, p3, li, L, tit, elige) {
    const est = p3.est, c = new T.PerspectiveCamera(34, 1, .05, 1200), yo = p3.yo, todos = [...p3.Y, ...p3.R], X = 3, Y = 24, ami = p3.Y.filter(m => m !== yo && m.i > 2).slice(0, 2), riv = p3.R[4]; est.lento = 1; est.bola = null; est.alienta(.1);
    for (const m of todos) { m.raiz.visible = false; m.ac = null; m.v = 0; m.lean = 0; m.raiz.scale.setScalar(m.esc); } const pon = (m, x, y, r) => { m.raiz.visible = true; m.pos(x, y); m.rum = m.rq = r; }; pon(yo, X, Y, Math.PI * .9); yo.hace("dolor", { re: 1, d: .7 }); ami.forEach((m, i) => pon(m, X - 5 + i * 9, Y - 4 - i, 0)); pon(riv, X + 2.6, Y - 2.4, -.8); riv.hace('lamento', { w: 0 }); p3.bal.visible = true; p3.bal.scale.setScalar(1); p3.bal.position.set(X + 1.6, .12, Y - 1.1); est.foco(X, Y, 12);
    let sel = -1, V0 = null; const html = `<div class="var-c"><b class="cz">+</b><span>${tit}</span><i>${P.min}'</i></div><div></div><div class="var-o"><p>Te duele ${this.L[L.id].z}. ¿Qué hacés?</p>${this.OP.map(([n, d], i) => `<button class="bt" data-i="${i}"><span>${n}<em>${d}</em></span></button>`).join('')}</div>`;
    V0 = { escena: p3.escena, cam: c, dura: 90, html, paso: (d, t, txt) => {
      if (!txt.dataset.ya) { txt.dataset.ya = 1; txt.classList.add('var', 'les'); txt.addEventListener('click', () => { if (sel >= 0) V0.dura = 0; }); $$('[data-i]', txt).forEach(b => b.onclick = e => { e.stopPropagation(); if (sel >= 0) return; sel = +b.dataset.i; vib(15); const x = elige(sel); V0.dura = V0.t() + 4.500; $('.var-o', txt).innerHTML = `<p>${esc(x)}</p>`; txt.classList.add('lista'); if (!P.fuera) { yo.hace('posa', { w: 0, re: 1 }); est.alienta(.8); SND.aplauso(1); } else SND.aplauso(.6); }); }
      const u = Math.min(1, t / 3), e = u * u * (3 - 2 * u), ve = c.aspect < .9, a = .5 + t * .05, R = ve ? 7.400 : 5.200, h = sel >= 0 && !P.fuera ? .45 : 0; c.position.set(X - .25 + Math.sin(a) * R, lerp(3.400, 1.700, e), Y + .9 + Math.cos(a) * R); c.lookAt(X - .25, (ve ? -.15 : .3) + h, Y + .8);
      ami.forEach((m, i) => { const x = X - 1.300 + i * 2.700, y = Y + .1 - i * .7, dx = x - m.x, dy = y - m.y, l = Math.hypot(dx, dy), q = Math.min(l, 2.700 * d); if (l > .06) m.lleva(m.x + dx / l * q, m.y + dy / l * q, d); else { m.lleva(x, y, d, [X, Y]); m.hace('lamento', { w: 1 }); } });
      for (const m of [yo, riv, ...ami]) m.paso(d); if (yo.ac?.n === 'dolor') yo.agarra(); est.paso(d, c); if (p3.bs) p3.bs.visible = false;
    } };
    return CERE.corre(li, V0, 1e9).then(() => { for (const m of todos) { m.raiz.visible = false; m.ac = null; m.v = 0; m.pos(0, 52); } p3.bal.visible = false; });
  },

  /* ---------- la semana ---------- */
  riesgo: r => r > .16 ? ['alto', '#ff7068'] : r > .07 ? ['medio', '#f0c64a'] : ['bajo', '#5fd08a'],
  /* Riesgo de recaída si volvieras ahora: según el plan, qué tan bien hiciste los ejercicios y las semanas que te saltees */
  rec(ante = 0) { const l = this.e(), q = l.n ? l.q / l.n : .35; return clamp({ normal: .05, rapido: .13, afuera: .035 }[l.plan] + ante * .13 + (.5 - q) * .07 + (l.tot > 6 ? .03 : 0), .01, .34); },
  html() {
    if (!S.me.les) return S.recai && S.recai.r > .03 ? `<section><div class="pn lesc"><b>${ico('fis')}Volviendo de la lesión</b><p class="ch">Riesgo de recaída <b style="color:${this.riesgo(S.recai.r)[1]}">${this.riesgo(S.recai.r)[0]}</b>. Baja cada semana.</p></div></section>` : '';
    const l = this.e(), L = this.L[l.id], u = clamp(1 - S.me.les / Math.max(l.tot, S.me.les), .03, 1), r = this.riesgo(this.rec()); return `<section><div class="tit"><h2>${L.n}</h2><span>${this.PLAN[l.plan]}</span></div><div class="pn lesc"><b>${S.me.les === 1 ? 'Última semana' : `Faltan ${this.t(S.me.les)}`}</b><i class="lesb" style="--v:${u}"><b></b></i><p class="ch">${l.n ? `Venís haciendo los ejercicios ${l.q / l.n > .75 ? 'muy bien' : l.q / l.n > .45 ? 'bien' : 'a los ponchazos'}. ` : 'La rehabilitación aparece cuando vivís la semana. '}Riesgo de recaída <b style="color:${r[1]}">${r[0]}</b>.</p></div></section>`;
  },
  /* Se llama al empezar cada semana. mudo: sin pantallas, para cuando se adelanta */
  async semana(mudo) {
    if (S.recai) { S.recai.r *= .58; if (S.recai.r < .008) S.recai = null; } const l = this.e(); if (!l) return; if (!S.me.les) return this.alta(mudo); if (mudo) { l.nuevo = 0; l.q += .35; l.n++; return; }
    V3.fondo('charla'); if (l.nuevo) await this.diagnostico(l); if (!S.me.les) return; await this.rehab(l); if (S.me.les === 1 && misPartidos(S.w.wk).length) await this.antes(l);
  },
  diagnostico(l) {
    const L = this.L[l.id], cst = Math.round(sueldo() * 7 + 400), g = S.me.les > 3, ra = Math.max(1, Math.round(S.me.les * .7)), af = Math.max(1, Math.round(S.me.les * .75)); l.nuevo = 0; const op = [['normal', 'Paso a paso', `${this.t(S.me.les)} y volvés entero`, S.me.les]]; if (S.me.les > 1) op.push(['rapido', 'Apurar la vuelta', `${this.t(ra)}, con riesgo de recaer`, ra]); if (g && S.plata >= cst) op.push(['afuera', 'Clínica de primera', `${this.t(af)} y sin apuro. Sale ${plata(cst)}`, af]);
    return espera(`${conObj('fis', l.re ? 'El médico, otra vez' : 'El médico del plantel', L.n)}<p class="x">${l.re ? 'Es la misma de antes. El médico no dijo nada, pero respiró por la nariz. ' : ''}${L.x}</p><p class="mut">${this.t(S.me.les)} de recuperación. ¿Cómo la encarás?</p><div class="lis">${op.map(([k, n, d]) => `<button class="op" data-k="${k}"><span>${n}<em>${d}</em></span></button>`).join('')}</div>`, (d, f) => $$('[data-k]', d).forEach(b => b.onclick = () => { const o = op.find(x => x[0] === b.dataset.k); l.plan = o[0]; S.me.les = l.tot = o[3]; if (o[0] === 'afuera') { S.plata -= cst; SND.plata(); suma('cab', 3); } if (o[0] === 'rapido') suma('dt', 2); hud(); f(); }), 'sit');
  },
  async rehab(l) {
    if (l.tot > 8 && l.n % 3) { l.n++; l.q += .55; return; } /* en las largas, una sesión jugable cada tres semanas */
    const L = this.L[l.id], fase = clamp(1 - S.me.les / l.tot, 0, 1), ej = L.ej[Math.min(L.ej.length - 1, Math.floor(fase * L.ej.length + (l.n % 2 && L.ej.length > 2 ? .34 : 0)))], E = REHAB.E[ej], va = await espera(`${conObj('descanso', `${L.n} · ${S.me.les === 1 ? 'última semana' : 'faltan ' + this.t(S.me.les)}`, E.n)}<p class="x">${E.d}</p><p class="mut">Si te sale bien, volvés antes y con menos riesgo. Si te pasás de rosca, duele.</p><div class="bots"><button class="bt pri" id="si">Hacer la rehabilitación</button><button class="bt sec" id="no">Hacer lo justo</button></div>`, (d, f) => { $('#si', d).onclick = () => f(true); $('#no', d).onclick = () => f(false); }, '', 1); l.n++; if (!va) { l.q += .35; V3.fondo('charla'); return; }
    const r = await REHAB.juega(ej, fase), pt = Math.round(r.u * 100); l.q += r.u; l.av += r.u >= .35 ? r.u * (l.tot > 8 ? 1.200 : .62) : 0; let t = '', mal = r.dolor >= 3 && chance(.35); if (mal) { S.me.les++; l.tot = Math.max(l.tot, S.me.les); t = `Te pasaste de rosca y ${L.z} se quejó: una semana más.`; } else if (l.av >= 1 && S.me.les > 1) { l.av -= 1; S.me.les--; t = '¡Vas mejor de lo pensado! El kinesiólogo te descuenta una semana.'; SND.ok(); } else if (l.av > .55 && S.me.les > 1) t = 'Otra sesión así y te descuentan una semana.'; if (r.u > .7) suma('cab', 2);
    V3.fondo('charla'); hud(); await espera(`${conObj('descanso', E.n, r.dejo ? 'Te fuiste antes' : pt >= 80 ? '¡Como nuevo!' : pt >= 50 ? 'Muy bien' : pt >= 25 ? 'Vas de a poco' : 'Duele todo')}<div class="punt"><b class="num">${pt}</b><div>de 100<span>${REHAB.dice(ej, r)}</span></div></div>${t ? `<p class="x"><b>${t}</b></p>` : ''}<p>Riesgo de recaída <b style="color:${this.riesgo(this.rec())[1]}">${this.riesgo(this.rec())[0]}</b>. ${S.me.les === 1 ? 'Es la última semana.' : `Faltan ${this.t(S.me.les)}.`}</p><button class="bt pri gde" id="ok">Seguir</button>`, (d, f) => $('#ok', d).onclick = f, 'entr');
  },
  /* La última semana, si hay partido, podés jugarlo igual */
  antes(l) {
    const r = this.rec(1), m = misPartidos(S.w.wk)[0], ri = m.a === S.me.club ? m.b : m.a; return espera(`${conObj('celu', 'El DT', '¿Llegás?')}<p class="x">Jugamos contra ${esc(cn(ri))} y te necesito. El médico dice que esperes una semana. Yo no te dije nada, pero te estoy mirando.</p><p class="mut">Si jugás ahora, el riesgo de recaída es <b style="color:${this.riesgo(r)[1]}">${this.riesgo(r)[0]}</b>. Si esperás, <b style="color:${this.riesgo(this.rec())[1]}">${this.riesgo(this.rec())[0]}</b>.</p><div class="bots"><button class="bt pri" id="no">Espero una semana</button><button class="bt sec" id="si">Juego igual</button></div>`, (d, f) => { $('#no', d).onclick = () => { suma('dt', -1); f(); }; $('#si', d).onclick = () => { S.recai = { r, id: l.id }; S.me.les = 0; S.les = null; S.b.fis = Math.min(S.b.fis, 62); suma('dt', 5); suma('hin', 2); hud(); f(); }; });
  },
  async alta(mudo) {
    const l = S.les, L = this.L[l.id]; S.les = null; if (l.nuevo) return; const r = clamp({ normal: .05, rapido: .13, afuera: .035 }[l.plan] + (.5 - (l.n ? l.q / l.n : .35)) * .07 + (l.tot > 6 ? .03 : 0), .01, .3); S.recai = { r, id: l.id }; if (l.tot >= 6) logro('vuelta' + S.w.y + S.w.wk, `Volviste de una lesión de ${this.t(l.tot)}`); suma('cab', 5); if (mudo) return;
    V3.fondo('charla'); return espera(`${conObj('fis', 'El médico del plantel', 'Tenés el alta')}<p class="x">${pick(['Firmó el papel, te dio la mano y te pidió por favor no verte más.', 'Trotaste, picaste y le pegaste a una pelota. Volviste a ser vos.', 'El kinesiólogo te regaló la banda elástica. Dice que ya es de la familia.'])}</p><p class="mut">${L.n}: superada. Riesgo de recaída <b style="color:${this.riesgo(r)[1]}">${this.riesgo(r)[0]}</b>, y baja cada semana.</p><button class="bt pri gde" id="ok">A jugar</button>`, (d, f) => $('#ok', d).onclick = f);
  }
};
