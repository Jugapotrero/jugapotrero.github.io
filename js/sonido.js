/* Sonido: grabaciones de Mixkit (data/sonidos.js) mezcladas en vivo. Se bajan aparte para no demorar el arranque */
const SND = {
  on: true, ctx: null, b: {}, ini: {}, sal: null, loc: true, tam: 1, amb: null,
  init() {
    if (!this.on) return null;
    try {
      if (!this.ctx) { const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)(), k = c.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 4; k.release.value = .2; this.sal = c.createGain(); this.sal.gain.value = .9; this.sal.connect(k).connect(c.destination); this.fk = k; this.abre(); document.addEventListener('visibilitychange', () => document.hidden ? c.suspend().catch(() => { }) : this.on && c.resume().catch(() => { })); }
      if (this.ctx.state === 'suspended' && !document.hidden) this.ctx.resume().catch(() => { });
    } catch { this.on = false; return null; } return this.ctx;
  },
  /* Baja el archivo una sola vez; se decodifica recién con el primer toque, cuando el navegador deja sonar */
  baja() { return this.dl ||= new Promise(r => { const s = document.createElement('script'); s.src = 'data/sonidos.js'; s.onload = r; s.onerror = () => { this.dl = null; r(); }; document.head.append(s); }); },
  async abre() {
    await this.baja(); const D = window.SONIDOS; if (!D) return; await Promise.all(Object.entries(D).map(async ([n, t]) => {
      try { const x = atob(t), a = new Uint8Array(x.length); for (let i = 0; i < a.length; i++) a[i] = x.charCodeAt(i); const b = await this.ctx.decodeAudioData(a.buffer), d = b.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < .02) i++; this.ini[n] = Math.max(0, i / b.sampleRate - .003); this.b[n] = b; if (n === 'amb' && this.amb) this.ambiente(); } catch { }
    })); window.SONIDOS = null;
  },
  /* Toca un sonido: g volumen, v velocidad, p izquierda o derecha, t espera, lp corta agudos */
  da(n, { g = 1, v = 1, p = 0, t = 0, lp = 0 } = {}) {
    const c = this.init(), b = this.b[n]; if (!c || !b || c.state === 'closed') return; const s = c.createBufferSource(), a = c.createGain(); s.buffer = b; s.playbackRate.value = v; a.gain.value = g; let f = s;
    if (lp) { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = lp; f = f.connect(q); } f = f.connect(a); if (p && c.createStereoPanner) { const q = c.createStereoPanner(); q.pan.value = p; f = f.connect(q); } f.connect(this.sal); s.start(c.currentTime + t, this.ini[n]); return s;
  },
  az: (a, b) => a + Math.random() * (b - a),
  /* ---------- pelota ---------- */
  kick(f = .6) { const n = 'pat' + (1 + Math.floor(Math.random() * 3)); this.da(n, { g: .45 + f * .55, v: this.az(.94, 1.060) * (1.080 - f * .12) }); },
  bote(f = .5) { this.da('pique', { g: .2 + f * .6, v: this.az(.92, 1.080) }); }, manos() { this.da('manos', { g: .8, v: this.az(.9, 1) }); }, red() { this.da('red', { g: .7, v: this.az(.9, 1) }); }, palo() { this.da('palo', { g: .55, v: 1.350 }); this.da('caño', { g: .5, v: .8 }); },
  pito(n = 1) { if (n < 2) return this.da('pito', { g: .42 }); for (let i = 0; i < n - 1; i++) this.da('pitoC', { g: .42, t: i * .42 }); this.da('pito', { g: .42, t: (n - 1) * .42 }); },
  /* ---------- tribuna ---------- */
  gol() { const k = .35 + .65 * this.tam * (this.loc ? 1 : .6); this.da('gol', { g: .85 * k, p: -.25, v: this.az(.97, 1.030) }); this.da('gol2', { g: .6 * k, p: .3, t: .12 }); this.sube(1.800, 6); },
  uh() { const k = .35 + .65 * this.tam; this.da('uh', { g: .7 * k, v: this.az(.94, 1.040), p: this.az(-.3, .3) }); },
  lamento() { const k = .4 + .6 * this.tam; this.da('lamento', { g: .9 * k }); }, aplauso(g = .5) { this.da('aplauso', { g: g * (.4 + .6 * this.tam), v: this.az(.96, 1.040) }); },
  /* Murmullo de cancha durante el partido, con cantitos y bombos cada tanto. niv: categoría del local */
  cancha(niv, loc) { MUS.calla(); this.tam = [1, 1, .8, .58, .42, .34, .3][niv] ?? .3; this.loc = loc; this.amb = { n: .3 }; if (!this.init()) { this.amb = null; return; } this.ambiente(); clearTimeout(this.tc); this.tc = setTimeout(() => this.cantos(), 2500); },
  ambiente() { const A = this.amb, b = this.b.amb, c = this.ctx; if (!A || A.s || !b) return; const s = A.s = c.createBufferSource(), g = A.g = c.createGain(), pad = Math.max(0, b.duration - 16); s.buffer = b; s.loop = true; s.loopStart = pad; s.loopEnd = b.duration; g.gain.value = 0; const f = A.f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = A.hz || 20000; s.connect(f).connect(g).connect(this.sal); s.start(0, pad + Math.random() * 10); this.animo(A.n); },
  animo(n) { const A = this.amb; if (!A) return; A.n = n; if (A.g) A.g.gain.setTargetAtTime(n * this.tam, this.ctx.currentTime, .6); },
  /* Tapa el murmullo como si se escuchara desde adentro: hz es hasta qué agudo pasa (20000, sin tapar) */
  tapa(hz, s = .15) { const A = this.amb; if (!A) return; A.hz = hz; if (A.f) A.f.frequency.setTargetAtTime(hz, this.ctx.currentTime, s); },
  sube(k, s) { const A = this.amb; if (!A) return; const n = A.n; this.animo(Math.min(1, n * k)); setTimeout(() => this.amb === A && this.animo(n), s * 1000); },
  cantos() { if (!this.amb) return; if (this.on && !document.hidden) this.da(Math.random() < .6 && !CANTOS.v ? 'canto' : 'bombos', { g: .2 * this.tam, lp: 2600, p: this.az(-.5, .5) }); this.tc = setTimeout(() => this.cantos(), this.az(15, 30) * 1000); },
  sale() { MUS.toca(); clearTimeout(this.tc); CANTOS.corta(); const A = this.amb; this.amb = null; if (A?.s) { A.g.gain.setTargetAtTime(0, this.ctx.currentTime, .35); A.s.stop(this.ctx.currentTime + 2); } },
  /* ---------- menúes ---------- */
  tap() { this.da('toque', { g: .4 }); }, tick() { this.da('toque', { g: .28, v: 1.250 }); }, ok() { this.tap(); }, pasa() { this.da('pasa', { g: .3 }); }, toca() { this.da('elige', { g: .4 }); this.sube(1.500, 3); }, plata() { this.da('plata', { g: .7 }); }
};
/* Música del menú: suena en la portada y entre partido y partido, y se apaga al entrar a la cancha.
   Va en un <audio> aparte (así no se decodifica entera en memoria) y se empalma con otra copia para que el final no se note */
