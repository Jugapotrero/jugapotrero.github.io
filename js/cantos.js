/* Los cantos de las hinchadas: grabaciones reales de uso libre, cortadas en tramos de 13 segundos (tools/cantos.js → data/cantos/).
   Suenan de fondo en la cancha del dueño de casa. El que tiene grabaciones propias usa las suyas; el resto de los argentinos, las de tribunas donde no se nombra a ningún club.
   De cada partido se bajan solo unas pocas, así no pesa en el celular. */
const CANTOS = {
  va: 1,
  /* Cuántos tramos hay de cada uno */
  N: { boca: 12, belgrano: 12, racing: 5, independiente: 7, olimpo: 3, villamitre: 3, tribuna: 12 },
  CL: { 'Boca Juniors': 'boca', Belgrano: 'belgrano', 'Racing Club': 'racing', Independiente: 'independiente', Olimpo: 'olimpo', 'Villa Mitre': 'villamitre' },
  /* De dónde sale cada grabación: [qué es, autor, licencia, enlace] */
  FTE: [
    ['Boca - River en la Bombonera, 5/5/2013', 'Lucas Lajous', 'CC BY 3.0', 'https://commons.wikimedia.org/wiki/File:River,_decime_qu%C3%A9_se_siente_-_5_May_2013.webm'], ['Boca - River en la Bombonera, 2013', 'lucho24', 'CC BY 3.0', 'https://commons.wikimedia.org/wiki/File:River,_decime_qu%C3%A9_se_siente.webm'],
    ['Belgrano - Boca, 12/04/2025 (tres grabaciones)', 'Atilio_Sanchez', 'CC BY 4.0', 'https://freesound.org/people/Atilio_Sanchez/'], ['Belgrano: apertura de la cancha', 'Atilio_Sanchez', 'CC BY 4.0', 'https://freesound.org/s/402659/'], ['Belgrano - River', 'Diego Otero', 'CC BY 3.0', 'https://commons.wikimedia.org/wiki/File:Belgrano_1_-_River_Plate_1_(c).webm'],
    ['Racing: antes del partido', 'Mahadeva', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Hinchada_de_Racing_Club.ogv'], ['Independiente - San Lorenzo, 15/06/2013', 'Virginia Fraga', 'CC BY 3.0', 'https://commons.wikimedia.org/wiki/File:Hinchada_Independiente_v_San_lorenzo_15-06-2013.webm'],
    ['Olimpo - Godoy Cruz, 20/11/2017', 'Sonoteca Bahía Blanca', 'CC BY-SA 3.0', 'https://archive.org/details/RegistroSBB139HinchadaDeOlimpo'], ['Villa Mitre, 11/06/2008', 'Sonoteca Bahía Blanca', 'CC BY-SA 3.0', 'https://archive.org/details/RegistroSBB039HinchadaDeFtbolClubAtllticoVillaMitre'], ['Pacífico de Bahía Blanca, 2015', 'Sonoteca Bahía Blanca', 'CC BY-SA 3.0', 'https://archive.org/details/RegistroSBB038HinchadaDeFtbolClubAtllticoPacafico']
  ],
  b: new Map(), esp: new Map(),
  /* Cada archivo avisa cuando bajó */
  llega(id, t) { this.esp.get(id)?.(t); this.esp.delete(id); },
  trae(id) {
    if (this.b.has(id)) return Promise.resolve(this.b.get(id)); return new Promise(ok => { const s = document.createElement('script'), fin = v => { s.remove(); ok(v); }; this.esp.set(id, async t => { try { const x = atob(t), a = new Uint8Array(x.length); for (let i = 0; i < a.length; i++) a[i] = x.charCodeAt(i); const c = SND.init(); if (!c) return fin(null); const b = await c.decodeAudioData(a.buffer); this.b.set(id, b); while (this.b.size > 8) this.b.delete(this.b.keys().next().value); fin(b); } catch { fin(null); } }); s.src = `data/cantos/${id}.js`; s.onerror = () => { this.esp.delete(id); fin(null); }; document.head.append(s); });
  },
  /* Qué hinchada canta en este partido: la del dueño de casa, o '' si no es argentino */
  de(P) { if (!this.va) return ''; if (P.m.sel) return P.neutral || P.mio ? '' : 'tribuna'; const i = P.E[0].i; return P.neutral || paisDe(i) !== 'Argentina' ? '' : this.CL[cn(i)] || 'tribuna'; },
  /* La lista del partido: los propios primero y, si son pocos, se completa con los de tribuna */
  lista(g, n) { const m = (k, n) => Array.from({ length: this.N[k] }, (_, i) => [Math.random(), `${k}-${i + 1}`]).sort((a, b) => a[0] - b[0]).map(x => x[1]).slice(0, n), L = m(g, n); return L.length < n && g !== 'tribuna' ? [...L, ...m('tribuna', n - L.length)] : L; },
  para(P) {
    this.corta(); const g = this.de(P); if (!g || !SND.on || !SND.amb) return; const yo = this.v = { L: this.lista(g, T3.nivel > 2 ? 8 : 5), i: 0, P, A: SND.amb }; yo.t = setTimeout(() => this.sigue(yo), 900);
  },
  /* Uno atrás del otro, con un respiro en el medio. Cuanto más contenta está la gente, más fuerte y más seguido */
  async sigue(yo) {
    if (this.v !== yo || SND.amb !== yo.A) return; const id = yo.L[yo.i++ % yo.L.length], b = SND.on && !document.hidden && !Jugada.pausa ? await this.trae(id) : null; if (this.v !== yo || SND.amb !== yo.A) return; const h = yo.P.hu ?? 60, c = SND.ctx; let d = 4;
    if (b && c && c.state === 'running') { const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = lerp(.20, .42, clamp(h / 100, 0, 1)) * SND.tam; s.connect(g).connect(SND.amb.f || SND.sal); s.start(); yo.s = s; yo.g = g; d = b.duration - 1.2 + SND.az(.3, lerp(9, 2.5, clamp(h / 100, 0, 1))); this.son = id; } yo.t = setTimeout(() => this.sigue(yo), d * 1000);
  },
  corta() { const v = this.v; this.v = null; if (!v) return; clearTimeout(v.t); if (v.g) try { v.g.gain.setTargetAtTime(0, SND.ctx.currentTime, .3); v.s.stop(SND.ctx.currentTime + 1.5); } catch { } },
  creditos() { const d = dialogo(`<h2>Cantos de las hinchadas</h2><p class="x">Grabaciones de uso libre. Se cortaron en tramos y se emparejó el volumen; las que piden compartir igual se comparten con la misma licencia.</p><ul class="ftes">${this.FTE.map(([q, a, l, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(q)}</a> · ${esc(a)} · ${l}</li>`).join('')}</ul><div class="bots"><button class="bt pri" data-cerrar>Cerrar</button></div>`, 1); $('[data-cerrar]', d).onclick = cierra; }
};
