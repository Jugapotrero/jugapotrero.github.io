/* Profundidad: lo que hace que la imagen no se vea plana, todo dentro de los dibujos que ya se hacían (ninguna pasada extra).
   - El público va más apagado, menos nítido y más oscuro hacia arriba, así no compite con los jugadores.
   - Un poco de bruma del color del cielo entre la cancha y la tribuna.
   - Un filo de luz en el contorno de los jugadores.
   - El pasto con una zona iluminada y el primer plano más oscuro.
   - Un ajuste final de contraste, con sombras frías y luces cálidas.
   k va de 0 (como antes) a 1 */
const HONDO = {
  k: 1,
  va() { return this.k > 0 && T3.nivel > 1; },
  uF: { value: null },
  FILO: [[1, .97, .88, .5], [1, .62, .34, 1], [.62, .74, 1, .85]],
  /* contraste en curva: se despegan claros y oscuros sin quemarse; apenas frío en lo más oscuro y cálido en lo más claro */
  tono() { const k = this.k; T.ShaderChunk.tonemapping_pars_fragment = T.ShaderChunk.tonemapping_pars_fragment.replace(/vec3 CustomToneMapping\([^)]*\)\s*\{[^}]*\}/, `vec3 CustomToneMapping(vec3 color){vec3 c=ACESFilmicToneMapping(color);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(c,c*c*(3.-2.*c),${(.34 * k).toFixed(3)});c+=vec3(-.003,.0,.005)*${k.toFixed(3)}*(1.-smoothstep(.0,.16,l));c*=mix(vec3(1.),vec3(1.05,1.015,.94),smoothstep(.45,.95,l)*${k.toFixed(3)});return clamp(c,0.,1.);}`); },
  bruma(h) { return this.va() ? [lerp(190, 32, this.k), lerp(620, [440, 470, 430][h], this.k)] : [190, 620]; },
  gente(E, s) { if (!this.va()) return; const k = this.k, h = E.hora || 0; s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', T.ShaderChunk.map_fragment.replace('texture2D( map, vMapUv )', `texture2D( map, vMapUv, ${(1.2 * k).toFixed(2)}*(1.-smoothstep(34.,70.,length(vG-cameraPosition))) )`)).replace('#include <opaque_fragment>', `float gl=dot(outgoingLight,vec3(.3,.59,.11));outgoingLight=mix(outgoingLight,vec3(gl),${(.24 * k).toFixed(3)})*mix(${lerp(1, [.70, .68, .62][h], k).toFixed(3)},${lerp(1, [.30, .27, .22][h], k).toFixed(3)},smoothstep(1.5,17.,vG.y));\n#include <opaque_fragment>`); },
  /* desde arriba (más de 60 m) la cancha queda pareja, para que se lea bien el pase */
  /* nub: nubes que oscurecen de a manchones grandes, solo de día · lz: la zona del área, donde se juega · fo: el primer plano */
  pasto(E) { if (!this.va()) return ''; const k = this.k, h = E.hora || 0, sol = h === 0 && (E.clima || 'sol') === 'sol', [r, g, b] = [[1.24, 1.19, .98], [1.34, 1.14, .88], [1.26, 1.30, 1.22]][h], llu = (E.clima || 'sol') !== 'sol', bo = llu ? .84 : [.80, .78, .62][h]; return `{vec2 ce2=vW.xz-vec2(0.,vW.z>52.5?94.:11.);float lz=exp(-dot(ce2,ce2*vec2(.8,1.))/${h === 2 ? '430.' : '620.'}),cz=length(vW-cameraPosition),fo=smoothstep(2.,17.,cz);vec3 luz=mix(vec3(${bo}),vec3(${r},${g},${b}),lz)*mix(${llu ? '.80' : '.60'},1.,fo)${sol ? '*mix(.66,1.06,smoothstep(.40,.58,texture2D(pasto,vW.xz*.0065+.17).a))' : ''};diffuseColor.rgb*=mix(vec3(1.),luz,${k.toFixed(2)}*(1.-smoothstep(45.,75.,cz)));}`; },
  hora(h) { this.uF.value ||= new T.Color(); const [r, g, b, f] = this.FILO[h] || [1, 1, 1, .3]; this.uF.value.setRGB(r * f * this.k, g * f * this.k, b * f * this.k); },
  filo(m) { if (!this.va()) return; if (!this.uF.value) this.hora(0); m.userData.filo = 1; const u = this.uF; m.onBeforeCompile = s => { if (s.envMap || m.envMap) REFLE.corta(s); s.uniforms.filo = u; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 filo;').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n{float fl=1.-saturate(dot(geometryNormal,geometryViewDir));fl*=fl*fl;reflectedLight.directSpecular+=filo*fl*smoothstep(-.35,.55,geometryNormal.y);}'); }; m.customProgramCacheKey = () => 'filo' + (m.envMap ? 1 : 0); }
};