const MUS = {
  VOL: .3, EMP: 1.600, el: null, hay: false, quiere: true,
  get on() { try { return localStorage.getItem('potrero:mus') !== '0'; } catch { return true; } },
  set on(v) { try { localStorage.setItem('potrero:mus', v ? '1' : '0'); } catch { } v ? this.toca() : this.calla(.3); },
  baja() { return this.dl ||= new Promise(r => { const s = document.createElement('script'); s.src = 'data/musica.js'; s.onload = () => { try { const x = atob(window.MUSICA), a = new Uint8Array(x.length); for (let i = 0; i < a.length; i++) a[i] = x.charCodeAt(i); window.MUSICA = null; this.url = URL.createObjectURL(new Blob([a], { type: 'audio/mpeg' })); } catch { } r(); }; s.onerror = () => { this.dl = null; r(); }; document.head.append(s); }); },
  async toca() {
    this.quiere = true; if (!this.on || !SND.on || document.hidden) return; const c = SND.init(); if (!c) return; await this.baja(); if (!this.url || !this.quiere || !this.on || !SND.on) return;
    if (!this.el) { this.g = c.createGain(); this.g.gain.value = 0; this.g.connect(c.destination); this.el = [0, 1].map(() => { const a = new Audio(this.url), g = c.createGain(); a.preload = 'auto'; c.createMediaElementSource(a).connect(g).connect(this.g); a.gn = g; a.ontimeupdate = () => { if (a === this.el[this.k] && a.duration && a.currentTime > a.duration - this.EMP) this.empalma(); }; return a; }); this.k = 0; }
    const a = this.el[this.k]; clearTimeout(this.tp); this.g.gain.cancelScheduledValues(c.currentTime); this.g.gain.setTargetAtTime(this.VOL, c.currentTime, .5); if (a.paused) { a.gn.gain.value = 1; try { await a.play(); this.hay = true; } catch { this.hay = false; } }
  },
  empalma() { const c = SND.ctx, a = this.el[this.k], b = this.el[this.k = 1 - this.k], t = c.currentTime; b.currentTime = 0; b.gn.gain.cancelScheduledValues(t); b.gn.gain.setValueAtTime(0, t); b.gn.gain.linearRampToValueAtTime(1, t + .5); a.gn.gain.setValueAtTime(1, t); a.gn.gain.linearRampToValueAtTime(0, t + this.EMP); b.play().catch(() => { }); setTimeout(() => { if (a !== this.el[this.k]) a.pause(); }, this.EMP * 1000 + 100); },
  calla(s = .8) { this.quiere = false; if (!this.el) return; const c = SND.ctx; this.g.gain.cancelScheduledValues(c.currentTime); this.g.gain.setTargetAtTime(0, c.currentTime, s / 3); clearTimeout(this.tp); this.tp = setTimeout(() => { if (!this.quiere || !this.on || !SND.on) this.el.forEach(a => a.pause()); }, s * 1000 + 200); this.hay = false; }
};
if (typeof document !== 'undefined' && document.head) {
  addEventListener('load', () => { setTimeout(() => SND.baja(), 1200); setTimeout(() => MUS.on && MUS.baja(), 3500); });
  /* El navegador deja sonar recién con el primer toque */
  for (const e of ['pointerup', 'keydown']) document.addEventListener(e, () => { if (!MUS.hay && MUS.quiere) MUS.toca(); }, true);
  document.addEventListener('visibilitychange', () => { if (!MUS.el) return; if (document.hidden) MUS.el.forEach(a => a.pause()); else if (MUS.quiere) MUS.toca(); });
}
