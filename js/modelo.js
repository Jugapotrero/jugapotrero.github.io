/* Lee un modelo .glb (malla, esqueleto y movimientos) guardado como texto en data/, sin cargador externo.
   Así funciona igual abierto como archivo, en el servidor local y en la página. */
const MOD = {
  leer(b64) {
    const u = Uint8Array.from(atob(b64), c => c.charCodeAt(0)), d = new DataView(u.buffer), nj = d.getUint32(12, true);
    const J = JSON.parse(new TextDecoder().decode(u.subarray(20, 20 + nj))), base = 28 + nj;
    const CT = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, N = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
    const acc = i => { const a = J.accessors[i], v = J.bufferViews[a.bufferView], C = CT[a.componentType], n = N[a.type], o = base + (v.byteOffset || 0) + (a.byteOffset || 0), st = v.byteStride || 0, w = n * C.BYTES_PER_ELEMENT;
      if (!st || st === w) return { a: new C(u.buffer.slice(o, o + a.count * w)), n, norm: !!a.normalized };
      const r = new C(a.count * n); for (let k = 0; k < a.count; k++) r.set(new C(u.buffer.slice(o + k * st, o + k * st + w)), k * n); return { a: r, n, norm: !!a.normalized }; };
    const AT = { POSITION: 'position', NORMAL: 'normal', TEXCOORD_0: 'uv', JOINTS_0: 'skinIndex', WEIGHTS_0: 'skinWeight', COLOR_0: 'color' };
    const mallas = (J.meshes || []).map(m => ({ nom: m.name, partes: m.primitives.map(p => { const g = new T.BufferGeometry(); for (const k in p.attributes) if (AT[k]) { const q = acc(p.attributes[k]); g.setAttribute(AT[k], new T.BufferAttribute(q.a, q.n, q.norm)); } if (p.indices !== undefined) g.setIndex(new T.BufferAttribute(acc(p.indices).a, 1)); return { g, mat: J.materials?.[p.material]?.name || '' }; }) }));
    const clips = (J.animations || []).map(an => new T.AnimationClip(an.name, -1, an.channels.map(c => { const s = an.samplers[c.sampler], t = acc(s.input).a, v = acc(s.output), nd = J.nodes[c.target.node].name, P = c.target.path, F = v.a instanceof Float32Array ? v.a : Float32Array.from(v.a, x => Math.max(x / (v.a instanceof Int16Array ? 32767 : 127), -1)); return P === 'rotation' ? new T.QuaternionKeyframeTrack(nd + '.quaternion', t, F) : new T.VectorKeyframeTrack(nd + (P === 'scale' ? '.scale' : '.position'), t, F); })));
    return { J, acc, mallas, clips };
  },
  /* Esqueleto nuevo por jugador; las mallas y los movimientos se comparten */
  esqueleto(m) { const { J, acc } = m, sk = J.skins[0], ns = J.nodes.map(n => { const o = new T.Bone(); o.name = n.name; if (n.translation) o.position.fromArray(n.translation); if (n.rotation) o.quaternion.fromArray(n.rotation); if (n.scale) o.scale.fromArray(n.scale); return o; }); J.nodes.forEach((n, i) => (n.children || []).forEach(c => ns[i].add(ns[c]))); const inv = m.inv || acc(sk.inverseBindMatrices).a, bs = sk.joints.map(j => ns[j]), raiz = ns[J.scenes[0].nodes.find(i => { let ok = false; ns[i].traverse(x => { if (x === bs[0]) ok = true; }); return ok; })]; return { raiz, bs, sk: new T.Skeleton(bs, bs.map((_, i) => new T.Matrix4().fromArray(inv, i * 16))) }; }
};
