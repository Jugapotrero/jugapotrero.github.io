/* La tabla después del partido: se ve cómo quedó la fecha, se suman los puntos y cada club se acomoda en su lugar, con la cámara siguiendo al tuyo.
   Se saca una foto de la tabla antes (TABLA.foto) y otra después de jugar la semana. La animación corre con paso(t), así se puede adelantar en las pruebas. */
/* Cuántos entran arriba y cuántos bajan en los torneos argentinos; los demás salen de infoC */
const CORTE = { ap: [16, 0], cl: [16, 0], nac: [5, 0], bm: [9, 2], fa: [4, 1], c: [5, 0], pa: [1, 0], reg: [1, 0], local: [1, 0] };
const TABLA = {
  v: null, PUE: { ap: 'playoffs', cl: 'playoffs', nac: 'pelea por el ascenso', bm: 'Reducido', fa: 'fase campeonato', c: 'pelea por el ascenso', pa: 'pelea por el ascenso', reg: 'clasificación', ucl: 'octavos', uel: 'octavos', uecl: 'octavos', lib: 'octavos', sud: 'octavos' },
  copia: T => T.map(x => ({ i: x.i, p: x.p, d: x.d, r: [...x.r] })),
  /* Las zonas de tu club que se juegan esta semana, como están antes */
  foto(mios) { const M = S.me.club, L = []; if (S.cfg.tab === 0) return L; for (const x of mios) { const c = comp(x.c), z = c?.z.find(q => q.t.includes(M) && q.wk.includes(S.w.wk)); if (z && !L.some(y => y.z === z)) L.push({ c, z, wk: S.w.wk, T: this.copia(tabla(z)) }); } return L; },
  async semana(L) {
    for (const { c, z, wk, T } of L) { const D = this.copia(tabla(z)), M = S.me.club; if (D.find(x => x.i === M).r[0] === T.find(x => x.i === M).r[0]) continue; const f = z.wk.indexOf(wk) + 1, n = z.wk.length, [asc, des] = CORTE[c.id] || infoC(c), L1 = c.lg && LG[c.lg];
      await this.muestra({ A: T, D, yo: M, asc, des, pue: c.id in CORTE || !L1 ? this.PUE[c.id] : L1.d > 1 ? 'ascenso' : 'copas', tit: c.n, sub: `${c.z.length > 1 ? z.n + ' · ' : ''}${f === n ? 'Última fecha' : `Fecha ${f} de ${n}`}`, fin: f === n, nom: cn, esc: escudo }); }
  },
  /* Lo mismo para la Selección: G es el grupo o las eliminatorias */
  sel(G, T, o) { if (S.cfg.tab === 0) return; const D = this.copia(SELE.tabla(G)); if (D.find(x => x.i === SELE.A).r[0] === T.find(x => x.i === SELE.A).r[0]) return; return this.muestra({ A: T, D, yo: SELE.A, asc: 0, des: 0, nom: x => x, esc: (x, s) => camiseta(SELE.k(x), s), ...o }); },
  /* Qué pasó, en dos o tres frases cortas */
  dice(o) {
    const { A, D, yo, asc, des, pue } = o, a = A.findIndex(x => x.i === yo), b = D.findIndex(x => x.i === yo), n = D.length, m = D[b], pt = k => `${k} ${k === 1 ? 'punto' : 'puntos'}`, pu = k => k === 1 ? 'un puesto' : `${k} puestos`, pri = !A.some(x => x.r[0]), va = A.map(x => x.i), vd = D.map(x => x.i), y = l => l.length > 3 ? `${l.slice(0, 2).join(', ')} y ${l.length - 2} más` : l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l.at(-1)}` : l[0];
    const pasa = b < a ? va.slice(0, a).filter(i => vd.indexOf(i) > b) : b > a ? va.slice(a + 1).filter(i => vd.indexOf(i) < b) : [];
    const h = o.fin ? b ? `Terminaron ${b + 1}º` : '¡Terminaron primeros!' : pri ? `Arrancan ${b + 1}º` : b < a ? b ? `Subieron ${pu(a - b)}` : '¡Son punteros!' : b > a ? `Bajaron ${pu(b - a)}` : b ? `Siguen ${b + 1}º` : 'Siguen punteros';
    const t = []; if (!pri && pasa.length) t.push(b < a ? `Pasaron a ${y(pasa.map(o.nom))}.` : m.r[1] > A[a].r[1] ? `Ganaron, pero ${y(pasa.map(o.nom))} también y ${pasa.length === 1 ? 'los pasó' : 'los pasaron'} por diferencia de gol.` : `Los ${pasa.length === 1 ? 'pasó' : 'pasaron'} ${y(pasa.map(o.nom))}.`);
    const se = m.p - (D[1]?.p ?? 0), co = asc && D[asc - 1], de = des && D[n - des];
    if (!b) t.push(se ? `Le sacan ${pt(se)} al segundo.` : 'Van primeros por diferencia de gol.');
    else if (des && b >= n - des) { const k = D[n - des - 1].p - m.p; t.push(k ? `Están en zona de descenso, a ${pt(k)} de salir.` : 'Están en zona de descenso por diferencia de gol.'); }
    else if (pue && asc > 1 && b < asc) t.push(`Están en puestos de ${pue}, a ${pt(D[0].p - m.p)} del primero.`.replace(', a 0 puntos del primero', ', igualados con el primero'));
    else if (de && m.p - de.p <= 3 && D[0].r[0] > 3) t.push(m.p - de.p ? `Ojo: el descenso está a ${pt(m.p - de.p)}.` : 'Ojo: zafan del descenso por diferencia de gol.');
    else if (pue && asc > 1 && co) t.push(co.p - m.p ? `Los puestos de ${pue} están a ${pt(co.p - m.p)}.` : `Afuera de los puestos de ${pue} por diferencia de gol.`);
    else t.push(D[0].p - m.p ? `A ${pt(D[0].p - m.p)} del primero.` : 'Igualados con el primero.');
    return { h, t, a, b, sube: pri ? 0 : a - b };
  },
  /* En la primera fecha están todos en cero y el orden de antes no dice nada: si ganaste arrancás desde el fondo y subís; si no, ya estás en tu lugar */
  larga({ A, D, yo }) { if (A.some(x => x.r[0])) return A; const m = D.find(x => x.i === yo), L = D.map(x => A.find(y => y.i === x.i)); if (m.r[1]) L.push(...L.splice(D.indexOf(m), 1)); return L; },
  muestra(o) {
    return new Promise(listo => {
      o.A = this.larga(o); const { A, D, yo, asc, des } = o, n = D.length, q = this.dice(o), ia = new Map(A.map((x, k) => [x.i, k])), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const F = D.map((x, k) => { const v = A[ia.get(x.i)], pj = x.r[0] - v.r[0]; return { x, v, a: ia.get(x.i), b: k, g: x.r[4] - v.r[4], h: x.r[5] - v.r[5], pj, mas: x.p - v.p, yo: x.i === yo }; }), Y = F.find(f => f.yo), re = f => f.g > f.h ? 'gan' : f.g < f.h ? 'per' : 'emp';
      const el = document.createElement('div'); el.className = 'tmv'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'La tabla después de la fecha');
      el.innerHTML = `<header><p class="tm-t"><b>${esc(o.tit)}</b><span>${esc(o.sub)}</span></p><div class="tm-c">${o.esc(yo, 76)}<b class="num tm-n">${Y.a + 1}<sup>º</sup></b><h2 aria-live="polite"></h2></div><p class="tm-p" aria-live="polite"></p></header><div class="tm-l"><div class="tm-i"><ol aria-hidden="true">${D.map((_, k) => `<li class="${k < asc ? 'cla' : k >= n - des ? 'des' : ''}">${k + 1}</li>`).join('')}</ol>${F.map((f, k) => `<div class="tm-f${f.yo ? ' yo' : ''}" data-k="${k}">${o.esc(f.x.i, 28)}<span class="n">${esc(o.nom(f.x.i))}</span><span class="r ${f.pj ? re(f) : 'lib'}">${f.pj ? `${f.g}-${f.h}` : 'Libre'}</span><span class="d">${f.v.d > 0 ? '+' : ''}${f.v.d}</span><b class="p num">${f.v.p}</b><i>+${f.mas}</i></div>`).join('')}</div></div><footer><button class="bt pri gde">Seguir</button></footer>`;
      document.body.append(el); const ov = document.body.style.overflow; document.body.style.overflow = 'hidden'; const $e = s => el.querySelector(s), li = $e('.tm-l'), di = $e('.tm-i'), nu = $e('.tm-n').firstChild, bt = $e('.bt'), h2 = $e('h2'), px = $e('.tm-p'), els = [...el.querySelectorAll('.tm-f')], H = els[0].offsetHeight + 4; di.style.height = n * H + 'px'; F.forEach((f, k) => f.el = els[k]);
      const T1 = .55, T2 = T1 + .95, T3x = T2 + .45, mov = Math.max(0, ...F.map(f => Math.abs(f.a - f.b))), DU = mov ? clamp(.75 + Math.abs(q.a - q.b) * .13, .9, 2) : 0, FIN = T3x + DU, su = x => x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2; let ya = -1, sum = 0, fin = 0, sal = 0, t0 = 0, raf = 0;
      h2.textContent = Y.pj ? `${Y.g > Y.h ? 'Ganaron' : Y.g < Y.h ? 'Perdieron' : 'Empataron'} ${Y.g}-${Y.h}` : 'Tu equipo quedó libre'; px.textContent = Y.mas ? `${Y.mas === 1 ? 'Un punto' : `${Y.mas} puntos`} más en la tabla.` : 'Esta fecha no sumaron.';
      const lugar = u => { /* cada fila entre su lugar de antes y el nuevo; la cámara mira la tuya */ const e = su(u), al = li.clientHeight, y0 = lerp(Y.a, Y.b, e); let k = 1; for (const f of F) { const y = lerp(f.a, f.b, e); f.el.style.transform = `translate3d(0,${(y * H).toFixed(1)}px,0)${f.yo && u > 0 && u < 1 ? ' scale(1.03)' : ''}`; if (!f.yo && y < y0) k++; } const c = clamp((y0 + .5) * H - al / 2, 0, Math.max(0, n * H - al)); if (fin) { di.style.transform = ''; li.scrollTop = c; } else di.style.transform = `translate3d(0,${(-c).toFixed(1)}px,0)`; if (u >= 1) k = Y.b + 1; if (k !== ya) { if (ya > 0) { SND.tick(); if (u < 1) vib(8); } ya = k; nu.data = k; } };
      const suma = () => { sum = 1; el.classList.add('sum'); for (const f of F) { f.el.children[4].textContent = f.x.p; f.el.children[3].textContent = (f.x.d > 0 ? '+' : '') + f.x.d; } };
      const cierra1 = () => { if (fin) return; if (!sum) suma(); fin = 1; el.classList.remove('va'); el.classList.add('fin', q.sube > 0 ? 'sube' : q.sube < 0 ? 'baja' : 'igual'); lugar(1); h2.textContent = q.h; px.textContent = q.t.join(' '); for (const f of F) if (!f.yo && f.a !== f.b && q.sube !== undefined && A.some(x => x.r[0])) f.el.classList.add(f.b < f.a ? 'sb' : 'bj'); if (q.sube > 0 || !Y.b) SND.aplauso(.7); bt.textContent = 'Seguir'; };
      const paso = t => { if (fin) return; if (t >= T1) el.classList.add('res'); if (t >= T2 && !sum) { suma(); SND.pasa(); } if (t >= T3x && DU) el.classList.add('va'); lugar(DU ? clamp((t - T3x) / DU, 0, 1) : 0); if (t >= FIN) cierra1(); };
      const sale = () => { if (sal) return; sal = 1; cancelAnimationFrame(raf); removeEventListener('keydown', tecla); removeEventListener('resize', mide); el.remove(); document.body.style.overflow = ov; this.v = null; listo(q); }, toca = () => fin ? 0 : cierra1(), tecla = e => { if (['Enter', ' ', 'Escape'].includes(e.key)) { e.preventDefault(); fin ? sale() : cierra1(); } }, mide = () => lugar(fin ? 1 : DU ? clamp(((performance.now() - t0) / 1000 - T3x) / DU, 0, 1) : 0);
      bt.textContent = 'Saltear'; bt.onclick = e => { e.stopPropagation(); fin ? sale() : cierra1(); }; li.onclick = toca; $e('header').onclick = toca; addEventListener('keydown', tecla); addEventListener('resize', mide); bt.focus({ preventScroll: true });
      this.v = { paso, FIN, el, q }; lugar(0); if (quieto) return cierra1(); const an = t => { if (sal || fin) return; t0 ||= t; if (!TABLA.para) paso((t - t0) / 1000); raf = requestAnimationFrame(an); }; raf = requestAnimationFrame(an);
    });
  }
};
