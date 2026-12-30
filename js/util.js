/* Lienzo de trabajo. Vive en la memoria común y no en la placa de video: con cientos de camisetas y carteles, el navegador del celular
   se quedaba sin lugar en la placa, se trababa y hasta rompía las letras de la página */
const lapiz = c => c.getContext('2d', { willReadFrequently: true });
/* Utilidades compartidas: azar con semilla, formato, íconos y camisetas */
/* Los archivos pesados (jugador, escudos, camisetas, sonidos) bajan de a dos y por orden de importancia: todos juntos, con poca señal, no llegaba ninguno.
   pide(nombre en data/, cómo saber que llegó, orden) → { ya: espera como mucho dos intentos, fin: espera a que llegue de verdad }. El que falla se vuelve a pedir */
const BAJA = {
  L: [], n: 0, MAX: 2, de: {},
  pide(f, hay, pr = 5) {
    if (this.de[f]) return this.de[f]; const x = this.de[f] = { f, hay, pr, k: 0 }; x.ya = new Promise(r => x._ya = r); x.fin = new Promise(r => x._fin = r); this.L.push(x); queueMicrotask(() => this.sigue()); return x;
  },
  sigue() {
    while (this.n < this.MAX) {
      const x = this.L.sort((a, b) => a.pr - b.pr)[0]; if (!x) break; this.L.shift(); this.n++; x.k++; let hecho = 0; const s = document.createElement('script'), listo = ok => {
        if (hecho) return; hecho = 1; clearTimeout(tm); this.n--; if (ok) { x.ok = 1; x._ya(true); x._fin(true); this.V = this.V?.filter(v => !v()); } else { if (x.k > 1) x._ya(false); if (x.k < 12) setTimeout(() => { this.L.push(x); this.sigue(); }, Math.min(20000, 1000 * 2 ** (x.k - 1))); } this.sigue();
      }, tm = setTimeout(() => listo(false), 90000); s.src = `data/${x.f}.js` + (x.k > 1 ? '?r=' + x.k : ''); s.onerror = () => listo(false); s.onload = () => listo(!!x.hay()); document.head.append(s);
    }
  },
  /* Hace f recién cuando llegó todo lo que está antes de ese orden */
  tras(pr, f) { const v = () => { if (Object.values(this.de).some(x => !x.ok && x.pr < pr)) return false; f(); return true; }; if (!v()) (this.V ||= []).push(v); }
};
const $ = (q, r = document) => r.querySelector(q);
const $$ = (q, r = document) => [...r.querySelectorAll(q)];
/* Nombre de un club dentro de una caja angosta: la letra se achica según la palabra más larga (ver .nom en el CSS) */
const nomC = t => `<span class="nom" style="--l:${Math.max(6, ...String(t).split(' ').map(x => x.length))}">${esc(t)}</span>`;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

