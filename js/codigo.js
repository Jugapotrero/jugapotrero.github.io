/* El código para llevarse una carrera, corto como para mandarlo por WhatsApp (entran unas 65 mil letras).
   Los planteles y los fixtures ocupan casi todo, y casi todo se puede rearmar: de los planteles va solo lo que cambió respecto de los datos
   originales, y de los fixtures el orden de los equipos. Si aun así no entra (carreras largas), a los clubes que no comparten torneo con vos
   se les inventan jugadores nuevos de la misma fuerza; quedan las figuras. Lo tuyo va siempre completo. */
const COD = {
  MAX: 60000, PRE: 'POTRERO2.',
  /* ---------- fixtures ---------- */
  circ(t, v) { t = [...t]; const n = t.length, R = []; for (let r = 0; r < n - 1; r++) { const f = []; for (let i = 0; i < n / 2; i++) { let a = t[i], b = t[n - 1 - i]; if (a < 0 || b < 0) continue; if ((r + i) % 2) [a, b] = [b, a]; f.push([a, b]); } R.push(f); t.splice(1, 0, t.pop()); } return v === 2 ? R.concat(R.map(f => f.map(([a, b]) => [b, a]))) : R; },
  igual: (f, g) => f && g && f.length === g.length && f.every((p, i) => p[0] === g[i][0] && p[1] === g[i][1]),
  /* Del primer partido de cada vuelta se deduce el orden del sorteo. Lo que no salga de un sorteo va escrito entero */
  fx(fx, t) {
    const o = [], n = t.length, m = n + n % 2; let r = 0; if (n > 70 || n < 2) return fx;
    while (r < fx.length) {
      const s = Array(m).fill(null), k0 = n % 2; if (k0) { const v = new Set(fx[r].flat()); s[0] = t.find(i => !v.has(i)); s[m - 1] = -1; } fx[r].forEach(([a, b], j) => { const i = j + k0; if (i % 2) [a, b] = [b, a]; s[i] = a; s[m - 1 - i] = b; });
      let k = 0, v = 1; if (!s.includes(null) && !s.includes(undefined)) for (const w of [1, 2]) { const R = this.circ(s, w); let q = 0; while (q < R.length && r + q < fx.length && this.igual(R[q], fx[r + q])) q++; if ((q === R.length || r + q === fx.length) && q > k) { k = q; v = w; } }
      if (!k) { o.push(fx.slice(r)); break; } o.push([s.map(i => i < 0 ? '!' : String.fromCharCode(48 + t.indexOf(i))).join(''), k, v]); r += k;
    } return o;
  },
  xf(o, t) { if (t.length > 70 || t.length < 2) return o; const R = []; for (const q of o) { if (typeof q[0] !== 'string') { R.push(...q); break; } R.push(...this.circ([...q[0]].map(c => c === '!' ? -1 : t[c.charCodeAt(0) - 48]), q[2]).slice(0, q[1])); } return R; },
  /* ---------- planteles ---------- */
  /* r12: doce jugadores seguidos como en los datos; g: otro jugador conocido; * y ~: los que nacieron en el juego */
  sq(o, cerca) {
    PACK.arma(); const ID = [], RT = [], GO = [], FZ = {}; o.w.sq.forEach((q, i) => {
      const lejos = cerca && !cerca.has(i), L = []; let e = PACK.of[i], n = 0; const fin = () => { if (n) L.push('r' + n); n = 0; }; if (lejos) FZ[i] = Math.round(o.w.str[i] ?? o.w.base[i]);
      for (const p of q) { const g = PACK.id.get(p[0] + '|' + p[2] + '|' + p[1]); if (lejos && p[3] < 82) continue; RT.push(String.fromCharCode(clamp(80 + p[3] - (g !== undefined ? PACK.pl[g][3] : Math.round(o.w.base[i])), 32, 250))); GO.push(String.fromCharCode(48 + Math.min(75, p[4] || 0)));
        if (g !== undefined) { if (g === e) n++; else { fin(); L.push('g' + g.toString(36)); } e = g + 1; continue; } fin(); const s = p[0].indexOf(' '), f = s < 0 ? undefined : PACK.fi.get(p[0].slice(0, s)), l = PACK.li.get(p[0].slice(s + 1)); L.push(f !== undefined && l !== undefined ? `*${f.toString(36)}.${l.toString(36)}.${p[1]}.${o.w.y - p[2]}` : `~${p[0].replace(/ /g, '_')}~${p[1]}~${o.w.y - p[2]}`); }
      fin(); ID.push(L.join(' ')); }); return { i: ID.join('|'), r: RT.join(''), g: GO.join(''), f: FZ };
  },
  qs(d, w) {
    PACK.arma(); let k = 0; const R = d.r, G = d.g, sq = d.i.split('|').map((s, i) => { const q = []; let e = PACK.of[i]; const pone = (n, a, y, b) => { q.push([n, a, y, b + R.charCodeAt(k) - 80, G.charCodeAt(k) - 48]); k++; }, con = g => { const p = PACK.pl[g]; pone(p[0], p[1], p[2], p[3]); e = g + 1; }; for (const t of s ? s.split(' ') : []) { if (t[0] === 'r') for (let n = +t.slice(1); n--;) con(e); else if (t[0] === 'g') con(parseInt(t.slice(1), 36)); else if (t[0] === '*') { const [f, l, a, y] = t.slice(1).split('.'); pone(PACK.fn[parseInt(f, 36)] + ' ' + PACK.ln[parseInt(l, 36)], +a, w.y - y, Math.round(w.base[i])); } else { const [, n, a, y] = t.split('~'); pone(n.replace(/_/g, ' '), +a, w.y - y, Math.round(w.base[i])); } } return q; });
    /* a los lejanos se les completa el plantel con gente de la fuerza que tenían */
    for (const i in d.f) { const q = sq[i], f = d.f[i], Z = semillaR(i * 7919 + w.y * 31), de = l => l[Math.floor(Z() * l.length)], lg = LG[w.lg[i]], [fn, ln] = lg?.cf ? NOMBRES(lg.p) : [DB.fn, DB.ln]; [2, 7, 7, 5].forEach((m, a) => { for (let n = q.filter(p => p[1] === a).length; n < m; n++) q.push([de(fn) + ' ' + de(ln), a, w.y - 18 - Math.floor(Z() * 16), Math.round(clamp(f - 1.500 + (Z() + Z() - 1) * 5, 22, 81)), 0]); }); } return sq;
  },
  /* ---------- la partida entera ---------- */
  /* Los clubes que te importan: tu liga y todos los torneos en los que estás */
  cerca(o) { const M = o.me.club, s = new Set([M]); o.w.lg.forEach((l, i) => { if (M >= 0 && l === o.w.lg[M] && l !== 'reg') s.add(i); }); for (const c of o.w.comps) { for (const z of c.z) if (z.t.includes(M)) z.t.forEach(i => s.add(i)); if (c.ko?.al?.includes(M)) c.ko.al.forEach(i => s.add(i)); } for (const f of o.ofertas || []) if (f?.i >= 0) s.add(f.i); return s; },
  arma(o, corto) {
    const w = o.w, ce = this.cerca(o), M = o.me.club, lig = {}, ord = lg => lig[lg] ||= w.lg.map((l, i) => l === lg ? i : -1).filter(i => i >= 0).join(), dif = (a, f, g) => { const r = {}; a.forEach((x, i) => { if (x !== DB.clubs[i][f]) r[i] = g(x); }); return r; }, { sq, lg, base, str, comps, u5, cr, ...res } = w;
    const cs = comps.map(({ z, ...c }) => ({ ...c, z: z.map(q => { const { t, fx, tb, wk, ...x } = q, sim = t.every(i => { const r = tb[i]; return r && r.length === 6 && r[0] === r[1] + r[2] + r[3] && r.every(v => v >= 0 && v < 400); }); return { ...x, t: c.lg && t.join() === ord(c.lg) ? 1 : t, wk: wk.join(), fx: this.fx(fx, t), tb: sim ? t.map(i => tb[i].slice(1).map(v => String.fromCharCode(48 + v)).join('')).join('') : tb }; }) }));
    const cr1 = {}; for (const k in cr || {}) { const [a, b] = k.split('_').map(Number); if (a === M || b === M || !corto && ce.has(a) && ce.has(b)) cr1[k] = cr[k]; }
    return { ...o, w: { ...res, _: 2, lg: dif(lg, F.lg, x => x), base: dif(base, F.base, x => Math.round(x * 100) / 100), sq: this.sq(o, corto ? ce : null), comps: cs, u5: u5 && Object.fromEntries([...ce].filter(i => u5[i]).map(i => [i, u5[i]])), cr: cr1 } };
  },
  desarma(o) {
    const w = o.w, N = DB.clubs.length, lg = DB.clubs.map((c, i) => w.lg[i] ?? c[F.lg]), base = DB.clubs.map((c, i) => w.base[i] ?? c[F.base]), W = { ...w, lg, base }; delete W._; const ord = l => lg.map((x, i) => x === l ? i : -1).filter(i => i >= 0);
    W.sq = this.qs(w.sq, W); W.str = W.sq.map(q => { const l = q.map(p => p[3]).sort((a, b) => b - a).slice(0, 15); return +(l.reduce((a, b) => a + b, 0) / (l.length || 1)).toFixed(2); });
    W.comps = w.comps.map(c => ({ ...c, z: c.z.map(q => { const t = q.t === 1 ? ord(c.lg) : q.t, wk = q.wk ? q.wk.split(',').map(Number) : []; return { ...q, t, wk, fx: this.xf(q.fx, t), tb: typeof q.tb === 'string' ? Object.fromEntries(t.map((i, k) => { const r = [...q.tb.slice(k * 5, k * 5 + 5)].map(x => x.charCodeAt(0) - 48); return [i, [r[0] + r[1] + r[2], ...r]]; })) : q.tb }; }) }));
    if (w.u5) { W.u5 = Array(N).fill(undefined); for (const i in w.u5) W.u5[i] = w.u5[i]; } return { ...o, w: W };
  },
  async junta(x) { const t = JSON.stringify(x), b = await new Response(new Blob([t]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer(), u = new Uint8Array(b); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return this.PRE + btoa(s) + '.'; },
  async hace(o) { const a = await this.junta(this.arma(o)); return a.length <= this.MAX ? a : await this.junta(this.arma(o, 1)); },
  /* Lee los códigos nuevos y los largos de antes, aunque vengan con texto o renglones en el medio */
  async lee(t) { t = String(t).replace(/\s/g, ''); const i = t.indexOf(this.PRE); if (i < 0) return JSON.parse(await SV.unzip(t)); /* el punto del final avisa si al pegar se cortó */ const z = t.slice(i + this.PRE.length).match(/^([A-Za-z0-9+/=]+)\./)[1], b = Uint8Array.from(atob(z), c => c.charCodeAt(0)); return this.desarma(JSON.parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text())); }
};
