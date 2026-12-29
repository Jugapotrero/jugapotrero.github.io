/* Notas de parche: al abrir el juego, una sola vez por versión, a los que ya tenían una carrera. También se ven tocando la versión en el inicio.
   Cada versión que se publica lleva las suyas, la más nueva arriba (tools/pagina.js no arma una versión sin notas).
   a: lo que se arregló · n: lo nuevo */
const NOTAS = {
  L: [
    { v: '0.2.4', f: '29 de diciembre', n: ['El quite ahora también es con stick: el delantero te encara y te amaga con el cuerpo. Mirá la pelota: cuando se mueve de verdad, movés el stick para ese lado y se la sacás.', 'Si le leés la jugada entera salís de contra con ventaja. Si te apurás, te pasa, y a veces de caño.', 'En la compu, el quite se juega con las flechas o con el mouse.', 'Compartir el gol: después de meterla, tocá el botón y te arma un video vertical con la repetición, el festejo, los escudos y el relato, listo para WhatsApp o Instagram.'] },
    { v: '0.2.3', f: '28 de diciembre', n: ['Uno a uno con stick: cuando te encara un rival, la cámara baja y dibujás el amague a la derecha de la pantalla. En la compu también sale con las flechas.', 'Diez amagues con su movimiento: enganche, caño, sombrero, pisada, elástica, bicicleta, ruleta, la boba, doble bicicleta y la calesita. Los más difíciles suman más.', 'Mirá cómo está parado el rival: no todos los amagues sirven siempre, y si repetís el mismo te lo aprende.'] },
    { v: '0.2.2', f: '28 de diciembre', a: ['La apilada, rehecha: los rivales salen a cortarte y se tiran de verdad, y vos los pasás con un cambio de dirección. Antes se te pegaban y parecía que te dejaban pasar.', 'El verde de la apilada coincide con el momento en que el rival va a la pelota, y hay más tiempo entre uno y otro.'] },
    { v: '0.2.1', f: '28 de diciembre', n: ['Bebidas energéticas: ahora cada gol tiene un 25 % de chances de darte una. Antes era una fija por gol. Por ser la figura seguís ganando una segura.'] },
    { v: '0.2', f: '28 de diciembre', n: ['Jugada nueva, la apilada: te salen tres y tenés que tocar ▲ cuando el aro se pone verde. Si los pasás a los tres, mano a mano con el arquero.', 'Sponsors con marcas reales: de tu provincia en las categorías de abajo, nacionales en Primera y multinacionales en Europa. También en los carteles de la cancha.', 'Stamina en el partido: elegís esfuerzo mínimo, medio o máximo, y eso cambia cuántas jugadas te tocan. Si te quedás sin aire, te sacan.', 'Bebidas energéticas: arrancás con diez, ganás una por gol y otra por ser la figura, y las comprás con las fichas que dan los partidos ganados y los títulos.'] },
    { v: '0.1.2', f: '28 de diciembre', n: ['Estas notas: cada vez que cambie algo, te lo contamos al abrir el juego.'] },
    { v: '0.1.1', f: '28 de diciembre', a: ['El entrenamiento “Ida y vuelta” se congelaba al pisar la primera línea. Ahora se juega entero.'] },
    { v: '0.1', f: '28 de diciembre', a: ['Si se corta la página en medio de la semana, seguís desde el último partido.', 'Ganar la primera fecha ya no te hace bajar puestos en la tabla.', 'La tanda de penales te dice de qué torneo es.'], n: ['Caídas con física: en las faltas, las barridas y cuando el arquero aterriza.', 'Luz nueva en el vestuario y en las tribunas.', 'El código para llevarte la carrera ahora entra en un WhatsApp.'] }
  ],
  /* 0.1.10 es más nueva que 0.1.9 */
  mayor(a, b) { const p = x => String(x || '0').split('.').map(Number), [x, y] = [p(a), p(b)]; for (let i = 0; i < 4; i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0; } return false; },
  html(L) { return `<p class="quien">Notas de parche</p><h2>Qué cambió</h2>${L.map(x => `<section class="npa"><h3>Versión ${x.v}<small>${x.f}</small></h3>${[['a', 'Se arregló'], ['n', 'Nuevo']].map(([k, t]) => x[k]?.length ? `<p><b>${t}</b></p><ul>${x[k].map(q => `<li>${q}</li>`).join('')}</ul>` : '').join('')}</section>`).join('')}<button class="bt pri gde" data-cerrar>A la cancha</button>`; },
  ver(L = this.L) { const d = dialogo(this.html(L), 1, 'notas'); $('[data-cerrar]', d).onclick = cierra; return d; },
  /* Al arrancar. El que entra por primera vez no necesita saber qué se arregló */
  abre() {
    if (!window.VERSION || capa.innerHTML || S || crea) return; const u = SV.get('ver'); if (u === window.VERSION) return; const viejo = u || [1, 2, 3].some(n => SV.info(n)); SV.put('ver', window.VERSION); if (!viejo) return;
    const L = this.L.filter(x => !this.mayor(x.v, window.VERSION) && this.mayor(x.v, u || '0.1')); /* la 0.1 no anotaba qué versión habías visto */ if (L.length) this.ver(L);
  }
};
