/* Ranking global: lo que hizo cada usuario en cada liga. Habla con Firebase (Firestore) por su dirección pública, sin bibliotecas.
   La clave de acá es pública por diseño: lo que protege los datos son las reglas (tools/firestore.rules).
   El correo va a un documento que solo lee su dueño; en el ranking salen el usuario, el club y los números.
   Lo que falta mandar queda anotado en el dispositivo, así no se pierde nada sin señal */
const RK = {
  K: 'AIzaSyA6EpZQ9UmtiiMXVSGPdEdZ89uKtKR3vsc', P: 'projects/potrero-3fb2c/databases/(default)/documents',
  U: { fs: 'https://firestore.googleapis.com/v1/', id: 'https://identitytoolkit.googleapis.com/v1/accounts:', tk: 'https://securetoken.googleapis.com/v1/token' },
  CR: [['g', 'Goles', 'gol', 'goles'], ['a', 'Asistencias', 'asistencia', 'asistencias'], ['t', 'Títulos', 'título', 'títulos'], ['pj', 'Partidos', 'partido', 'partidos']],
  PAG: 'https://jugapotrero.github.io/', N: 50, tk: null, mem: {}, tm: 0, ult: 0, va: 0, falla: '',
  /* Dentro de claude.ai no se puede hablar con otros servidores */
  si: () => !!window.VERSION || /^(localhost|127\.0\.0\.1|)$/.test(location.hostname),
  lee(k, d) { try { return JSON.parse(SV.get(k)) || d; } catch { return d; } },
  yo() { return this.lee('rk', null); },
  cola() { return this.lee('rkq', { ya: {}, va: {} }); },
  anotado: () => !!RK.yo()?.n,

  /* ---------- Firebase ---------- */
  async pide(u, op = {}) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 15000);
    try { const r = await fetch(u, { ...op, signal: c.signal }), j = await r.json().catch(() => ({})); if (!r.ok) { const e = Array.isArray(j) ? j[0]?.error : j.error; throw Object.assign(new Error(e?.message || 'HTTP ' + r.status), { st: e?.status || '', http: r.status }); } return j; }
    catch (e) { if (!e.http) e.red = 1; throw e; } finally { clearTimeout(t); }
  },
  js: o => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o) }),
  async renueva(rt) { const j = await this.pide(`${this.U.tk}?key=${this.K}`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: rt }) }); this.tk = { t: j.id_token, h: Date.now() + (+j.expires_in - 120) * 1000, u: j.user_id }; return { uid: j.user_id, rt: j.refresh_token }; },
  async ficha() {
    const y = this.yo(); if (this.tk && this.tk.h > Date.now() && (!y || y.uid === this.tk.u)) return this.tk.t;
    if (y?.rt) { const r = await this.renueva(y.rt); SV.put('rk', JSON.stringify({ ...y, ...r })); return this.tk.t; }
    const j = await this.pide(`${this.U.id}signUp?key=${this.K}`, this.js({ returnSecureToken: true })); this.tk = { t: j.idToken, h: Date.now() + (+j.expiresIn - 120) * 1000, u: j.localId }; SV.put('rk', JSON.stringify({ uid: j.localId, rt: j.refreshToken })); return this.tk.t;
  },
  val: v => typeof v === 'number' ? { integerValue: String(v) } : { stringValue: v },
  cam(o) { return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, this.val(v)])); },
  saca: f => Object.fromEntries(Object.entries(f || {}).map(([k, v]) => [k, 'integerValue' in v ? +v.integerValue : v.stringValue ?? v.timestampValue])),
  doc(p, o, hora, op) { return { update: { name: `${this.P}/${p}`, fields: this.cam(o) }, ...(hora ? { updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }] } : {}), ...op }; },
  async manda(writes) { const t = await this.ficha(), o = this.js({ writes }); o.headers.Authorization = 'Bearer ' + t; return this.pide(`${this.U.fs}${this.P}:commit`, o); },
  async trae(p) { const t = await this.ficha(); try { return this.saca((await this.pide(`${this.U.fs}${this.P}/${p}`, { headers: { Authorization: 'Bearer ' + t } })).fields); } catch (e) { if (e.http === 404) return null; throw e; } },
  async busca(lg, q) { return (await this.pide(`${this.U.fs}${this.P}/ligas/${lg}:runQuery?key=${this.K}`, this.js({ structuredQuery: { from: [{ collectionId: 'filas' }], ...q } }))).filter(x => x.document).map(x => ({ id: x.document.name.split('/').pop(), ...this.saca(x.document.fields) })); },
  /* Cuántos tienen más que vos. Hasta mil: de ahí para abajo, "más de mil" */
  async arriba(lg, k, v) { const r = await this.pide(`${this.U.fs}${this.P}/ligas/${lg}:runAggregationQuery?key=${this.K}`, this.js({ structuredAggregationQuery: { aggregations: [{ alias: 'n', count: {} }], structuredQuery: { from: [{ collectionId: 'filas' }], where: { fieldFilter: { field: { fieldPath: k }, op: 'GREATER_THAN', value: this.val(v) } }, limit: 1000 } } })); return +r[0].result.aggregateFields.n.integerValue; },

  /* ---------- Tus números, liga por liga ---------- */
  /* Las carreras que ya venían arrancan con su trayectoria; después se suma partido a partido, en la liga donde estabas */
  cuenta(s = S) { if (!s.rkl) { s.rkl = {}; const L = [...s.st.c]; if (s.st.t.pj) L.push({ lg: lgOf(s.me.club), ...s.st.t }); for (const x of L) { const r = s.rkl[x.lg] ||= [0, 0, 0]; r[0] += x.pj; r[1] += x.g; r[2] += x.a; } } return s.rkl; },
  /* Antes de que el partido se sume a la temporada */
  suma(P) { const c = this.cuenta(); if (!P.jugo || P.m.sel) return; const r = c[lgOf(S.me.club)] ||= [0, 0, 0]; r[0]++; r[1] += P.gm; r[2] += P.as; },
  tits() { const o = {}; for (const l of S.logros) if (/^cam|^loc/.test(l.id)) { const x = S.st.c.find(x => x.y === l.y && x.club === l.c), lg = x ? x.lg : l.y === S.w.y ? lgOf(l.c) : null; if (lg) o[lg] = (o[lg] || 0) + 1; } return o; },
  filas() {
    const c = this.cuenta(), t = this.tits(), o = {}, ac = lgOf(S.me.club); for (const lg of new Set([...Object.keys(c), ...Object.keys(t)])) { const [pj, g, a] = c[lg] || [0, 0, 0]; if (!pj && !t[lg]) continue; const u = S.st.c.find(x => x.lg === lg); o[lg] = { c: cn(lg === ac || !u ? S.me.club : u.club), pj, g, a, t: t[lg] || 0, y: lg === ac || !u ? S.w.y : u.y }; } return o;
  },
  cid: () => String(S.id || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 24),
  juega: () => !!S && S.me.club >= 0 && S.cfg.rk !== 0 && RK.cid().length >= 4,
  /* Después de cada guardado: anota lo que cambió y lo manda en un rato, todo junto */
  toca() {
    if (!this.si() || !this.anotado()) return; if (this.juega()) { const y = this.yo(), q = this.cola(), f = this.filas(); let n = 0; for (const lg in f) { const p = `ligas/${lg}/filas/${y.uid}_${this.cid()}`, v = JSON.stringify(f[lg]); if (q.ya[p] === v) { if (q.va[p]) { delete q.va[p]; n = 1; } } else if (q.va[p] !== v) { q.va[p] = v; n = 1; } } if (n) SV.put('rkq', JSON.stringify(q)); }
    this.luego();
  },
  luego() { if (this.tm || this.va || !Object.keys(this.cola().va).length) return; this.tm = setTimeout(() => { this.tm = 0; this.sube(); }, Math.max(4000, this.ult + 60000 - Date.now())); },
  async sube() {
    if (this.va || !this.anotado()) return false; const y = this.yo(), va = Object.entries(this.cola().va).filter(([p]) => p.includes(y.uid + '_')).slice(0, 100); if (!va.length) return true; this.va = 1; this.ult = Date.now(); let ok = false;
    try { await this.manda(va.map(([p, v]) => this.doc(p, { u: y.uid, n: y.n, ...JSON.parse(v) }, 1))); const q = this.cola(); for (const [p, v] of va) { q.ya[p] = v; if (q.va[p] === v) delete q.va[p]; } SV.put('rkq', JSON.stringify(q)); this.mem = {}; this.falla = ''; ok = true; }
    catch (e) { this.falla = e.red ? 'red' : 'no'; if (!e.red) console.warn('ranking', e.message); this.ult = Date.now() + (e.red ? 0 : 540000); } finally { this.va = 0; } if (ok) this.luego(); return ok;
  },

  /* ---------- Anotarse ---------- */
  FEO: /puta|puto|mierda|conch|verga|pija|nazi|hitler|violad|negrode|trolo|mogol/,
  revisa(n, c) { if (!/^[A-Za-z0-9_]{3,16}$/.test(n)) return ['rkN', 'El usuario va de 3 a 16 letras o números, sin espacios, acentos ni ñ.']; if (this.FEO.test(n.toLowerCase())) return ['rkN', 'Ese nombre no va: lo ven todos. Probá con otro.']; if (c.length > 120 || !/^[^@\s]+@[^@\s]+\.[^@\s.]{2,}$/.test(c)) return ['rkC', 'Revisá el correo: parece incompleto.']; },
  async crea(n, c) {
    await this.ficha(); const k = n.toLowerCase(), y = this.yo(); const o = await this.trae('nombres/' + k); if (o && o.u !== y.uid) throw Object.assign(new Error('ocupado'), { oc: 1 });
    if (!o) try { await this.manda([this.doc('usuarios/' + y.uid, { n, k, correo: c }, 1, { currentDocument: { exists: false } }), this.doc('nombres/' + k, { u: y.uid }, 0, { currentDocument: { exists: false } })]); } catch (e) { if (e.red) throw e; const mio = await this.trae('usuarios/' + y.uid); if (!mio?.n) throw e.st === 'ALREADY_EXISTS' ? Object.assign(e, { oc: 1 }) : e; n = mio.n; } else n = (await this.trae('usuarios/' + y.uid))?.n || n;
    SV.put('rk', JSON.stringify({ ...this.yo(), n })); return n;
  },
  motivo: e => e.oc ? 'Ese usuario ya está ocupado. Probá con otro.' : e.red ? 'No hay conexión. Podés jugar igual y anotarte después, desde Ranking.' : 'El ranking no está respondiendo. Podés jugar igual y anotarte después, desde Ranking.',
  /* Devuelve 1 si quedó anotado, 0 si juega sin ranking y undefined si se arrepintió. ini: es al empezar una carrera */
  alta(ini) {
    return new Promise(fin => {
      const d = dialogo(`<p class="quien">Ranking global</p><h2>Jugá contra todos</h2><p class="x">Tus goles, asistencias, títulos y partidos suman en el ranking de cada liga donde juegues.</p><form class="rk-f" novalidate><label>Usuario<input id="rkN" maxlength="16" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="El que van a ver todos"></label><label>Correo<input id="rkC" type="email" inputmode="email" maxlength="120" autocomplete="email" placeholder="No se muestra a nadie"></label><p class="rk-e" role="alert"></p><p class="ch mut">El correo no lo ve ningún otro jugador. Lo guarda quien hace el juego, solo para escribirte por el ranking, y lo podés borrar cuando quieras. Si sos menor, preguntale antes a un adulto.</p><button class="bt pri gde" id="rkS">${ini ? 'Anotarme y empezar' : 'Anotarme'}</button></form><div class="bots"><button class="bt sec" id="rkNo">${ini ? 'Jugar sin ranking' : 'Ahora no'}</button><button class="bt sec" id="rkT">Ya tengo usuario</button></div>`, 0, 'rk'), e = $('.rk-e', d), b = $('#rkS', d), sale = v => { cierra(); fin(v); };
      $('#rkNo', d).onclick = () => sale(ini ? 0 : undefined); $('#rkT', d).onclick = async () => { const v = await this.entra(); fin(v ? 1 : await this.alta(ini)); };
      $('form', d).onsubmit = async ev => { ev.preventDefault(); if (b.disabled) return; const n = $('#rkN', d).value.trim(), c = $('#rkC', d).value.trim(), m = this.revisa(n, c); e.textContent = m ? m[1] : ''; if (m) return $('#' + m[0], d).focus(); const tx = b.textContent; b.disabled = true; b.textContent = 'Anotando…'; try { await this.crea(n, c); if (!d.isConnected) return; SND.ok(); sale(1); aviso('Ya estás en el ranking'); } catch (x) { if (!x.red && !x.oc) console.warn('ranking', x.message); e.textContent = this.motivo(x); b.disabled = false; b.textContent = tx; } };
    });
  },
  /* Al tocar "empezar" en una carrera nueva */
  async antes() { if (!this.si() || this.anotado()) return 1; return this.alta(1); },
  /* La llave es la sesión: con eso el mismo usuario sigue en otro dispositivo */
  entra() {
    return new Promise(fin => { const d = dialogo(`<h2>Ya tengo usuario</h2><p class="x">En el dispositivo donde te anotaste, entrá a Ranking, <b>Mi usuario</b>, y copiá tu llave. Pegala acá.</p><label>Tu llave<textarea id="rkL" rows="4" autocomplete="off" spellcheck="false"></textarea></label><p class="rk-e" role="alert"></p><div class="bots"><button class="bt pri" id="rkO">Entrar</button><button class="bt sec" id="rkV">Volver</button></div>`, 0, 'rk'), e = $('.rk-e', d), b = $('#rkO', d); $('#rkV', d).onclick = () => { cierra(); fin(false); };
      b.onclick = async () => { const l = $('#rkL', d).value.replace(/\s/g, ''); if (l.length < 20) { e.textContent = 'Falta la llave, o está cortada.'; return; } b.disabled = true; const an = SV.get('rk'); try { const r = await this.renueva(l); SV.put('rk', JSON.stringify(r)); const u = await this.trae('usuarios/' + r.uid); if (!u?.n) throw new Error('sin usuario'); SV.put('rk', JSON.stringify({ ...this.yo(), n: u.n })); cierra(); aviso('Hola de nuevo, ' + u.n); fin(true); } catch (x) { this.tk = null; an ? SV.put('rk', an) : SV.del('rk'); e.textContent = x.red ? 'No hay conexión. Probá de nuevo en un rato.' : 'Esa llave no sirve. Copiala entera desde tu otro dispositivo.'; b.disabled = false; } }; });
  },
  async borra() { const y = this.yo(); await this.ficha(); const w = [], u = await this.trae('usuarios/' + y.uid); for (const r of await Promise.all(LGS.map(async lg => (await this.busca(lg, { where: { fieldFilter: { field: { fieldPath: 'u' }, op: 'EQUAL', value: this.val(y.uid) } }, limit: 50 })).map(x => `ligas/${lg}/filas/${x.id}`)))) w.push(...r); const D = w.map(p => ({ delete: `${this.P}/${p}` })); while (D.length > 90) await this.manda(D.splice(0, 90)); await this.manda([...D, { delete: `${this.P}/usuarios/${y.uid}` }, ...(u?.k ? [{ delete: `${this.P}/nombres/${u.k}` }] : [])]); SV.del('rk'); SV.del('rkq'); this.tk = null; this.mem = {}; },

  /* ---------- Pantallas ---------- */
  /* El botón del torneo: solo en la liga donde hay ranking */
  html(lg) { return !lg || lg === 'undefined' ? '' : `<button class="fil rk-b" data-rk="${lg}">${FOTO.obj('copa')}<div><b>Ranking global</b><small>${this.anotado() && S.cfg.rk !== 0 ? 'Mirá en qué puesto estás' : 'Los mejores de todos los que juegan'} en ${esc(LG[lg].n)}</small></div>${ico('flecha')}</button>`; },
  ata(r = document) { $$('[data-rk]', r).forEach(b => b.onclick = () => this.abre(b.dataset.rk)); },
  abre(lg, k = 'g') {
    const d = dialogo('', 1, 'rk'); if (!this.si()) { d.innerHTML = `<h2>Ranking global</h2><p class="x">El ranking anda en la página del juego. Desde acá no se puede conectar.</p><a class="bt pri gde" href="${this.PAG}" target="_blank" rel="noopener">Ir a la página</a><button class="bt sec" data-cerrar>Cerrar</button>`; $('[data-cerrar]', d).onclick = cierra; return d; }
    lg = LG[lg] ? lg : SV.get('rkv') || 'lpf'; if (!LG[lg]) lg = 'lpf'; const pa = {}; for (const x of LGS) (pa[LG[x].p || 'Argentina'] ||= []).push(x);
    d.innerHTML = `<div class="tit"><h2>Ranking global</h2></div><label>Liga<select id="rkG">${Object.keys(pa).sort((a, b) => (b === 'Argentina') - (a === 'Argentina') || a.localeCompare(b)).map(p => `<optgroup label="${esc(p)}">${pa[p].map(x => `<option value="${x}">${esc(LG[x].n)}</option>`).join('')}</optgroup>`).join('')}</select></label><div class="seg rk-s">${this.CR.map(([c, n]) => `<button data-c="${c}">${n}</button>`).join('')}</div><div class="rk-p"></div><div class="rk-l" aria-live="polite"></div><button class="bt" data-cerrar>Cerrar</button>`;
    const s = $('#rkG', d), pon = () => { s.value = lg; SV.put('rkv', lg); $$('[data-c]', d).forEach(b => b.setAttribute('aria-pressed', b.dataset.c === k)); this.lista(d, lg, k); }; s.onchange = () => { lg = s.value; pon(); }; $$('[data-c]', d).forEach(b => b.onclick = () => { k = b.dataset.c; SND.tick(); pon(); }); $('[data-cerrar]', d).onclick = cierra; this.pie(d, () => this.abre(lg, k)); pon(); return d;
  },
  escu(n) { const i = DB.clubs.findIndex(c => c[F.nm] === n); return i < 0 ? '<span class="rk-x"></span>' : escudo(i, 34); },
  cuanto(k, v) { const c = this.CR.find(x => x[0] === k); return `${v} ${v === 1 ? c[2] : c[3]}`; },
  async lista(d, lg, k) {
    const L = $('.rk-l', d), id = d.pd = {}, y = this.yo(), ll = lg + k; L.innerHTML = '<p class="mut">Buscando…</p>';
    try {
      const fresco = this.mem[ll] && Date.now() - this.mem[ll].h < 90000; if (!fresco) { if (S) this.toca(); if (Object.keys(this.cola().va).length && Date.now() - this.ult > 15000) { clearTimeout(this.tm); this.tm = 0; await this.sube(); } this.mem[ll] = { h: Date.now(), r: await this.busca(lg, { orderBy: [{ field: { fieldPath: k }, direction: 'DESCENDING' }], limit: this.N }) }; } if (d.pd !== id || !d.isConnected) return;
      const R = this.mem[ll].r.filter(x => x[k] > 0), ps = R.map(x => R.findIndex(q => q[k] === x[k]) + 1), mia = S && y?.n && this.juega() ? y.uid + '_' + this.cid() : '', f = mia && this.filas()[lg];
      L.innerHTML = R.length ? `<ol class="lis">${R.map((x, i) => `<li class="fil ${y && x.u === y.uid ? 'yo' : ''}"><b class="rk-n num">${ps[i]}</b>${this.escu(x.c)}<div><b>${esc(x.n)}</b><small>${esc(x.c)}${k === 'pj' ? `, ${this.cuanto('g', x.g)}` : `, ${this.cuanto('pj', x.pj)}`}</small></div><span class="g num">${x[k]}</span></li>`).join('')}</ol>` : `<p class="x">Todavía no hay nadie en ${esc(LG[lg].n)}. El primer puesto está libre.</p>`;
      const en = R.findIndex(x => x.id === mia); if (mia) { const p = document.createElement('p'); p.className = 'pn'; if (en >= 0) p.innerHTML = `Tu puesto: <b>${ps[en]}</b>, con ${this.cuanto(k, R[en][k])}.`; else if (!f) p.textContent = `Con esta carrera todavía no jugaste en ${LG[lg].n}.`; else if (!f[k]) p.textContent = `Todavía no sumaste ${this.CR.find(x => x[0] === k)[3]} en ${LG[lg].n}.`; else if (this.cola().va[`ligas/${lg}/filas/${mia}`]) p.textContent = 'Tus últimos números todavía no llegaron. Se mandan solos cuando haya conexión.'; else { const n = await this.arriba(lg, k, f[k]); if (d.pd !== id) return; p.innerHTML = `Tu puesto: <b>${n >= 1000 ? 'más de mil' : n + 1}</b>, con ${this.cuanto(k, f[k])}.`; } L.prepend(p); }
    } catch (e) { if (d.pd !== id || !d.isConnected) return; if (!e.red) console.warn('ranking', e.message); delete this.mem[ll]; L.innerHTML = `<p class="x">${e.red ? 'No hay conexión. Tus números quedan guardados y se mandan después.' : 'El ranking no está respondiendo. Probá en un rato.'}</p><button class="bt" id="rkR">Probar de nuevo</button>`; $('#rkR', d).onclick = () => this.lista(d, lg, k); }
  },
  pie(d, vuelve) {
    const p = $('.rk-p', d), y = this.yo(), fuera = S && S.cfg.rk === 0; if (y?.n && !fuera) { p.innerHTML = `<button class="fil" id="rkY">${ico('yo')}<div><b>${esc(y.n)}</b><small>Mi usuario</small></div>${ico('flecha')}</button>`; $('#rkY', p).onclick = () => this.cuentaD(vuelve); return; }
    p.innerHTML = `<button class="bt pri gde" id="rkA">${y?.n ? 'Sumar esta carrera al ranking' : 'Anotarme en el ranking'}</button>`; $('#rkA', p).onclick = async () => { if (!this.anotado() && await this.alta() !== 1) return vuelve(); if (S) { delete S.cfg.rk; SV.guardar(); } this.mem = {}; this.ult = 0; vuelve(); };
  },
  cuentaD(vuelve) {
    const y = this.yo(), d = dialogo(`<p class="quien">Mi usuario</p><h2>${esc(y.n)}</h2><div class="pn"><b>Seguir en otro dispositivo</b><p class="ch mut">Copiá tu llave y pegala allá, en “Ya tengo usuario”. No se la pases a nadie: el que la tenga entra como vos.</p><button class="bt" id="rkK">Copiar mi llave</button></div>${S ? '<button class="bt sec" id="rkF">Sacar esta carrera del ranking</button>' : ''}<button class="bt sec" id="rkB">Borrar mi usuario y mi correo</button><button class="bt pri gde" data-cerrar>Volver</button>`, 0, 'rk'); $('[data-cerrar]', d).onclick = vuelve;
    $('#rkK', d).onclick = async () => { try { await this.ficha(); await navigator.clipboard.writeText(this.yo().rt); aviso('Llave copiada'); } catch { const t = document.createElement('textarea'); t.rows = 4; t.readOnly = true; t.value = this.yo().rt; $('#rkK', d).replaceWith(t); t.select(); } };
    const fu = $('#rkF', d); if (fu) fu.onclick = async () => { fu.disabled = true; const c = `${y.uid}_${this.cid()}`, q = this.cola(), ps = [...new Set([...Object.keys(q.ya), ...Object.keys(q.va)])].filter(p => p.endsWith('/' + c)); try { if (ps.length) await this.manda(ps.map(p => ({ delete: `${this.P}/${p}` }))); const z = this.cola(); for (const p of ps) { delete z.ya[p]; delete z.va[p]; } SV.put('rkq', JSON.stringify(z)); S.cfg.rk = 0; SV.guardar(); this.mem = {}; aviso('Esta carrera ya no está en el ranking'); vuelve(); } catch { fu.disabled = false; aviso('No se pudo. Probá de nuevo con conexión.'); } };
    $('#rkB', d).onclick = () => { const e = dialogo(`<h2>¿Borrar tu usuario?</h2><p class="x">Se borran tu usuario, tu correo y todos tus puestos en el ranking. Tus carreras quedan como están. No se puede deshacer.</p><div class="bots"><button class="bt pri" id="si">Borrar</button><button class="bt sec" data-cerrar>Conservarlo</button></div>`, 0, 'rk'); $('[data-cerrar]', e).onclick = () => this.cuentaD(vuelve); $('#si', e).onclick = async ev => { const b = ev.currentTarget; b.disabled = true; b.textContent = 'Borrando…'; try { await this.borra(); aviso('Listo, se borró todo'); vuelve(); } catch { b.disabled = false; b.textContent = 'Borrar'; aviso('No se pudo borrar. Probá de nuevo con conexión.'); } }; };
  }
};
addEventListener('online', () => { RK.ult = 0; clearTimeout(RK.tm); RK.tm = 0; RK.luego(); });
setTimeout(() => RK.si() && RK.anotado() && RK.luego(), 3000);
