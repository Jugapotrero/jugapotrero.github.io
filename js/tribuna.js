/* La tribuna reacciona a vos: arranca según la barra Hinchada y se mueve con cada jugada.
   P.hu va de 0 (te silban) a 100 (te ovacionan). Los cantitos del relato y los trapos que te dedican son inventados; los de cada club están en js/banderas.js y js/cantos.js */
const HIN = {
  /* Cómo te reciben los de enfrente cuando jugás de visitante */
  hostil(P) { if (P.mio === 0 || P.neutral || P.R.i < 0) return 0; return S.fl.traidor === P.R.i ? 3 : S.exs?.includes(P.R.i) ? 2 : P.cla || S.b.fam > 65 ? 1 : 0; },
  arranca(P) { P.hu = clamp(S.b.hin + (formaAct() - 6.500) * 6, 3, 97); P.hos = this.hostil(P); },
  estado(P) { const h = P.hu; return h >= 82 ? [4, 'Te ovacionan'] : h >= 60 ? [3, 'Te bancan'] : h >= 38 ? [2, 'Te miran de reojo'] : h >= 20 ? [1, 'Hay murmullos'] : [0, 'Te silban']; },
  MUEVE: { gol: 24, asist: 16, ocasion: 6, pase: 4, paseSeguro: 0, atajado: 2, palo: 4, afuera: -6, bloqueado: -4, robada: -7, perdida: -6, offside: -3, gambeta: 8, gambetaMal: -7, quite: 8, lateral: 3, falta: -3, paso: -9, ataja: 11, golEnContra: -7 },
  mueve(P, r, kind) { if (P.hu === undefined) return; let d = this.MUEVE[r.r] || 0; if (kind === 'penal' && d < 0) d *= 2; if (['chilena', 'taco'].includes(kind) && r.r === 'gol') d += 10; P.hu0 = this.estado(P)[0]; P.hu = clamp(P.hu + d * (d < 0 ? 1.150 - S.b.hin / 220 : 1), 0, 100); },
  /* Cuánto pesa la gente en tu pulso */
  pulso: P => P.hu === undefined ? 0 : (P.hu - 50) / 1500,
  yo: () => S.me.apo || S.me.ape,

  /* ---------- lo que se escucha ---------- */
  entrada(P) {
    const A = this.yo(), [e] = this.estado(P); if (!P.jugo) return null; if (P.hos === 3) return ['s', `Pisaste la cancha de ${P.R.nm} y bajó un solo grito: “¡Traidor!”. Hay uno con un peluche y no es de regalo.`]; if (P.hos === 2) return ['s', `Volvés a la cancha de ${P.R.nm}. Mitad aplaude, mitad se acuerda.`];
    if (e === 4) return ['c', pick([`Te nombran por los altoparlantes y se cae la tribuna: “¡${A}, ${A}!”.`, `Hay trapos con tu apellido hasta en el puesto de choripanes.`, `“Que se guarde el sol, que ya salió ${A}”, canta la popular.`])]; if (e === 0) return ['s', pick([`Dicen tu apellido por los altoparlantes. Se escuchan silbidos y una tos.`, `Entrás a la cancha y un señor de la platea ya está parado, protestando.`])];
    return P.hos === 1 && chance(.6) ? ['s', `La tribuna de ${P.R.nm} te tiene estudiado: te silban desde el calentamiento.`] : null;
  },
  /* Después de una jugada tuya. Habla cuando pasa algo fuerte o cuando cambia el humor */
  tras(P, kind, r) {
    if (P.hu === undefined) return null; const A = this.yo(), [e] = this.estado(P), cam = e - (P.hu0 ?? e), gol = r.r === 'gol', bien = gol || ['asist', 'ataja', 'quite', 'gambeta'].includes(r.r), loc = P.mio === 0 || P.neutral;
    if (gol && P.hos > 1) return ['c', pick([`Silencio de misa en ${P.R.nm}. Solo se escucha a los tuyos, allá arriba, chiquitos: “¡${A}!”.`, `Gol a tu ex. Levantás las manos pidiendo perdón. Te perdona la mitad.`])];
    if (gol && P.gm >= 2 && e > 1) return ['c', pick([`“Traigan otro arquero, que a este lo gastó ${A}”, canta media cancha.`, `“¡${A}, ${A}!”. Ya no saben si pedirte otro o pedirte casamiento.`])];
    if (gol && e >= 3) return ['c', pick([`Tres palmas y tu apellido. Tres palmas y tu apellido. Así un minuto entero.`, `“Ay, ${A}, no te vayas nunca”, inventa uno. A la segunda vuelta lo canta la popular entera.`, `“Dale que es viernes, dale que es gol, dale que ${A} ya la mandó”. Es domingo, pero nadie lo corrige.`, loc ? `Se mueve la tribuna. Literal: el ingeniero está mirando preocupado.` : `Los que viajaron toda la noche gritan tu apellido abrazados a un paravalanchas.`])];
    if (gol) return ['c', pick([`Los que te silbaban aplauden despacito, mirando para otro lado.`, `Un gol cura casi todo. La platea ya dice que siempre te bancó.`])];
    if (cam > 0 && bien) return ['c', pick([`La gente se levanta y aplaude. Te están empezando a querer.`, `Se escucha el primer “¡${A}!” de la tarde.`, `Cambió el aire: ahora cada pelota que tocás tiene un “¡vamos!” atrás.`])];
    if (cam < 0 && !bien) return ['s', pick(e < 2 ? [`Bajan silbidos. Uno grita: “¡${A}, la redonda es la pelota!”.`, `Un murmullo recorre la tribuna. Se parece mucho a tu apellido, pero con bronca.`, `“¡Mové las piernas, ${A}!”, grita un señor que no se levantó en todo el partido.`] : [`La platea resopla toda junta. Hace frío de golpe.`, `Un “uuuh” larguísimo. De los que no son buenos.`])];
    if (e === 0 && !bien && chance(.5)) return ['s', pick([`Otra más y otra silbatina. El de los panchos también silba.`, `Piden el cambio. El tuyo.`])]; if (P.hos && !bien && chance(.35)) return ['s', `Los de ${P.R.nm} festejan tu error como un gol.`]; return null;
  },
  salida(P) { if (P.hu === undefined || P.mio !== 0 && !P.neutral) return null; const A = this.yo(), [e] = this.estado(P); return e === 4 ? ['c', `Se para la cancha entera. Salís caminando despacio y te cantan hasta que llegás al banco.`] : e === 3 ? ['c', `Aplausos para ${A}. Alguno corea tu apellido.`] : e <= 1 ? ['s', `Salís con silbidos. Mirás el piso, que por lo menos no opina.`] : null; },
  suena([c], P) { if (c === 's') SND.silbidos(P.hos > 1 || P.hu < 12 ? 1 : .6); else SND.coro(P.hu > 80 ? 1 : .7); },

  /* ---------- trapos ---------- */
  /* Qué dicen las banderas según cuánto te quieren. [texto, tamaño] */
  trapos(P) {
    const A = this.yo().toUpperCase(), h = S.b.hin, n = S.me.num || 9, casa = P.mio === 0 || P.neutral; if (P.des) return [[`GRACIAS, ${A}`, 1], [`${A} ETERNO`, 1], [A, 2]]; if (P.ent || !P.jugo) return []; if (P.m.sel) return S.b.fam > 55 || S.sel.g > 4 ? [[`VAMOS ${A}`, 1], [`${A} Y DIEZ MÁS`, 1]] : [];
    if (!casa) return P.hos === 3 ? [[`${A} TRAIDOR`, 1]] : []; if (h >= 88) return [[`${A} ETERNO`, 1], [`GRACIAS, ${S.me.nom.toUpperCase()}`, 1], [A, 2]]; if (h >= 70) return [[A, 1], [`DALE, ${n}`, 1]]; if (h >= 58) return [[`AGUANTE ${A}`, 1]]; if (h < 20) return [[`PONÉ GARRA, ${A}`, 1]]; return [];
  },
  tela(t, k, tam, num) {
    const [W, H] = tam > 1 ? [1024, 512] : [1024, 200]; return T3.tex(W, H, c => {
      const cl = lumi(k[1]) > 150, f = '#' + k[1], l = '#' + (Math.abs(lumi(k[1]) - lumi(k[2])) > 70 ? k[2] : cl ? '14161a' : 'ffffff'); c.fillStyle = f; c.fillRect(0, 0, W, H); if (tam > 1) { c.fillStyle = l; c.globalAlpha = .16; for (let i = -4; i < 12; i++) { c.save(); c.translate(i * 130, 0); c.rotate(.45); c.fillRect(0, -300, 52, 1200); c.restore(); } c.globalAlpha = 1; }
      /* pintado a mano: letras un poco torcidas y borde cosido */ c.strokeStyle = l; c.lineWidth = 7; c.setLineDash([22, 12]); c.strokeRect(12, 12, W - 24, H - 24); c.setLineDash([]); c.fillStyle = l; c.textAlign = 'center'; c.textBaseline = 'middle'; const pon = (s, y, z) => { c.font = `900 ${z}px Big Shoulders, Impact, Arial`; let w = [...s].map(x => c.measureText(x).width), T0 = w.reduce((a, b) => a + b, 0), e = Math.min(1, (W - 90) / T0), x = W / 2 - T0 * e / 2; [...s].forEach((ch, i) => { c.save(); c.translate(x + w[i] * e / 2, y + Math.sin(i * 2.300) * z * .035); c.rotate(Math.sin(i * 1.700) * .035); c.scale(e, 1); c.fillText(ch, 0, 0); c.restore(); x += w[i] * e; }); };
      if (tam > 1) { pon(String(num), H * .37, 300); pon(t, H * .83, 118); } else pon(t, H * .54, 128); c.fillStyle = 'rgba(0,0,0,.07)'; for (let i = 0; i < 9; i++) c.fillRect(i * 120 + 30, 0, 5, H);
    }, { an: 8 });
  },
  /* Los cuelga atrás del arco. En las canchas con tribuna busca dónde está la grada con un rayo; en las chicas van en el alambrado */
  cuelga(P, est) {
    const L = this.trapos(P); if (!L.length) return; const e = est.escena, k = P.m.sel ? SELE.k(SELE.A) : UTILERO.tit(P, P.hos === 3 && P.mio !== 0 ? 1 - P.mio : P.mio), chica = !est.o.real && est.o.niv >= 3, g = new T.Group(), ray = new T.Raycaster(), ms = []; if (!chica) { e.updateMatrixWorld(true); e.traverse(x => { if (x.isMesh && !x.isInstancedMesh && x.visible) ms.push(x); }); }
    const uno = ([t, tam], i) => {
      /* el primero va al medio, arriba del arco, para que se vea también en el celular; el segundo, al costado contra la baranda; el telón, más arriba */
      const w = tam > 1 ? 15 : i ? 11 : 10.500, h = tam > 1 ? 7.500 : chica && !i ? 1.700 : 2.100, x = tam > 1 || !i ? 0 : -13.500; let p = null; if (chica) { if (tam > 1) return; p = i ? [x, 1.500, -5.120] : [0, 3.750, -6]; if (!i) for (const s of [-1, 1]) g.add(T3.tubo(.06, .08, 4.700, 0x8b959c, s * (w / 2 + .1), 2.350, -6, 6)); } else { const o = new T.Vector3(x, 2.200, 12), d = new T.Vector3(0, tam > 1 ? .36 : i ? .012 : .150, -1).normalize(); ray.set(o, d); ray.far = 90; const q = ray.intersectObjects(ms, false).find(q => q.point.z < -5.600); if (!q) return; p = i === 1 ? [x, 2.650, q.point.z + .4] : [x, q.point.y + h * .2, q.point.z + .75]; }
      const G = new T.PlaneGeometry(w, h, 24, 4), m = new T.MeshLambertMaterial({ map: this.tela(t, k, tam, S.me.num || 9), side: 2, emissive: 0xffffff, emissiveIntensity: est.hora === 2 ? .1 : .03 }); m.emissiveMap = m.map; m.onBeforeCompile = s => { s.uniforms.t = est.un.t; s.uniforms.a = est.un.a; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float t;uniform float a;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.z+=sin(uv.x*11.+t*2.2)*(.09+a*.16)*(1.-uv.y*.55);transformed.y+=sin(uv.x*6.+t*3.)*a*.14;'); }; const q = new T.Mesh(G, m); q.position.set(...p); q.rotation.x = chica ? 0 : tam > 1 ? -.42 : -.2; g.add(q);
    }; L.forEach(uno); est.tras.add(g); est.trapo = g;
  }
};
/* Silbatina: muchos silbidos agudos que suben y bajan, cada uno por su lado */
SND.silbidos = function (g = .6) {
  const c = this.init(); if (!c || !this.sal) return; const t0 = c.currentTime, out = c.createGain(); out.gain.setValueAtTime(0, t0); out.gain.linearRampToValueAtTime(.05 * g * (.5 + this.tam), t0 + .5); out.gain.setValueAtTime(.05 * g * (.5 + this.tam), t0 + 1.700); out.gain.linearRampToValueAtTime(0, t0 + 3); const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3600; out.connect(lp).connect(this.sal);
  for (let i = 0; i < 16; i++) { const o = c.createOscillator(), a = c.createGain(), f = this.az(1700, 3100), s = t0 + this.az(0, .9), d = this.az(.8, 1.900); o.type = 'sine'; o.frequency.setValueAtTime(f * .8, s); o.frequency.linearRampToValueAtTime(f, s + .18); for (let k = 1; k < 6; k++) o.frequency.linearRampToValueAtTime(f * this.az(.93, 1.070), s + .18 + d * k / 6); o.frequency.linearRampToValueAtTime(f * .72, s + d + .1); a.gain.setValueAtTime(0, s); a.gain.linearRampToValueAtTime(this.az(.25, .7), s + .12); a.gain.setValueAtTime(.4, s + d - .1); a.gain.linearRampToValueAtTime(0, s + d + .1); let u = a; if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = this.az(-.9, .9); a.connect(p); u = p; } o.connect(a); u.connect(out); o.start(s); o.stop(s + d + .2); }
};
/* Tres palmas y la tribuna atrás */
SND.coro = function (g = 1) {
  const c = this.init(); if (!c || !this.sal) return; this.da('canto', { g: .38 * g * (.4 + .6 * this.tam), lp: 3200 }); const n = Math.floor(c.sampleRate * .09), b = this._pal ||= (() => { const b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / n * 7); return b; })();
  for (let v = 0; v < 3; v++) for (const p of [0, .24, .48]) for (let k = 0; k < 4; k++) { const s = c.createBufferSource(), a = c.createGain(), f = c.createBiquadFilter(), t = c.currentTime + .25 + v * 1.450 + p + this.az(0, .045); s.buffer = b; s.playbackRate.value = this.az(.8, 1.200); f.type = 'bandpass'; f.frequency.value = this.az(900, 1700); f.Q.value = .8; a.gain.value = .22 * g * (.4 + .6 * this.tam); s.connect(f).connect(a).connect(this.sal); s.start(t); }
};
