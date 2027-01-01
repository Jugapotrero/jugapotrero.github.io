/* Guardado: automático en el dispositivo, en la nube si la página lo permite, y por código */
const SV = {
  slot: 1, db: null, uid: null,
  get(n) { try { return localStorage.getItem('potrero:' + n); } catch { return null; } },
  put(n, v) { try { localStorage.setItem('potrero:' + n, v); return true; } catch { return false; } },
  del(n) { try { localStorage.removeItem('potrero:' + n); localStorage.removeItem('potrero:m' + n); } catch { } },
  meta() { return { id: S.id, nom: S.me.nom + ' ' + S.me.ape, club: cn(S.me.club), y: S.w.y, wk: S.w.wk, ovr: Math.round(ovr()), at: Date.now(), c: { k: S.me.pos === 'ARQ' ? arqK(kit(S.me.club)) : kit(S.me.club), ...RAS.mio() } }; },
  /* Mientras corre la semana solo se guarda en los puntos seguros (con f): después de vivirla y después de cada partido.
     S.med dice por dónde iba, así si se corta la página se retoma ahí y no se repite ni se pierde nada */
  no: 0,
  guardar(f) { if (this.no && !f) return true; S.rng = RNG.s; const ok = this.put(this.slot, PACK.texto(S)); this.put('m' + this.slot, JSON.stringify(this.meta())); try { RK.toca(); } catch (e) { console.warn('ranking', e); } return ok; },
  /* Navegadores donde la partida corre peligro. En iPhone, lo que guarda una página metida dentro de otra se borra al cerrar */
  riesgo() {
    if (this._ri !== undefined) return this._ri; const u = navigator.userAgent, ap = /Instagram/i.test(u) ? 'Instagram' : /FBAN|FBAV|FB_IAB/.test(u) ? 'Facebook' : /musical_ly|TikTok|Bytedance/i.test(u) ? 'TikTok' : /Twitter/i.test(u) ? 'X' : '', ios = /iPhone|iPad|iPod/.test(u) || /Macintosh/.test(u) && navigator.maxTouchPoints > 1; let ok = false, pro = false; try { pro = window.top === window; } catch { } const inst = navigator.standalone || matchMedia('(display-mode: standalone)').matches; try { localStorage.setItem('potrero:p', '1'); ok = localStorage.getItem('potrero:p') === '1'; localStorage.removeItem('potrero:p'); } catch { }
    return this._ri = !ok ? ['Este navegador no guarda partidas', 'Quizás estás en una ventana privada. Abrí el link en una ventana común o llevate tu código antes de cerrar.'] : ap ? ['Estás en el navegador de ' + ap, `Lo que juegues acá no aparece en ${ios ? 'Safari' : 'Chrome'} y se puede borrar. Tocá los tres puntitos y elegí abrirlo en el navegador.`] : ios && inst ? null : ios && pro ? ['Agregalo a tu pantalla de inicio', 'Hacelo antes de empezar: tocá Compartir y después “Agregar a inicio”. Se juega a pantalla completa y la partida queda guardada ahí. Si jugás desde Safari y pasás una semana sin entrar, se puede borrar.', 1] : ios ? ['En iPhone y iPad la partida se puede borrar', 'Pasa cuando cerrás el navegador. Antes de irte, copiá tu código y guardalo en Notas o en un chat con vos.'] : null;
  },
  sem: () => S.w.y * 60 + S.w.wk,
  retirados() { try { return JSON.parse(this.get('ret')) || []; } catch { return []; } },
  retirar(r) { const l = this.retirados(); l.unshift(r); this.put('ret', JSON.stringify(l.slice(0, 12))); },
  info(n) { try { return JSON.parse(this.get('m' + n)); } catch { return null; } },
  cargar(n) { const t = this.get(n); if (!t) return false; try { return this.poner(JSON.parse(t), n); } catch { return false; } },
  poner(o, n) { if (o) o = PACK.abre(o); if (!o || o.v !== 1 || !o.w || !o.me || o.w.lg.length !== DB.clubs.length) return false; S = o; RNG.s = o.rng || RNG.s; ponMundo(); CRUCE.rearma(); this.slot = n; return true; },
  async zip(t) { const b = await new Response(new Blob([t]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer(), u = new Uint8Array(b); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); },
  async unzip(t) { const b = Uint8Array.from(atob(t.replace(/\s/g, '')), c => c.charCodeAt(0)); return await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); },
  async init() { try { if (!window.claude?.use) return; const u = await window.claude.use('user'), db = await window.claude.use('db'); if (!u || !db) return; const id = await u.id(); if (!id) return; this.uid = id; this.db = db; window.dispatchEvent(new Event('nube')); } catch { } },
  /* Cada partida ocupa un documento índice y varios de 100 mil caracteres */
  col() { return this.db.collection('data/users/' + this.uid); },
  async subir() { const z = await this.zip(PACK.texto(S)), id = 'g' + Date.now().toString(36), N = 1e5, n = Math.ceil(z.length / N); for (let i = 0; i < n; i++) await this.col().doc(`${id}-${i}`).set({ d: z.slice(i * N, (i + 1) * N) }); let old = null; try { const s = await this.col().doc('partida').get(); old = s.exists ? s.data() : null; } catch { } S.fl.nube = 1; await this.col().doc('partida').set({ id, n, m: this.meta() }); if (old) for (let i = 0; i < old.n; i++) this.col().doc(`${old.id}-${i}`).delete().catch(() => { }); },
  async nubeInfo() { const s = await this.col().doc('partida').get(); return s.exists ? s.data() : null; },
  async bajar(m) { let z = ''; for (let i = 0; i < m.n; i++) { const s = await this.col().doc(`${m.id}-${i}`).get(); if (!s.exists) return false; z += s.data().d; } return JSON.parse(await this.unzip(z)); },
  /* Lugar para una partida que llega: el de esa misma carrera, o uno libre; 0 si no hay */
  lugar(id) { return [1, 2, 3].find(n => id && this.info(n)?.id === id) || [1, 2, 3].find(n => !this.info(n)) || 0; }
};
