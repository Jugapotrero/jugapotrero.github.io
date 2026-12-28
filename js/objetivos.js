/* Objetivos de temporada: lo que te pide el club. Uno tuyo, uno de rendimiento y uno del equipo.
   Los que se cuentan (goles, atajadas, partidos) se pagan apenas llegás; los demás se miran a fin de año */
const META = {
  /* Por partido jugado, para un jugador parejo con su equipo */
  TASA: { DEL: { g: .46, a: .08 }, EXT: { g: .25, a: .2 }, ENG: { g: .22, a: .3 }, VOL: { g: .13, a: .22 }, DEF: { q: 1.250 }, ARQ: { at: 2.900 } },
  hay: () => S.obj && S.obj.y === S.w.y && S.obj.club === S.me.club,
  /* Cuándo toca la charla: contrato al día, club nuevo o año nuevo, y que quede temporada por delante */
  falta() { return !this.hay() && S.me.club >= 0 && S.con && S.con.fin >= S.w.y && S.w.wk <= 34; },
  quedan() { let n = 0; for (const c of S.w.comps) for (const z of c.z) if (z.t.includes(S.me.club)) z.wk.forEach((k, r) => { if (k >= S.w.wk && z.fx[r].some(f => f.includes(S.me.club))) n++; }); return Math.max(4, n); },
  /* Tabla que manda para el objetivo del equipo. En Primera se suman los dos torneos */
  tabla(i = S.me.club) {
    const lg = lgOf(i); if (lg === 'lpf') { const A = comp('ap').z[0], C = comp('cl').z[0]; return A.t.map(t => { const x = A.tb[t], y = C.tb[t]; return { i: t, p: (x[1] + y[1]) * 3 + x[2] + y[2], d: x[4] + y[4] - x[5] - y[5], j: x[0] + y[0] }; }).sort((a, b) => b.p - a.p || b.d - a.d); }
    const c = comp(lg), z = c?.z.find(z => z.t.includes(i)); return z ? tabla(z).map(x => ({ i: x.i, p: x.p, d: x.d, j: x.r[0] })) : [];
  },
  puesto(i = S.me.club) { return this.tabla(i).findIndex(x => x.i === i) + 1; },
  equipo() {
    const M = S.me.club, lg = lgOf(M), T = this.tabla(), n = T.length; if (n < 4) return null; const r = T.map(x => x.i).sort((a, b) => S.w.str[b] - S.w.str[a]).indexOf(M) + 1, sube = lg === 'lpf' ? 0 : LG[lg].cf ? (LG[lg].d > 1 ? LG[lg].up || 0 : 0) : 1, baja = !['pa', 'reg'].includes(lg) && (!LG[lg].cf || !!abajoDe(lg));
    if (sube && r <= Math.max(1, Math.min(2, sube))) return { k: 'asc' }; if (baja && r > n * .72) return { k: 'sal' }; return { k: 'top', m: clamp(r + (r > 6 ? 2 : 1), 1, n - 1) };
  },
  /* f: 1 lo que piden; más, si te agrandás; menos, si pedís clemencia */
  arma(f = 1) {
    const p = S.me.pos, T = this.TASA[p], par = { Figura: .95, Titular: .92, Rotación: .78, Promesa: .55 }[S.con.rol] || .8, J = this.quedan() * par * 1.120, /* las copas suman partidos */ u = S.st.c[0], ult = u && u.pj >= 10 ? u : null, me = (k, t) => { const v = ult ? lerp(t, k === 'ga' ? (ult.g + ult.a) / ult.pj : (ult[k] || 0) / ult.pj, .6) : t; return Math.max(k === 'at' ? 8 : 2, Math.round(v * J * 1.050 * f)); }, L = [];
    const uno = { DEL: () => ['g', T.g], EXT: () => ['ga', T.g + T.a], ENG: () => chance(.5) ? ['a', T.a] : ['ga', T.g + T.a], VOL: () => ['ga', T.g + T.a], DEF: () => ['q', T.q], ARQ: () => ['at', T.at] }[p](); L.push({ k: uno[0], m: me(...uno) });
    const dos = J < 6 ? 'nt' : pick(['nt', 'fig', 'pj']); L.push(dos === 'nt' ? { k: 'nt', m: +clamp((ult ? lerp(6.700, prom(ult), .5) : 6.600) * (f > 1 ? 1.025 : f < 1 ? .975 : 1), 6.200, 7.600).toFixed(1) } : dos === 'fig' ? { k: 'fig', m: Math.max(1, Math.round(lerp(.1, ult ? ult.fig / ult.pj : .1, .6) * J * f)) } : { k: 'pj', m: Math.max(4, Math.round(J * .86 * Math.min(f, 1.120))) }); const e = this.equipo(); if (e) L.push(e);
    const s = S.st.t; return { y: S.w.y, club: S.me.club, f, L, b: { g: s.g, a: s.a, at: s.at, q: s.q, pj: s.pj, fig: s.fig || 0 }, pz: Math.round(sueldo() * 4 * (f > 1 ? 2 : f < 1 ? .5 : 1) * clamp(this.quedan() / 28, .3, 1)) };
  },
  txt(o) { const n = o.m; return { g: `Meter ${n} goles`, a: `Dar ${n} asistencias`, ga: `Sumar ${n} entre goles y asistencias`, q: `Hacer ${n} quites`, at: `Atajar ${n} remates`, pj: `Jugar ${n} partidos`, fig: `Sacar 8 o más en ${n} ${n === 1 ? 'partido' : 'partidos'}`, nt: `Promediar ${nota(n || 0)} o más`, asc: 'Ascender', sal: 'No descender', top: n === 1 ? 'Terminar primeros' : `Terminar entre los ${n} primeros` }[o.k]; },
  valor(o) { const s = S.st.t, b = S.obj.b; return o.k === 'ga' ? s.g + s.a - b.g - b.a : o.k === 'nt' ? prom(s) : ['g', 'a', 'q', 'at', 'pj', 'fig'].includes(o.k) ? (s[o.k] || 0) - b[o.k] : this.puesto(); },
  cuenta: o => ['g', 'a', 'ga', 'q', 'at', 'pj', 'fig'].includes(o.k),
  paga(o) { o.ok = 1; S.plata += S.obj.pz; suma('dt', 3); suma('hin', 2); suma('cab', 2); },
  /* Después de cada semana: devuelve lo que se cumplió */
  mira() { if (!this.hay()) return []; const L = []; for (const o of S.obj.L) if (!o.ok && this.cuenta(o) && this.valor(o) >= o.m) { this.paga(o); L.push(`Objetivo cumplido: ${this.txt(o).toLowerCase()}. El club te paga ${plata(S.obj.pz)}.`); } return L; },
  /* Fin de año, antes de cerrar las tablas */
  balance(up, dn) {
    if (!this.hay()) return null; const O = S.obj, L = O.L.map(o => { const v = this.valor(o), ya = o.ok; if (!o.ok && (o.k === 'nt' ? S.st.t.pj >= 8 && v >= o.m - .001 : o.k === 'asc' ? !!up : o.k === 'sal' ? !dn : o.k === 'top' ? v > 0 && v <= o.m || !!up : false)) this.paga(o); return { t: this.txt(o), ok: !!o.ok, ya, v: this.cuenta(o) ? `${v} de ${o.m}` : o.k === 'nt' ? `Promedio ${nota(v)}` : o.k === 'top' ? `Terminaron ${v}º` : '' }; });
    const n = L.filter(x => x.ok).length, todo = n === L.length, ex = todo ? Math.round(sueldo() * 6 * O.f) : 0; if (todo) { S.plata += ex; suma('hin', 7); suma('dt', 6); suma('cab', 5); S.fl.objk = S.w.y + 1; } else if (!n) { suma('hin', -8); suma('dt', -7); suma('cab', -5); } return { L, n, todo, ex, pz: O.pz * L.filter(x => x.ok && !x.ya).length };
  },
  /* La charla con el presidente */
  async charla() {
    if (!this.falta()) return; const A = this.arma(1), fil = O => O.L.map(o => `<div class="fil"><span class="ob-n">${ico({ asc: 'copa', sal: 'copa', top: 'copa', nt: 'fam', fig: 'fam', pj: 'cal' }[o.k] || 'ent')}</span><b>${this.txt(o)}</b></div>`).join('');
    const i = await espera(`${habla('El presidente del club', S.st.t.pj ? 'Bienvenido. Vamos a los números' : 'Lo que te pedimos este año')}<p class="bur">“${pick(['Yo de fútbol no sé, pero de cuentas sí. Y las cuentas dicen esto.', 'La comisión se reunió, comió y después resolvió lo siguiente.', 'Esto lo charlamos con el DT. Bueno, se lo avisamos al DT.', 'No es presión. Es una hojita con tres cosas.'])}”</p><div class="lis">${fil(A)}</div><p>Cada uno que cumplas vale <b>${plata(A.pz)}</b>. Si cumplís los tres, hay premio extra y el año que viene te pagan mejor.</p><div class="ops"><button class="op" data-i="0"><span>Trato hecho</span>${ico('flecha')}</button><button class="op" data-i="1"><span>Me animo a más<em>Metas más altas, el doble de plata</em></span>${ico('flecha')}</button><button class="op" data-i="2"><span>Es mucho, bajemos un poco<em>Metas más fáciles, la mitad de plata y el DT frunce la cara</em></span>${ico('flecha')}</button></div>`, (d, f) => $$('[data-i]', d).forEach(b => b.onclick = () => f(+b.dataset.i)), 'entt');
    S.obj = A; if (i) { const f = i === 1 ? 1.300 : .75; for (const o of A.L) if (this.cuenta(o)) o.m = Math.max(i === 1 ? o.m + 1 : 1, Math.round(o.m * f)); else if (o.k === 'nt') o.m = +(o.m + (i === 1 ? .2 : -.2)).toFixed(1); A.f = f; A.pz = Math.round(A.pz * (i === 1 ? 2 : .5)); if (i === 2) suma('dt', -2); await espera(`${habla('El presidente del club', i === 1 ? 'Así me gusta' : 'Bueno, bueno')}<div class="lis">${fil(A)}</div><p>Cada uno vale ${plata(A.pz)}.</p><button class="bt pri gde" id="ok">Firmado</button>`, (d, q) => $('#ok', d).onclick = q); }
  },
  /* Tarjeta de la pantalla Semana */
  html() {
    if (!this.hay()) return ''; return `<section class="obs"><div class="tit"><h2>Objetivos</h2><span>${plata(S.obj.pz)} cada uno</span></div><div class="ob">${S.obj.L.map(o => { const v = this.valor(o), n = this.cuenta(o), pu = ['asc', 'sal', 'top'].includes(o.k), hay = pu ? this.tabla().some(x => x.j) : S.st.t.pj, u = o.ok ? 1 : n ? clamp(v / o.m, 0, 1) : o.k === 'nt' ? hay ? clamp((v - 5) / (o.m - 5), 0, 1) : 0 : 0, bien = o.ok || !n && hay && (o.k === 'nt' ? v >= o.m : o.k === 'sal' ? v <= this.tabla().length - 2 : v <= (o.m || 1)); return `<div class="${o.ok ? 'ya' : bien ? 'va' : ''}"><b>${this.txt(o)}</b><span class="num">${o.ok ? ico('tilde') : n ? `${v} de ${o.m}` : hay ? o.k === 'nt' ? nota(v) : `Hoy ${v}º` : 'Sin arrancar'}</span>${n || o.k === 'nt' ? `<i><b style="width:${Math.round(u * 100)}%"></b></i>` : ''}</div>`; }).join('')}</div></section>`;
  }
};
