/* Rehabilitación jugable: tres ejercicios cortos de kinesiología en el predio, con tu jugador en 3D (o solo los medidores, en versión simple).
   REHAB.juega(ejercicio, fase) devuelve { u, dolor, dejo }: u de 0 a 1 es qué tan bien salió y dolor, las veces que te pasaste. La fase (0 a 1) es cuánto falta para el alta: al final cuesta más */
const REHAB = {
  E: {
    equilibrio: { n: 'Equilibrio en una pierna', d: 'Veinte segundos parado en una pata. Tocá del lado contrario al que te caés para enderezarte (en la compu, con las flechas).', T: 20 },
    fuerza: { n: 'La banda elástica', d: 'Mantené apretado para estirar la banda y soltá para aflojar. Quedate en la zona verde. En la roja, duele.', T: 20 },
    trote: { n: 'Escalera de coordinación', d: 'Tocá izquierda o derecha justo cuando la pisada llega a la línea. De a poquito, que recién volvés.', T: 0 }
  },
  dice: (ej, r) => r.dejo && !r.x ? '' : ej === 'equilibrio' ? r.dolor ? `${r.dolor} ${r.dolor === 1 ? 'caída' : 'caídas'}` : 'Ni una caída' : ej === 'fuerza' ? `${Math.round(r.x)} s en la zona justa` : `${r.x} de ${r.n} pasos`,
  /* La cuenta de cada ejercicio, sin pantalla: así se puede probar sola. e es el estado, d el tiempo y en, lo que aprieta el jugador */
  M: {
    equilibrio: {
      ini: f => ({ a: 0, w: 0, t: -1.200, ok: 0, dolor: 0, cae: 0, f, s: rnd(9) }),
      paso(e, d, en) {
        e.t += d; if (e.t < 0) return; if (e.cae > 0) { e.cae -= d; e.a *= Math.exp(-d * 5); e.w = 0; return; } const q = Math.min(1, e.t / 5), v = (Math.sin(e.t * 1.300 + e.s) + Math.sin(e.t * 2.170 + e.s * 2) * .7) * (.55 + e.f * .35) * (.5 + q * .5);
        e.w += (e.a * 1.500 + v + (en.l || 0) * 3.400) * d; e.w *= Math.exp(-d * 1.300); e.a += e.w * d; const z = Math.abs(e.a); e.ok += z < .24 ? d : z < .5 ? d * .45 : 0; if (z > .95) { e.dolor++; e.cae = 1; e.ev = 'cae'; }
      }, fin: e => e.t >= 20, u: e => clamp(e.ok / 18.500 - e.dolor * .11, 0, 1), x: e => e.ok
    },
    fuerza: {
      ini: f => ({ k: 0, w: 0, t: -1.200, ok: 0, dolor: 0, f, s: rnd(9), c: .4, rojo: 0 }),
      paso(e, d, en) {
        e.t += d; if (e.t < 0) return; e.c = .5 + Math.sin(e.t * (.62 + e.f * .22) + e.s) * .2 + Math.sin(e.t * 1.370 + e.s) * .07; e.h = .128 - e.f * .022; e.w += ((en.m ? 1.700 : -1.500) - e.w * 2.600) * d; e.k = clamp(e.k + e.w * d, 0, 1); if (e.k <= 0 || e.k >= 1) e.w = 0;
        const z = e.k - e.c; if (Math.abs(z) < e.h) e.ok += d; else if (Math.abs(z) < e.h * 1.700) e.ok += d * .4; const r = z > e.h + .14; if (r) { e.rojo += d; if (e.rojo > .45 && !e.ya) { e.ya = 1; e.dolor++; e.ev = 'duele'; } } else if (z < e.h + .06) { e.rojo = 0; e.ya = 0; }
      }, fin: e => e.t >= 20, u: e => clamp(e.ok / 16.500 - e.dolor * .05, 0, 1), x: e => e.ok
    },
    trote: {
      ini(f) { const N = []; let t = 1.200, l = 1; for (let i = 0; i < 28; i++) { N.push({ t, l }); const doble = i > 6 && chance(.14 + f * .14); if (!doble) l = -l; t += Math.max(.43 - f * .04, .74 - i * .011) + (doble ? .08 : 0); } return { t: -1.200, N, i: 0, ok: 0, x: 0, dolor: 0, seg: 0, f }; },
      paso(e, d) { e.t += d; while (e.i < e.N.length && e.t > e.N[e.i].t + .17) { e.N[e.i].r = 0; this.mal(e, 'tarde'); e.i++; } },
      mal(e, ev) { e.seg++; e.ev = ev; if (e.seg >= 3) { e.seg = 0; e.dolor++; e.ev = 'duele'; } },
      toca(e, l) { const n = e.N[e.i]; if (!n || e.t < 0) return; const z = Math.abs(e.t - n.t); if (z > .3) return; if (n.l !== l || z > .17) { n.r = 0; this.mal(e, 'mal'); } else { n.r = z < .08 ? 2 : 1; e.ok += z < .08 ? 1 : .7; e.x++; e.seg = 0; e.ev = z < .08 ? 'justo' : 'bien'; } e.i++; },
      fin: e => e.t > e.N[e.N.length - 1].t + .6, u: e => clamp(e.ok / e.N.length * 1.080, 0, 1), x: e => e.x
    }
  },
  async juega(ej, fase = 0) {
    if (T3.pref() !== '2d' && !T3.listo) await T3.asegura(6000).catch(() => { }); const M = this.M[ej], E = this.E[ej], P = ENT.practica('fis'), k = colK(P.Y.k), el = document.createElement('div'); el.className = 'par prac reh'; document.body.append(el); document.body.style.overflow = 'hidden'; MUS.calla(); SND.tam = .3; SND.loc = true;
    el.innerHTML = `<div class="marc"><div style="--k:${k.a}">${camiseta(P.Y.k, 38)}<span>${E.n}</span></div><div class="gol num"><span id="rT">${E.T || M.ini(0).N.length}</span><small>${E.T ? 'segundos' : 'pasos'}</small></div><div style="--k:#5fd08a"><span>Kinesiología</span></div></div><div class="cuer enj"><div class="lien"><canvas class="jug" tabindex="0" aria-label="${E.d}"></canvas></div></div><button class="pau" id="si" aria-label="Dejar el ejercicio">${ico('x')}</button>`;
    const li = $('.lien', el), cv = $('.jug', li), c = lapiz(cv), e = M.ini(clamp(fase, 0, 1)), en = {}; let p3 = null, esc3 = null, W = 1, H = 1, msg = null, ya = 0, fuera = 0; const mide = () => { const r = cv.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1); W = r.width || 1; H = r.height || 1; cv.width = W * q; cv.height = H * q; c.setTransform(q, 0, 0, q, 0, 0); }; const ro = new ResizeObserver(mide); ro.observe(li); mide();
    if (T3.activo && T3.listo) try { V3.descansa(); p3 = new Partido3D(P); esc3 = this.escena(ej, p3, e); } catch (x) { console.warn('rehabilitación 3D', x); p3?.fin(); p3 = esc3 = null; }
    return new Promise(fin => {
      const listo = dejo => { if (ya) return; ya = 1; removeEventListener('keydown', baja); removeEventListener('keyup', sube); removeEventListener('blur', suelta); ro.disconnect(); SND.sale(); if (p3) { T3.soltar(); esc3.fin(); p3.fin(); } el.remove(); document.body.style.overflow = ''; V3.fondo('charla'); fin({ u: dejo ? M.u(e) * .5 : M.u(e), dolor: e.dolor, x: M.x(e), n: e.N?.length, dejo }); };
      const pon = l => { en.l = l; en.m = l ? 1 : 0; }, dedo = x => x - cv.getBoundingClientRect().left < W / 2 ? -1 : 1, da = l => { if (M.toca) { M.toca(e, l); en.p = { l, t: performance.now() }; } else pon(l); }, suelta = () => pon(0); let id = null;
      cv.onpointerdown = x => { x.preventDefault(); id = x.pointerId; try { cv.setPointerCapture(id); } catch { } da(dedo(x.clientX)); }; cv.onpointermove = x => { if (x.pointerId === id && !M.toca && en.l) pon(dedo(x.clientX)); }; cv.onpointerup = cv.onpointercancel = x => { if (x.pointerId === id) suelta(); };
      const T0 = { ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1, ' ': 1 }, baja = x => { if (x.key === 'Escape') return listo(true); const l = T0[x.key]; if (!l) return; x.preventDefault(); if (!x.repeat) da(l); }, sube = x => { if (T0[x.key] && !M.toca) suelta(); }; addEventListener('keydown', baja); addEventListener('keyup', sube); addEventListener('blur', suelta); $('#si', el).onclick = () => listo(true);
      const TX = { cae: ['¡Al piso!', '#ff8a7e'], duele: ['¡Ay! Despacito', '#ff8a7e'], tarde: ['Tarde', '#ff8a7e'], mal: ['Ese no era', '#ff8a7e'], justo: ['¡Justo!', '#7dff6a'], bien: ['Bien', '#ffe04a'] };
      const paso = d => {
        if (ya) return; d = Math.min(d, .05); if (!fuera) { const n = Math.ceil(d / .02); for (let i = 0; i < n; i++) M.paso(e, d / n, en); if (e.ev) { const v = e.ev; e.ev = 0; msg = [...TX[v], e.t]; if (v === 'cae' || v === 'duele') { SND.uh(); vib([60, 40, 90]); } else if (v === 'justo' || v === 'bien') { SND.bote(.25); vib(10); } } $('#rT', el).textContent = E.T ? Math.ceil(clamp(E.T - e.t, 0, E.T)) : e.N.length - e.i; if (M.fin(e)) { fuera = .01; const u = M.u(e); msg = [u > .8 ? '¡Impecable!' : u > .5 ? '¡Bien ahí!' : u > .25 ? 'Vamos de a poco' : 'Costó', '#ffe04a', 1e9]; if (u > .5) SND.toca(); } } else if ((fuera += d) > 1.300) return listo(false);
        c.clearRect(0, 0, W, H); if (!p3) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2c6b3d'); g.addColorStop(1, '#17432a'); c.fillStyle = g; c.fillRect(0, 0, W, H); } REHAB.hud[ej](c, W, H, e, en); if (e.t < 0) REHAB.cartel(c, W, H * .3, '¿Listo?', '#fff'); else if (msg && e.t - msg[2] < .7) REHAB.cartel(c, W, H * (ej === 'trote' ? .53 : .22), msg[0], msg[1]);
      };
      if (p3) { T3.montar(li, { escena: p3.escena, cam: esc3.cam, paso(d) { if (ya) return; paso(d); if (!ya) esc3.paso(Math.min(d, .05), en); } }); window.__R = { e, en, paso, listo }; } else { let t0 = performance.now(); const f = t => { if (ya) return; paso((t - t0) / 1000); t0 = t; requestAnimationFrame(f); }; requestAnimationFrame(f); window.__R = { e, en, paso, listo }; }
    });
  },
  cartel(c, W, y, t, col) { const s = Math.min(52, W * .12); c.font = `900 ${s}px Big Shoulders, Impact, Arial`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = s * .16; c.strokeStyle = 'rgba(12,14,18,.85)'; c.strokeText(t, W / 2, y); c.fillStyle = col; c.fillText(t, W / 2, y); },
  boton(c, W, H, l, t, on) { const r = Math.min(54, W * .125), x = W / 2 + l * Math.min(170, W * .33), y = H - r - 24; c.fillStyle = on ? '#ffe04a' : 'rgba(12,14,18,.72)'; c.strokeStyle = on ? '#fff' : 'rgba(255,255,255,.55)'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); c.fillStyle = on ? '#14161a' : '#fff'; c.font = `900 ${r * .42}px Big Shoulders, Impact, Arial`; c.textAlign = 'center'; c.fillText(t, x, y + r * .15); },
  hud: {
    /* El arco de equilibrio: la aguja es tu cuerpo */
    equilibrio(c, W, H, e, en) {
      const R = Math.min(W * .4, H * .34, 230), x = W / 2, y = H - 40, g = a => -Math.PI / 2 + a * 1.050, arco = (a, b, col) => { c.strokeStyle = col; c.lineWidth = R * .13; c.lineCap = 'butt'; c.beginPath(); c.arc(x, y, R, g(a), g(b)); c.stroke(); }; c.strokeStyle = 'rgba(12,14,18,.72)'; c.lineWidth = R * .13 + 8; c.beginPath(); c.arc(x, y, R, g(-.98), g(.98)); c.stroke(); arco(-.95, -.5, '#d8483c'); arco(.5, .95, '#d8483c'); arco(-.5, -.24, '#e9b83a'); arco(.24, .5, '#e9b83a'); arco(-.24, .24, '#4fc272');
      const q = g(clamp(e.a, -1, 1)), px = x + Math.cos(q) * R, py = y + Math.sin(q) * R; c.strokeStyle = 'rgba(12,14,18,.85)'; c.lineWidth = 5; c.fillStyle = '#fff'; c.beginPath(); c.arc(px, py, R * .1, 0, 7); c.fill(); c.stroke(); REHAB.boton(c, W, H, -1, 'IZQ', en.l === -1); REHAB.boton(c, W, H, 1, 'DER', en.l === 1);
    },
    /* La barra de la banda: la zona verde se mueve */
    fuerza(c, W, H, e, en) {
      const w = Math.min(54, W * .13), h = H * .56, x = W - w - 26, y = H * .2, Y = k => y + h * (1 - clamp(k, 0, 1)), caja = (a, b, col) => { c.fillStyle = col; c.fillRect(x, Y(b), w, Y(a) - Y(b)); }, z = e.h || .115; c.fillStyle = 'rgba(12,14,18,.78)'; c.beginPath(); c.roundRect(x - 6, y - 6, w + 12, h + 12, 12); c.fill(); caja(0, 1, 'rgba(255,255,255,.14)'); caja(e.c + z + .14, 1, '#d8483c'); caja(e.c - z * 1.700, e.c + z * 1.700, '#8a7a2c'); caja(e.c - z, e.c + z, '#4fc272');
      const p = Y(e.k); c.fillStyle = '#fff'; c.strokeStyle = 'rgba(12,14,18,.9)'; c.lineWidth = 4; c.beginPath(); c.moveTo(x + 6, p); c.lineTo(x - 22, p - 15); c.lineTo(x - 22, p + 15); c.closePath(); c.stroke(); c.fill(); c.fillRect(x, p - 3, w, 6); const r = Math.min(46, W * .11), bx = 26 + r, by = H - r - 26; c.fillStyle = en.m ? '#ffe04a' : 'rgba(12,14,18,.72)'; c.strokeStyle = en.m ? '#fff' : 'rgba(255,255,255,.55)'; c.lineWidth = 3; c.beginPath(); c.arc(bx, by, r, 0, 7); c.fill(); c.stroke(); c.fillStyle = en.m ? '#14161a' : '#fff'; c.font = `900 ${r * .4}px Big Shoulders, Impact, Arial`; c.textAlign = 'center'; c.fillText(en.m ? 'SOLTÁ' : 'APRETÁ', bx, by + r * .14);
    },
    /* Las pisadas bajan hasta la línea */
    trote(c, W, H, e, en) {
      const s = Math.min(64, W * .15), dx = Math.min(74, W * .17), y0 = H - 100, v = H * .36, x = l => W / 2 + l * dx; { const yt = y0 - v * 1.160 - s * .4, g = c.createLinearGradient(0, yt, 0, yt + H * .16); g.addColorStop(0, 'rgba(12,14,18,0)'); g.addColorStop(1, 'rgba(12,14,18,.66)'); c.fillStyle = g; c.fillRect(W / 2 - dx - s * .8, yt, dx * 2 + s * 1.600, H - yt); } const on = l => en.p && en.p.l === l && performance.now() - en.p.t < 130;
      for (const l of [-1, 1]) { c.strokeStyle = on(l) ? '#ffe04a' : 'rgba(255,255,255,.75)'; c.lineWidth = on(l) ? 6 : 4; c.beginPath(); c.roundRect(x(l) - s / 2, y0 - s / 2, s, s, 14); c.stroke(); } c.textAlign = 'center'; c.font = `800 ${s * .3}px Big Shoulders, Impact, Arial`; c.fillStyle = 'rgba(255,255,255,.85)'; c.fillText('IZQ', x(-1), y0 + s * .95); c.fillText('DER', x(1), y0 + s * .95);
      e.N.forEach((n, i) => { const q = n.t - e.t; if (q > 1.450 || q < -.3 || n.r > 0) return; const y = y0 - q * v / 1.250, m = n.r === 0; c.globalAlpha = m ? .35 : Math.min(1, (1.450 - q) * 5); c.fillStyle = m ? '#ff7068' : n.l < 0 ? '#5fc8ff' : '#ffb04a'; c.beginPath(); c.ellipse(x(n.l), y - s * .1, s * .2, s * .27, 0, 0, 7); c.ellipse(x(n.l), y + s * .27, s * .14, s * .13, 0, 0, 7); c.fill(); c.globalAlpha = 1; });
    }
  },
  /* Tu jugador haciendo el ejercicio en el predio */
  escena(ej, p3, e) {
    const yo = p3.yo, est = p3.est, cam = new T.PerspectiveCamera(34, 1, .05, 1200), g = new T.Group(), X = 0, Y = 30; p3.escena.add(g); yo.raiz.visible = true; yo.pos(X, Y); yo.rum = yo.rq = 0; p3.bal.visible = true; p3.bal.position.set(X - 1.500, .13, Y - .8); est.foco(X, Y, 8); est.lento = 1; let t = 0, banda = null; const a = new T.Vector3(), b = new T.Vector3(), up = new T.Vector3(0, 1, 0);
    if (ej === 'equilibrio') { const d = new T.Mesh(new T.SphereGeometry(.42, 32, 12, 0, 6.283, 0, 1.300), T3.mat({ color: 0x2f78d8, roughness: .45 })); d.scale.y = .42; d.position.set(X, -.045, Y); d.castShadow = d.receiveShadow = true; g.add(d); g.userData.d = d; yo.raiz.position.y = .13; for (const x of [-1.800, 1.800]) { const o = O3.cono(0, 0, 0xffd23f); o.position.set(X + x, 0, Y - 1); g.add(o); } }
    if (ej === 'fuerza') { banda = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 10), T3.mat({ color: 0xe8476a, roughness: .5 })); banda.castShadow = true; g.add(banda); }
    if (ej === 'trote') { const m = T3.mat({ color: 0xffd23f, roughness: .6 }), n = 44; for (const x of [-.34, .34]) { const r = new T.Mesh(new T.BoxGeometry(.045, .02, n * .55), m); r.position.set(X + x, .015, Y + n * .275 - 2); g.add(r); } const r = new T.InstancedMesh(new T.BoxGeometry(.68, .02, .045), m, n), M4 = new T.Matrix4(); for (let i = 0; i < n; i++) r.setMatrixAt(i, M4.makeTranslation(X, .015, Y - 2 + i * .55)); r.receiveShadow = true; g.add(r); }
    let py = Y; const tobillo = (l, v) => { const s = yo.sk?.bones.find(q => q.name === 'foot_' + l) || yo.b[hi[l === 'l' ? 'piI' : 'piD']]; return s.getWorldPosition(v); };
    return { cam, paso(d, en) {
      t += d; const ve = cam.aspect < .9; if (ej === 'equilibrio') { if (e.cae > 0) yo.hace('lamento', { w: 1 }); else yo.hace('equil', { i: e.a }); const o = g.userData.d; o.rotation.z = -e.a * .3; } else if (ej === 'fuerza') yo.hace('banda', { k: e.k }); else { const q = e.i / e.N.length; py += (Y + q * 15.400 - py) * Math.min(1, d * 2.500); yo.ac = null; yo.lleva(X, py, d); yo.v = e.t < 0 || e.i >= e.N.length ? 0 : 2.600; yo.rq = 0; est.foco(X, py, 8); }
      yo.paso(d); yo.raiz.updateMatrixWorld(true); if (banda) { tobillo('l', a); tobillo('r', b); a.y += .1; b.y += .1; const L = a.distanceTo(b), r = lerp(.028, .013, clamp(L - .2, 0, 1)); banda.position.copy(a).add(b).multiplyScalar(.5); banda.scale.set(r, Math.max(.05, L), r); banda.quaternion.setFromUnitVectors(up, b.sub(a).normalize()); }
      const R = ej === 'trote' ? ve ? 6.600 : 5.600 : ve ? 5.200 : 4.200, h = ej === 'trote' ? .55 : .28 + Math.sin(t * .2) * .1; cam.position.set(X + Math.sin(h) * R, ej === 'trote' ? 2.300 : 1.500, (ej === 'trote' ? py : Y) + Math.cos(h) * R); cam.lookAt(X + (ej === 'fuerza' ? ve ? .22 : .1 : 0), ve ? ej === 'trote' ? -.35 : .55 : ej === 'trote' ? .1 : .82, ej === 'trote' ? py : Y); est.paso(d, cam); if (p3.bs) p3.bs.visible = false;
    }, fin() { g.removeFromParent(); T3.libera(g); } };
  }
};