/* mulberry32: el estado viaja en la partida, así un guardado sigue igual */
const RNG = {
  s: (Date.now() ^ 0x9e3779b9) >>> 0,
  next() { let t = this.s = (this.s + 0x6D2B79F5) >>> 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
};
const rnd = (a = 1, b) => b === undefined ? RNG.next() * a : a + RNG.next() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const chance = p => RNG.next() < p;
const pick = a => a[Math.floor(RNG.next() * a.length)];
const gauss = (m = 0, s = 1) => m + s * Math.sqrt(-2 * Math.log(1 - RNG.next())) * Math.cos(6.283185 * RNG.next());
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(RNG.next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const poisson = l => { let k = 0, p = 1; const e = Math.exp(-l); do { k++; p *= RNG.next(); } while (p > e); return k - 1; };
function wpick(list, w) { let t = 0; const ws = list.map(x => { const v = Math.max(0, w(x)); t += v; return v; }); let r = RNG.next() * t; for (let i = 0; i < list.length; i++) { r -= ws[i]; if (r <= 0) return list[i]; } return list[list.length - 1]; }

/* La plata va siempre en miles de pesos */
function plata(k) {
  const s = k < 0 ? '−' : ''; k = Math.abs(k); if (!Math.round(k)) return '$ 0';
  if (k >= 1e6) return s + '$ ' + (k / 1e6).toLocaleString('es-AR', { maximumFractionDigits: 2 }) + ' mil M';
  if (k >= 1000) return s + '$ ' + (k / 1000).toLocaleString('es-AR', { maximumFractionDigits: k >= 1e5 ? 0 : 1 }) + ' M';
  return s + '$ ' + Math.round(k).toLocaleString('es-AR') + ' mil';
}
const gente = n => n >= 1e6 ? (n / 1e6).toLocaleString('es-AR', { maximumFractionDigits: 1 }) + ' M' : n >= 1e4 ? Math.round(n / 1000) + ' mil' : Math.round(n).toLocaleString('es-AR');
const nota = x => x.toLocaleString('es-AR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/* Íconos propios, trazo simple */
const IC = {
  conf: 'M12 8.800a3.200 3.200 0 1 0 0 6.400a3.200 3.200 0 1 0 0-6.400M10.300 3h3.400l.5 2.500 1.900 1.100 2.400-.9 1.700 3-1.900 1.700v2.200l1.900 1.700-1.700 3-2.400-.9-1.900 1.100-.5 2.500h-3.400l-.5-2.500-1.900-1.100-2.400.9-1.700-3 1.900-1.700v-2.200L3.900 8.700l1.700-3 2.400.9 1.900-1.100z',
  ent: 'M12 3 6.500 20h11zM3 20h18M9 13h6',
  fis: 'M13 2 5 13h6l-1 9 8-12h-6z', cab: 'M12 3a7 7 0 0 0-7 7c0 2.6 1.4 4.3 3 5.600V21h7v-3h2.500v-4.500L20 12l-1.500-2.500A6.700 6.700 0 0 0 12 3z',
  ves: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 19c0-3 2.500-5 6-5s6 2 6 5zm13.500 0H22c0-3-2.200-5-6-5', dt: 'M7 3h10v18H7zM10 3v3h4V3M10 11h4m-4 4h4',
  hin: 'M4 21V4m0 0c5-3 8 3 16 0v9c-8 3-11-3-16 0', luj: 'M6 4h12l4 6-10 11L2 10zM2 10h20M9 10l3 11 3-11-3-6z', fam: 'M12 2.500l2.900 6.100 6.600.900-4.800 4.600 1.200 6.600L12 17.500l-5.900 3.200 1.200-6.600L2.500 9.500l6.600-.900z',
  casa: 'M3 11 12 3l9 8v10h-6v-6H9v6H3z', copa: 'M7 3h10v6a5 5 0 0 1-10 0zM7 5H3c0 4 2 6 4 6m10-6h4c0 4-2 6-4 6M12 14v4m-4 3h8', bolso: 'M3 8h18v12H3zM8 8V4h8v4', yo: 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-5 3.500-7.500 8-7.500s8 2.500 8 7.500z', vida: 'M3 6h18v13H3zM3 10h18M7 15h4',
  comp: 'M12 15V3m-5 5 5-5 5 5M5 12v8h14v-8', pausa: 'M8 5v14M16 5v14', son: 'M4 9v6h4l5 4V5L8 9zM16 9c1.500 2 1.500 4 0 6', mute: 'M4 9v6h4l5 4V5L8 9zM16 9l5 6m0-6-5 6', eng: 'M4 7h10m4 0h2M4 12h2m4 0h10M4 17h8m4 0h4M16 5v4M8 10v4m6 1v4', flecha: 'M5 12h14m-6-6 6 6-6 6', tilde: 'M4 12l5 5L20 6', tel: 'M7 2h10v20H7zM10.500 19h3', cal: 'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4', x: 'M5 5l14 14M19 5 5 19', cambia: 'M4 8h13l-4-4M20 16H7l4 4', nube: 'M7 18a4.500 4.500 0 0 1 0-9 6 6 0 0 1 11.500 1.500A3.800 3.800 0 0 1 18 18z'
};
const ico = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`;

/* Camiseta del club: la real si está (js/ropa.js), o una con sus colores. En grande va con tela, escudo, marca y sponsor */
let _sh = 0;
function camiseta(k, size = 40, num = '', solo) {
  if (!solo && k.i !== undefined && size <= 30 && ESC.hay(k.i)) return escudo(k.i, size);
  if (KIT.hay(k) && size >= 60) { const id = 'ka' + ++_sh; return `<svg class="cami" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true"><image id="${id}" href="${KIT.foto(k.i, () => document.getElementById(id)?.setAttribute('href', KIT.foto(k.i)))}" x="-10" y="7" width="84" height="49.600"/></svg>`; }
  if (KIT.hay(k)) return `<svg class="cami" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true"><image href="${KIT.url(k.i)}" x="-10" y="7" width="84" height="49.600"/>${num ? `<text x="32" y="49" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" stroke="#111" stroke-width="4" paint-order="stroke">${num}</text>` : ''}</svg>`;
  const [t, a, b] = k, id = 'sh' + (++_sh), A = '#' + a, B = '#' + b; let p = '';
  if (t === 'v') p = [14, 26, 38, 50].map(x => `<rect x="${x - 3}" y="0" width="6" height="64" fill="${B}"/>`).join('');
  if (t === 'h') p = [18, 32, 46, 60].map(y => `<rect x="0" y="${y - 4}" width="64" height="7" fill="${B}"/>`).join('');
  if (t === 'f') p = `<rect x="0" y="24" width="64" height="13" fill="${B}"/>`;
  if (t === 'b') p = `<path d="M10 4h12l34 56H42z" fill="${B}"/>`;
  if (t === 'm') p = `<rect x="32" y="0" width="32" height="64" fill="${B}"/>`;
  if (t === 'w') p = `<path d="M14 6h11l7 24 7-24h11L36 50h-8z" fill="${B}"/>`;
  const d = 'M22 4c3 5 17 5 20 0l10 4 10 14-9 7-5-5v36H16V24l-5 5-9-7L12 8z';
  return `<svg class="cami" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true"><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><rect width="64" height="64" fill="${A}"/>${p}</g><path d="${d}" fill="none" stroke="rgba(10,12,16,.55)" stroke-width="2.500" stroke-linejoin="round"/>${t === 'l' ? `<path d="M22 4c3 5 17 5 20 0" fill="none" stroke="${B}" stroke-width="4"/>` : ''}${num ? `<text x="32" y="44" text-anchor="middle" font-size="24" font-weight="800" fill="#fff" stroke="#111" stroke-width="4" paint-order="stroke">${num}</text>` : ''}</svg>`;
}
/* Vibración corta en el celular. Se apaga desde Ajustes */
const vib = p => { try { if (S?.cfg?.vib !== 0) navigator.vibrate?.(p); } catch { } };
const lumi = h => { const n = parseInt(h, 16); return (n >> 16) * .299 + (n >> 8 & 255) * .587 + (n & 255) * .114; };
const hx = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; };
