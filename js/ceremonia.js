/* Momentos especiales en 3D: la salida de los equipos en los partidos importantes, y la entrega de la copa con vuelta olímpica */
const CERE = {
  /* Muestra una escena en pantalla completa hasta que termina o la saltean. V: { escena, cam, paso(d, t), dura, html } */
  corre(el, V, desde = 1.200) {
    return new Promise(fin => {
      let t = 0, ya = 0; const t0 = performance.now(), puede = () => t > desde || performance.now() - t0 > desde * 1000; const sale = () => { if (ya) return; ya = 1; removeEventListener('keydown', tecla); T3.soltar(); txt.remove(); fin(); }, tecla = e => { if (['Enter', ' ', 'Escape'].includes(e.key) && puede()) { e.preventDefault(); sale(); } };
      const txt = document.createElement('div'); txt.className = 'cere'; txt.innerHTML = V.html; el.append(txt); addEventListener('keydown', tecla); txt.onclick = () => { if (puede()) sale(); };
      const v = { escena: V.escena, cam: V.cam, paso(d) { if (ya || Jugada.pausa) return; t += d; V.paso(d, t, txt); if (puede()) txt.classList.add('lista'); if (t > V.dura || performance.now() - t0 > V.dura * 2500) sale(); } }; if (!T3.montar(el, v)) return sale(); this.v = V; V.t = () => t;
    });
  },
  importa(P) { const m = P.m; return P.cla || m.sel && m.tor && m.ko || !m.sel && m.ko && m.c.ko.al.length <= 4 || P.jugo && !S.st.tot.pj || this.nueva(P); },
  /* La primera vez que jugás en un estadio conocido también hay presentación */
  nueva(P) { const r = canchaPartido(P); return !!r && !(S.est ||= []).includes(r); },
  /* Los dos equipos salen del túnel en fila, con humo y papelitos, y se paran para la foto */
  salida(P, p3, el) {
    const est = p3.est, c = new T.PerspectiveCamera(40, 1, .1, 1200), Yo = p3.yo, A = p3.Y, B = p3.R, lento = 1.750, ori = A.map((_, i) => i); /* vos salís segundo, atrás del capitán; si el capitán sos vos, primero */
    const iy = A.indexOf(Yo); if (P.jugo) { ori.splice(ori.indexOf(iy), 1); ori.splice(P.cap ? 0 : 1, 0, iy); } const fila = [ori.map(i => A[i]), B], VEL = 1.700; for (const [k, F] of fila.entries()) F.forEach((m, i) => { m.raiz.visible = true; m.raiz.scale.setScalar(m.esc); m.ac = null; m.pos(-33 - i * 1.250, 51.300 + k * 2.400); m.rum = m.rq = Math.PI / 2; }); p3.bal.visible = false; est.alienta(1); est.humo([[-31, .4, 49.500], [-31, .4, 55.500], [-29, .4, 47.500], [-29, .4, 57.500]], 1); est.papelitos(-22, 52.500, 9); SND.da?.('bombos', { g: .5 }); SND.da?.('canto', { g: .45, t: 1.200 });
    let te = null; if (P.E[0].i >= 0 && LG[lgOf(P.E[0].i)].niv <= 4) try { te = TUNEL.telon(P, est); } catch (e) { console.warn('telón', e); }
    const cx = club => esc(club.nm), m = P.m, D = 5.400, real = est.o.real, D0 = real && P.clima !== 'niebla' ? 4.800 : 0; if (real && !(S.est ||= []).includes(real.id)) S.est.push(real.id);
    return this.corre(el, { escena: p3.escena, cam: c, dura: 10.500 + D0, html: `<div class="cx"><p>${esc(nomPartido(m))}${real ? ' · ' + esc(real.n) : ''}</p><h2>${cx(P.E[0])} <i>vs.</i> ${cx(P.E[1])}</h2>${P.clima !== 'sol' ? `<p>${CLIMAS[P.clima === 'lluvia' && nivel() >= 4 && !m.sel ? 'barro' : P.clima]}</p>` : ''}</div><b class="sg">Tocá para seguir</b>`,
      paso: (d, t) => {
        te?.paso(t - .4); if (t < D0) { /* vuelta en helicóptero alrededor del estadio, hasta entrar por arriba */ const [w, h] = est.top, u = t / D0, e = u * u * (3 - 2 * u), a = lerp(-2.350, -1.250, u), pr = c.aspect < .8 ? 1.500 : 1, fv = lerp(pr > 1 ? 66 : 44, 40, e); if (Math.abs(c.fov - fv) > .01) { c.fov = fv; c.updateProjectionMatrix(); } const R = lerp(62 + w * 1.850, 30, e * e) * pr; c.position.set(Math.cos(a) * R, lerp(h * 1.350 + 52, 26, e * e) * (pr > 1 ? 1.150 : 1), 52.500 + Math.sin(a) * R * 1.150); c.lookAt(0, lerp(4, 1, e), 52.500); est.foco(0, 52.500, lerp(110, 30, e)); est.paso(d, null); est.escena.fog.near = est.nb[0] + 120; est.escena.fog.far = est.nb[1] + 260; return; }
        t -= D0; const an = t < D; for (const [k, F] of fila.entries()) F.forEach((j, i) => { if (an) j.lleva(-33 - i * 1.250 + t * VEL * 1.900, 51.300 + k * 2.400, d); else { const x = (i - 5) * 1.050 - 10, y = 52.500 + (k ? 1 : -1) * .9; const dx = x - j.x, dy = y - j.y, l = Math.hypot(dx, dy), q = Math.min(l, 4.200 * d); if (l > .05) j.lleva(j.x + dx / l * q, j.y + dy / l * q, d); else { j.lleva(x, y, d, [x, y + (k ? 9 : -9)]); j.hace('posa', { w: i % 3 ? 0 : 1 }); } } j.paso(d); });
        const l = fila[0][0]; if (an) { c.position.set(l.x + 5.500 - t * .25, 1.250 + t * .1, 49.200 + t * .15); c.lookAt(l.x - 1.500, 1.350, 52.300); } else { const u = Math.min(1, (t - D) / 4.500), e = u * u * (3 - 2 * u), y = Yo.x; c.position.set(lerp(-16, y + .6, e), lerp(1.700, 1.550, e), lerp(43.500, 47.700, e)); c.lookAt(lerp(-12, y, e), 1.250, 52); }
        est.foco(c.position.x - 3, 52, 14); est.paso(d, c); if (p3.bs) p3.bs.visible = false;
      } }, 1).then(() => { for (const j of [...A, ...B]) { j.raiz.visible = false; j.ac = null; j.pos(0, 52); } est.pp.visible = false; est.alienta(.14); if (te) { est.escena.remove(te.m); T3.libera(te.m); } });
  },
  /* Entrega de la copa y vuelta olímpica. o: { i club (o -1 para la Selección), n título, asc es ascenso } */
  async copa(o) {
    const cap = CAP.copa(o); if (!T3.activo) return; let est = null; const el = document.createElement('div'); el.className = 'par cer'; document.body.append(el); document.body.style.overflow = 'hidden';
    try {
      V3.olvida(); const sel = o.i < 0, K = sel ? SELE.k(SELE.A) : kit(o.i), cb = sel ? null : club(o.i); est = new Estadio({ real: o.real !== undefined ? o.real : sel ? 'monumental' : canchaVe(o.i), nomb: sel ? 'Argentina' : cb[F.nm], id: Math.max(0, o.i) + 3, niv: sel ? 1 : Math.min(2, LG[lgOf(o.i)].niv), cap: sel ? 80000 : Math.max(30000, cb[F.cap]), prov: sel ? 'CABA' : cb[F.prov], k: K, hora: 2, pared: 'CAMPEÓN' });
      const e = est.escena, c = new T.PerspectiveCamera(38, 1, .1, 1200), i0 = IDX[S.me.pos], J = FORM.map((_, i) => { const yo = i === i0, g = i === 0, m = nuevoJugador({ ...aspecto(Math.max(0, o.i) + 3, i), res: yo && T3.nivel > 2 ? 1024 : 512, lod: yo ? 0 : 1, ...(yo ? { ...RAS.mio(), nom: S.me.apo || S.me.ape, cin: cap ? CAP.dis() : 0 } : {}), k: g ? arqK(K) : K, n: yo ? S.me.num : NUMS[i] === S.me.num ? 14 : NUMS[i], gk: g, guantes: g }); e.add(m.raiz); return m; }), yo = J[i0], ot = J.filter(m => m !== yo);
      /* tarima de dos escalones */
      const Y0 = 15, osc3 = T3.mat({ color: 0x1b2028 }), fr = T3.mat({ color: '#' + K[1] }); e.add(T3.caja(9.600, .5, 2.200, osc3, 0, .25, Y0 + .6), T3.caja(9.600, 1, 1.700, osc3, 0, .5, Y0 - 1.300), T3.caja(9.640, .16, 2.240, fr, 0, .43, Y0 + .6)); const lug = m => { const q = ot.indexOf(m); return m === yo ? [0, Y0 + .75, .5] : q < 4 ? [(q < 2 ? q - 2.300 : q - .7) * 1.250, Y0 + .55, .5] : [(q - 6.500) * 1.350, Y0 - 1.250, 1]; }; for (const m of J) { const [x, y, z] = lug(m); m.pos(x, y, z); m.rum = m.rq = 0; m.hace(m === yo ? 'x' : 'posa', { w: J.indexOf(m) % 2 }); }
      /* luz de frente, como la de la televisión */ const fo = new T.DirectionalLight(0xfff2dc, 2.200); fo.position.set(2, 6, Y0 + 12); fo.target.position.set(0, 1.300, Y0); e.add(fo, fo.target); fo.target.updateMatrixWorld();
      const tro = o.asc ? null : T3.copa(.42, o.plata ? 0xc9ced4 : 0xd9a520); if (tro) { e.add(tro); REFLE.viste(tro, REFLE.clave(est)); } const p = new T.Vector3(), q = new T.Vector3(), de = new T.Vector3(), pa = new T.Vector3(), D1 = 2.300, D2 = 8.200; let hecho = 0, vuelta = 0; est.alienta(.5); SND.cancha(1, true); SND.da('bombos', { g: .5 });
      const tiene = (al, z0) => { /* las dos manos en la base de la copa: las palmas contra los costados y los dedos por encima. La copa va donde llegaron las manos */ const r = yo.rum, s = Math.sin(r), k = Math.cos(r), ade = lerp(.3, .1, al), h = z0 + lerp(.930, 1.900, al) * (yo.esc || 1), X = yo.x + s * ade, Z = yo.y + k * ade, an = .152; de.set(s * lerp(.86, .1, al), lerp(.5, 1, al), k * lerp(.86, .1, al)).normalize(); p.set(X + k * an, h, Z - s * an); q.set(X - k * an, h, Z + s * an); yo.manos(p, q, 1); if (yo.sk) { MANO.gira(yo, 'l', pa.set(-k, 0, s), de); MANO.gira(yo, 'r', pa.set(k, 0, -s), de); yo.mano = 'agarra'; } yo.huesoB('l')[2].getWorldPosition(p); yo.huesoB('r')[2].getWorldPosition(q); p.add(q).multiplyScalar(.5).addScaledVector(de, .078); tro.position.set(p.x, p.y + .034, p.z); tro.rotation.y = r; };
      await this.corre(el, { escena: e, cam: c, dura: 17, html: `<div class="cx gr"><h2>${o.asc ? '¡ASCENSO!' : '¡CAMPEÓN!'}</h2><p>${esc(o.n)}${o.asc ? '' : ' ' + S.w.y}</p><p class="eq">${esc(sel ? 'Argentina' : cn(o.i))}</p>${cap ? `<p>${o.asc ? 'Con la cinta puesta: lo lograste de capitán' : 'La levanta el capitán: vos'}</p>` : ''}</div><b class="sg">Tocá para seguir</b>`,
        paso: (d, t, txt) => {
          if (t > D1 && !hecho) { hecho = 1; txt.classList.add('ya'); est.alienta(1); est.papelitos(0, Y0, 7); est.humo([[-7, .3, Y0 - 3], [7, .3, Y0 - 3], [-10, .3, Y0 - 1], [10, .3, Y0 - 1]], 1); SND.gol(); vib([60, 50, 60, 50, 220]); }
          if (t > D2 && !vuelta) { vuelta = 1; ot.forEach((m, i) => { m.ac = null; m.pos(27.500 - (i % 3) * 1.300 + (i % 2) * .4, 10 - 1.700 - Math.floor(i / 2) * 1.300); m.rum = m.rq = 0; m.z = 0; }); yo.ac = null; yo.pos(27, 10); yo.rum = yo.rq = 0; est.papelitos(27, 24, 10); est.humo([[36, .4, 16], [36, .4, 26], [36, .4, 36], [36, .4, 46]], 1); }
          if (!vuelta) {
            const al = clamp((t - D1) / .45, 0, 1), k = al * al * (3 - 2 * al); for (const m of ot) { if (hecho) m.hace('festejo', { w: J.indexOf(m) % 3 === 0 ? 3 : 2 }); m.paso(d); } if (o.asc && hecho) yo.hace('festejo', { w: 2 }); else if (!tro) yo.hace('posa', { w: 1 }); yo.paso(d); if (tro) tiene(k, .5 + (hecho ? Math.abs(Math.sin(t * 5)) * .05 : Math.sin(t * 2) * .01));
            const u = t / D2, an = lerp(-.42, .5, u), r = lerp(6.200, 4.900, clamp((t - 1) / 2.500, 0, 1)) * (c.aspect < .8 ? 1.250 : 1); c.position.set(Math.sin(an) * r, 1.500 + u * .5, Y0 + .8 + Math.cos(an) * r); c.lookAt(0, 1.950, Y0); est.foco(0, Y0, 9);
          } else {
            const v = 5.600; for (const m of J) { m.lleva(m.x, m.y + v * d, d); const w = J.indexOf(m) % 4; if (m !== yo && !w) m.hace('festejo', { w: 9 }); m.paso(d); } if (tro) tiene(1, Math.abs(Math.sin(t * 9)) * .04);
            const pr = c.aspect < .8, le = pr ? 1.300 : 1; c.position.set(yo.x - 5.200 * le, 1.500, yo.y + 3 * le - (t - D2) * .2); c.lookAt(yo.x + .6, 1.550, yo.y - (pr ? .35 : 1.500)); fo.position.set(yo.x - 8, 6, yo.y + 8); fo.target.position.set(yo.x, 1, yo.y); fo.target.updateMatrixWorld(); est.foco(yo.x, yo.y, 11);
          }
          est.paso(d, c);
        } }, 3);
    } catch (e) { console.warn('ceremonia', e); } finally { SND.sale(); est?.fin(); el.remove(); document.body.style.overflow = ''; V3.fondo('charla'); }
  },
  /* Si el partido que terminó era una final ganada, festeja. Devuelve lo que se festejó */
  async final(P) {
    P.real = canchaPartido(P);
    const m = P.m, d = Math.sign(P.g[P.mio] - P.g[1 - P.mio]) || (P.pen ? Math.sign(P.pen[P.mio] - P.pen[1 - P.mio]) : 0); if (d <= 0 || !m.ko || m.sel || m.c.ko.al.length !== 2) return; const n = m.c.ko.n, asc = /ascenso|Reducido/i.test(n); if (S.cel?.y !== S.w.y) S.cel = { y: S.w.y, l: [] }; S.cel.l.push(asc ? 'asc' : m.c.n); REDES.campeon(asc ? 'una categoría más' : m.c.n, asc); await this.copa({ i: S.me.club, real: P.real, n: asc ? LG[lgOf(S.me.club)].n : m.c.n, asc });
  }
};
