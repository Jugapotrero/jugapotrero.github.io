/* El video de la portada: un pibe en el potrero le pega a la pelota y la patada termina en un estadio. Se hizo en Blender (tools/blender/portada).
   Hay una versión parada para el celular y una acostada para la compu. Si no se puede reproducir, queda la escena 3D de siempre */
const PORT = {
  v: null, falla: false,
  cual: () => innerWidth / innerHeight < .85 ? 'cel' : 'compu',
  /* Devuelve true si la portada queda a cargo del video */
  monta(el) {
    if (this.falla || !el) return false; const q = this.cual(); el.classList.remove('con3d'); if (this.v?.dataset.q === q && this.v.parentNode === el) { this.sigue(); return true; } this.v?.remove(); if (T3.cv?.parentNode === el) T3.soltar?.();
    const v = this.v = document.createElement('video'); v.className = 'pvid'; v.dataset.q = q; v.muted = v.loop = v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.preload = 'auto'; v.poster = `data/portada-${q}.jpg`; /* el video pesa como todo lo demás junto: queda la foto hasta que llegó lo que hace falta para jugar */ setTimeout(() => BAJA.tras(5, () => { if (this.v !== v || !v.isConnected) return; v.src = `data/portada-${q}.mp4`; this.sigue(); }), 900); v.onerror = () => { if (this.v !== v) return; this.falla = true; this.quita(); if (document.body.dataset.m === 'port') V3.portada(el); }; el.append(v); this.sigue(); return true;
  },
  /* Con movimiento reducido queda el primer cuadro quieto */
  sigue() { const v = this.v; if (!v || !v.src || matchMedia('(prefers-reduced-motion: reduce)').matches) return; v.play().catch(() => { /* algunos celulares esperan el primer toque */ document.addEventListener('pointerup', () => v.isConnected && v.play().catch(() => { }), { once: true }); }); },
  quita() { const v = this.v; this.v = null; if (v) { v.pause(); v.removeAttribute('src'); v.load(); v.remove(); } }
};
let portT = 0; addEventListener('resize', () => { clearTimeout(portT); portT = setTimeout(() => { if (PORT.v && document.body.dataset.m === 'port') PORT.monta($('#fondo')); }, 250); });
document.addEventListener('visibilitychange', () => { if (PORT.v) document.hidden ? PORT.v.pause() : PORT.sigue(); });
