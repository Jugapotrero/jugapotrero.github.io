/* Clubes de ligas regionales sumados a mano. Van siempre al final y en este orden: agregar nuevos abajo, de a cuatro, nunca en el medio,
   porque las carreras guardadas recuerdan a cada club y jugador por su lugar en la lista.
   LIFUNE 2026 (categorías A y B) y LIFUNE Sur: Wikipedia en español, Diario Río Negro y Once Patagónico. Colores según el escudo; los planteles son inventados.
   [nombre, completo, ciudad, provincia, estadio, capacidad, liga, dibujo, color 1, color 2, nivel, apodo] */
window.REGIONAL = [
  ['Lácar', 'Club Social y Deportivo Lácar', 'San Martín de los Andes', 'Neuquén', '', 900, 'LIFUNE Sur', 'f', 'd3202c', 'ffffff', 38.500, ''],
  ['Embajador de los Andes', 'Club Embajador de los Andes', 'San Martín de los Andes', 'Neuquén', 'Municipal de San Martín de los Andes', 1200, 'LIFUNE Sur', 'l', '15171c', 'f4d51d', 39.500, ''],
  ['Cumbres', 'Cumbres Club', 'San Martín de los Andes', 'Neuquén', '', 700, 'LIFUNE Sur', 'v', '27407f', 'ffffff', 38.500, ''],
  ['CEOS', 'CEOS Fútbol Club', 'Junín de los Andes', 'Neuquén', '', 800, 'LIFUNE Sur', 'm', 'd3202c', '15171c', 39.800, ''],
  ['Don Bosco (Junín de los Andes)', 'Asociación Civil, Social, Cultural y Deportivo Don Bosco', 'Junín de los Andes', 'Neuquén', 'Municipal Ciudad de Junín de los Andes', 4000, 'LIFUNE Sur', 'b', '3a22b0', 'ffffff', 40, 'Donbo'],
  ['Deportivo Lonquimay', 'Club Deportivo Lonquimay', 'Junín de los Andes', 'Neuquén', '', 600, 'LIFUNE Sur', 'v', 'f08a24', 'ffffff', 37, ''],
  ['Petrolero Argentino', 'Club Social y Deportivo Petrolero Argentino', 'Plaza Huincul', 'Neuquén', '30 de Septiembre', 3000, 'LIFUNE', 'l', 'f07a14', '15171c', 42.500, ''],
  ['Centenario', 'Asociación Deportiva Centenario', 'Centenario', 'Neuquén', 'El Gigante del Barrio Sarmiento', 6000, 'LIFUNE', 'l', '15171c', '2f7fd6', 41, 'ADC'],
  ['Pacífico (Neuquén)', 'Club Atlético Pacífico', 'Neuquén', 'Neuquén', '', 1200, 'LIFUNE', 'v', 'd8e02a', '15171c', 39.500, ''],
  ['Patagonia', 'Asociación Civil, Deportiva y Cultural Patagonia', 'Neuquén', 'Neuquén', 'Ciudad Deportiva', 1500, 'LIFUNE', 'l', '2b3f9e', 'ffffff', 40, ''],
  ['Don Bosco (Zapala)', 'Asociación Club Barrio Don Bosco', 'Zapala', 'Neuquén', 'Club Don Bosco', 1000, 'LIFUNE', 'l', '27408f', 'ffffff', 39.500, ''],
  ['Unión Vecinal', 'Club Unión Vecinal', 'Neuquén', 'Neuquén', '', 800, 'LIFUNE', 'v', 'ffffff', '159a48', 40, ''],
  ['Unión (Zapala)', 'Club Social y Deportivo Unión', 'Zapala', 'Neuquén', 'La Jaula', 1000, 'LIFUNE', 'l', 'c8e04a', '1f6b3c', 38.500, ''],
  ['Confluencia', 'Club Social y Deportivo Confluencia', 'Neuquén', 'Neuquén', 'José del Carmen Curilef', 700, 'LIFUNE', 'm', '7a1f2c', '23408c', 38, ''],
  ['Eucalipto Blanco', 'Asociación Comunitaria Eucalipto Blanco del Limay', 'Neuquén', 'Neuquén', 'Del Limay', 500, 'LIFUNE', 'l', '4a90d9', 'ffffff', 37, ''],
  ['Añelo', 'Club Atlético Añelo', 'Añelo', 'Neuquén', 'Polideportivo Municipal de Añelo', 800, 'LIFUNE', 'l', '3f9e4f', '15171c', 37.500, ''],
  ['Los Canales', 'Club Social y Deportivo Los Canales', 'Plottier', 'Neuquén', 'Camping Nepen Hue', 500, 'LIFUNE', 'l', '2f6fa8', 'd3202c', 36.500, ''],
  ['Bicicross', 'Club Bicicross', 'Senillosa', 'Neuquén', 'Municipal de Senillosa', 800, 'LIFUNE', 'm', 'ffffff', '4a1fd6', 37, ''],
  ['San Lorenzo (Neuquén)', 'Club Social y Deportivo San Lorenzo', 'Neuquén', 'Neuquén', 'Don Pastor Gutiérrez', 900, 'LIFUNE', 'v', '1b3f94', 'd3202c', 38.500, ''],
  ['Esperanza (Rincón de los Sauces)', 'Club Atlético Esperanza', 'Rincón de los Sauces', 'Neuquén', '', 500, 'LIFUNE', 'v', 'ffffff', '159a48', 38, ''],
  ['Villa Iris', 'Club Atlético Villa Iris', 'Neuquén', 'Neuquén', 'Ciudad Deportiva', 600, 'LIFUNE', 'v', '0b6b38', '15171c', 37, ''],
  ['Sapere', 'Club Social y Deportivo Sapere', 'Neuquén', 'Neuquén', '', 700, 'LIFUNE', 'l', 'ffffff', 'd3202c', 37.500, ''],
  ['Atlético Neuquén', 'Club Atlético Neuquén', 'Neuquén', 'Neuquén', 'General San Martín', 1500, 'LIFUNE', 'v', 'ef4a1c', '3a22d0', 38.500, ''],
  ['Rivadavia (Cutral Có)', 'Club Atlético Rivadavia', 'Cutral Có', 'Neuquén', '', 700, 'LIFUNE', 'l', '27348b', 'ffffff', 37, '']
];
/* Correcciones a clubes que ya estaban: liga con su nombre y colores según el escudo */
window.REGFIX = { 'Deportivo Rincón': [], 'San Patricio': ['v', 'f08a24', 'ffffff'], Maronese: [], 'Independiente (Neuquén)': ['b', 'd3202c', 'ffffff'], 'Río Grande': ['m', '15171c', '5fb0e8'], Alianza: ['l', '4fb8e8', '15171c'] };
