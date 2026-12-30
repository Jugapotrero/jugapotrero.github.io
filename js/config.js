/* Configuración: el engranaje de arriba. Todo lo que no es de la carrera sino de cómo jugás vos */
const CONF = {
  MOD: [['cla', 'Clásico', 'Arrastrás para atrás, soltás y tocás la pelota cuando calza el aro.'], ['mod', 'Moderno', 'Dibujás el tiro desde la pelota: sigue tu curva, y cuanto más rápido, más fuerte.']],
  modo: () => S.cfg.tiro === 'mod' ? 'mod' : 'cla',
  ponModo(x) { if (x === 'mod') S.cfg.tiro = 'mod'; else delete S.cfg.tiro; SV.guardar?.(); },
  disparo() { const m = this.modo(); return `<div class="seg" id="cTiro">${this.MOD.map(([k, n]) => `<button data-tiro="${k}" aria-pressed="${k === m}">${n}</button>`).join('')}</div><small class="mut">${this.MOD.find(x => x[0] === m)[2]}</small>`; },
  html() {
    const seg = (id, l, v) => `<div class="seg" id="${id}">${l.map(([x, n]) => `<button data-x="${x}" aria-pressed="${String(v) === String(x)}">${n}</button>`).join('')}</div>`, fil = (id, ic, t, v) => `<button class="fil" id="${id}">${ico(ic)}<span class="t"><b>${t}</b></span><b>${v}</b></button>`, si = (v, a = 'Prendido', b = 'Apagado') => v ? a : b;
    return `<div class="tit"><h2>Configuración</h2></div>
    <section><h3>Cómo jugás</h3><div class="aju"><div class="pn"><b>Modo de disparo</b>${this.disparo()}</div><div class="pn"><b>Dificultad de las jugadas</b>${seg('dif', [[0, 'Picado'], [1, 'Torneo'], [2, 'Clásico']], S.cfg.dif)}</div>${fil('entJ', 'ent', 'Jugar los entrenamientos', si(S.cfg.ent !== 0, 'Sí, uno por semana', 'No, que salgan solos'))}${fil('antJ', 'cal', 'Ver cómo te llega la pelota', si(S.cfg.ant !== 0, 'Sí', 'No, directo a la jugada'))}${fil('tabJ', 'copa', 'Ver la tabla después del partido', si(S.cfg.tab !== 0, 'Sí', 'No'))}${fil('ayuT', 'cab', 'Cómo se juega', 'Ver las ayudas')}</div></section>
    <section><h3>Sonido y pantalla</h3><div class="aju">${fil('son', S.cfg.son === 0 ? 'mute' : 'son', 'Sonido', si(S.cfg.son !== 0))}${fil('mus', MUS.on ? 'son' : 'mute', 'Música del menú', si(MUS.on, 'Prendida', 'Apagada'))}${navigator.vibrate ? fil('vibra', 'tel', 'Vibración en las jugadas', si(S.cfg.vib !== 0, 'Prendida', 'Apagada')) : ''}${fil('carB', 'eng', 'Carteles de la cancha', 'Poner los tuyos')}<div class="pn"><b>Gráficos</b>${seg('graf', [['auto', 'Auto'], ['alta', 'Alto'], ['baja', 'Liviano'], ['2d', '2D']], T3.pref())}</div></div></section>
    <section><h3>Guardado</h3><p class="mut">La carrera se guarda sola en este navegador, después de cada partido. ${SV.riesgo() ? `<b>${SV.riesgo()[0]}.</b> ${SV.riesgo()[1]} ` : ''} ${SV.db ? 'Para seguir en otro, subila a la nube y traela desde allá. Después se actualiza sola cada ocho semanas de juego.' : 'Para seguir en otro, o por las dudas, guardá una copia: es un archivo que te podés mandar por WhatsApp.'}</p><div class="bots">${SV.db ? `<button class="bt chi pri" id="nSube">${ico('nube')}Subir a la nube</button><button class="bt chi" id="nBaja">Traer de la nube</button>` : ''}<button class="bt chi" id="copia">Guardar una copia</button><button class="bt chi" id="pega">Traer una partida</button><button class="bt chi" id="menu">Salir al inicio</button></div></section>
    <button class="bt pri gde" data-cerrar>Listo</button>`;
  },
  abre() { if (ocupado) return; const d = dialogo('', 1, 'conf'); this.pone(d); return d; },
  pone(d) {
    const y = d.scrollTop; d.innerHTML = this.html(); d.scrollTop = y; const on = (i, f) => { const e = $('#' + i, d); if (e) e.onclick = f; }, otra = (k, f) => () => { S.cfg[k] = S.cfg[k] === 0 ? 1 : 0; f?.(); this.guarda(d); };
    $('[data-cerrar]', d).onclick = cierra; this.ataTiro(d, () => this.pone(d)); $$('#dif button', d).forEach(b => b.onclick = () => { S.cfg.dif = +b.dataset.x; this.guarda(d); }); $$('#graf button', d).forEach(b => b.onclick = () => { T3.setPref(b.dataset.x); if (b.dataset.x !== '2d' && !T3.listo) T3.init(); pintar(); this.pone(d); });
    on('entJ', otra('ent')); on('antJ', otra('ant')); on('tabJ', otra('tab')); on('vibra', otra('vib', () => vib(40))); on('son', otra('son', () => { SND.on = !!S.cfg.son; SND.on ? MUS.toca() : (MUS.calla(.3), MUS.quiere = true); })); on('mus', () => { MUS.on = !MUS.on; this.pone(d); }); on('ayuT', () => AYU.todo(document.body)); on('carB', async () => { await LOGO.baja(); LOGO.abre(); });
    on('copia', () => COPIA.abre()); on('pega', () => COPIA.trae()); on('nBaja', () => { cierra(); traerNube(); }); on('menu', () => { SV.guardar(); cierra(); portada(); scrollTo(0, 0); });
    on('nSube', async e => { const b = e.currentTarget; b.disabled = true; aviso('Subiendo…'); try { SV.guardar(); await SV.subir(); aviso('Partida guardada en la nube'); } catch { aviso('No se pudo subir. Tu partida sigue guardada acá.'); } b.disabled = false; });
  },
  guarda(d) { SND.tick(); SV.guardar?.(); this.pone(d); },
  ataTiro(d, f) { $$('[data-tiro]', d).forEach(b => b.onclick = () => { this.ponModo(b.dataset.tiro); SND.tick(); f(); }); }
};
