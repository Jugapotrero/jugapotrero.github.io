/* Selecciones: figuras de cada país, últimos partidos y cruces con Argentina.
   Las figuras se buscan por nombre y año de nacimiento en los planteles; cuando se retiran, entra el mejor juvenil surgido en ese país */
const FIGP = {
  'Argentina': 'Julián Alvarez|2000,Lautaro Martínez|1997,Enzo Fernández|2001,Alexis Mac Allister|1998,Cristian Romero|1998,Nico Paz|2004,Lisandro Martínez|1998,Franco Mastantuono|2007',
  'Brasil': 'Vinícius Júnior|2000,Raphinha|1996,Gabriel Magalhães|1997,Bruno Guimarães|1997,Rodrygo|2001,Estêvão|2007,Endrick|2006,Neymar|1992',
  'Uruguay': 'Federico Valverde|1998,Ronald Araújo|1999,Giorgian de Arrascaeta|1994,Manuel Ugarte|2001,Rodrigo Bentancur|1997,José María Giménez|1995,Facundo Pellistri|2001',
  'Colombia': 'Luis Díaz|1997,Jhon Arias|1997,Davinson Sánchez|1996,Daniel Muñoz|1996,James Rodríguez|1991,Jhon Durán|2003,Jefferson Lerma|1994',
  'Ecuador': 'Moisés Caicedo|2001,Willian Pacho|2001,Piero Hincapié|2002,Pervis Estupiñán|1998,Gonzalo Plata|2000,Joel Ordóñez|2004',
  'Paraguay': 'Gustavo Gómez|1993,Omar Alderete|1996,Julio Enciso|2004,Ramón Sosa|1999,Antonio Sanabria|1996,Diego Gómez|2003',
  'Chile': 'Lucas Cepeda|2002,Darío Osorio|2004,Víctor Dávila|1997,Marcelino Núñez|2000,Ben Brereton Díaz|1999,Guillermo Maripán|1994,Felipe Loyola|2000',
  'Perú': 'Marcos López|1999,Erick Noriega|2001,Pedro Gallese|1990,Alex Valera|1996,Bryan Reyna|1998,Gianluca Lapadula|1990,Piero Quispe|2001',
  'Venezuela': 'Jon Aramburu|2002,Jefferson Savarino|1996,Salomón Rondón|1989,Yangel Herrera|1998,Yeferson Soteldo|1997,Kervin Andrade|2005,Gleiker Mendoza|2001',
  'Bolivia': 'Miguel Terceros|2004,Gabriel Villamíl|2000,Carlos Lampe|1987,Carmelo Algarañaz|1996',
  'España': 'Lamine Yamal|2007,Pedri|2002,Rodri|1996,Nico Williams|2002,Pau Cubarsí|2007,Mikel Merino|1996,Fabián Ruiz|1996,Martín Zubimendi|1999',
  'Francia': 'Kylian Mbappé|1998,Ousmane Dembélé|1997,Michael Olise|2001,William Saliba|2001,Désiré Doué|2005,Aurélien Tchouaméni|2000,Rayan Cherki|2003,Dayot Upamecano|1998',
  'Inglaterra': 'Harry Kane|1993,Jude Bellingham|2003,Bukayo Saka|2001,Declan Rice|1999,Cole Palmer|2002,Phil Foden|2000,Jordan Pickford|1994,Myles Lewis-Skelly|2006',
  'Portugal': 'Nuno Mendes|2002,João Neves|2004,Bruno Fernandes|1994,Rúben Dias|1997,Bernardo Silva|1994,Rafael Leão|1999,Gonçalo Ramos|2001,Diogo Costa|1999',
  'Alemania': 'Florian Wirtz|2003,Jamal Musiala|2003,Joshua Kimmich|1995,Antonio Rüdiger|1993,Nico Schlotterbeck|1999,Aleksandar Pavlović|2004,Kai Havertz|1999,Nick Woltemade|2002',
  'Países Bajos': 'Virgil van Dijk|1991,Frenkie de Jong|1997,Ryan Gravenberch|2002,Jurriën Timber|2001,Xavi Simons|2003,Cody Gakpo|1999,Micky van de Ven|2001',
  'Bélgica': 'Thibaut Courtois|1992,Jérémy Doku|2002,Kevin De Bruyne|1991,Romelu Lukaku|1993,Youri Tielemans|1997,Charles De Ketelaere|2001,Leandro Trossard|1994',
  'Italia': 'Gianluigi Donnarumma|1999,Alessandro Bastoni|1999,Nicolò Barella|1997,Sandro Tonali|2000,Federico Dimarco|1997,Moise Kean|2000,Riccardo Calafiori|2002',
  'Croacia': 'Luka Modrić|1985,Joško Gvardiol|2002,Mateo Kovačić|1994,Petar Sučić|2003,Martin Baturina|2003,Luka Sučić|2002,Andrej Kramarić|1991',
  'Suiza': 'Gregor Kobel|1997,Denis Zakaria|1996,Dan Ndoye|2000,Manuel Akanji|1995,Granit Xhaka|1992',
  'Dinamarca': 'Rasmus Højlund|2003,Morten Hjulmand|1999,Patrick Dorgu|2004,Joachim Andersen|1996,Pierre-Emile Højbjerg|1995,Mikkel Damsgaard|2000',
  'Austria': 'Konrad Laimer|1997,Christoph Baumgartner|1999,Marcel Sabitzer|1994,Kevin Danso|1998,Marko Arnautović|1989,David Alaba|1992',
  'Noruega': 'Erling Haaland|2000,Martin Ødegaard|1998,Alexander Sørloth|1995,Antonio Nusa|2005,Sander Berge|1998,Oscar Bobb|2003',
  'Turquía': 'Arda Güler|2005,Kenan Yıldız|2005,Hakan Çalhanoğlu|1994,Ferdi Kadıoğlu|1999,Can Uzun|2005,Orkun Kökçü|2000',
  'Ucrania': 'Illia Zabarnyi|2002,Andriy Lunin|1999,Artem Dovbyk|1997,Mykhailo Mudryk|2001,Viktor Tsyhankov|1997',
  'Suecia': 'Alexander Isak|1999,Viktor Gyökeres|1998,Dejan Kulusevski|2000,Anthony Elanga|2002,Hugo Larsson|2004,Lucas Bergvall|2006',
  'Polonia': 'Piotr Zieliński|1994,Jakub Kiwior|2000,Sebastian Szymański|1999,Nicola Zalewski|2002,Oskar Pietuszewski|2008',
  'Serbia': 'Dušan Vlahović|2000,Lazar Samardžić|2002,Strahinja Pavlović|2001,Nikola Milenković|1997',
  'Escocia': 'Scott McTominay|1996,Billy Gilmour|2001,John McGinn|1994,Ben Gannon-Doak|2005,Lewis Ferguson|1999',
  'República Checa': 'Antonín Kinský|2003,Patrik Schick|1996,Pavel Šulc|2000,Adam Hložek|2002,Tomáš Souček|1995',
  'Hungría': 'Dominik Szoboszlai|2000,Milos Kerkez|2003,Willi Orbán|1992,Roland Sallai|1997,Barnabás Varga|1994',
  'Grecia': 'Kostas Tsimikas|1996,Christos Tzolis|2002,Konstantinos Karetsas|2007,Charalampos Kostoulas|2007,Vangelis Pavlidis|1998,Christos Mouzakitis|2006',
  'Rumania': 'Dennis Man|1998,Radu Drăgușin|2002,Răzvan Marin|1996,Ianis Hagi|1998,Denis Drăguș|1999,Horațiu Moldovan|1998,Nicolae Stanciu|1993',
  'Gales': 'Neco Williams|2001,David Brooks|1997,Ethan Ampadu|2000,Brennan Johnson|2001,Harry Wilson|1997,Ben Davies|1993',
  'Eslovenia': 'Jan Oblak|1993,Benjamin Šeško|2003,Jaka Bijol|1999,Petar Stojanović|1995',
  'Eslovaquia': 'Dávid Hancko|1997,Milan Škriniar|1995,Leo Sauer|2005,Stanislav Lobotka|1994,David Strelec|2001',
  'Bosnia': 'Tarik Muharemović|2003,Esmir Bajraktarević|2005,Amar Dedić|2002,Ermedin Demirović|1998,Edin Džeko|1986,Nikola Katić|1996',
  'Irlanda': 'Caoimhín Kelleher|1998,Nathan Collins|2001,Troy Parrott|2002,Evan Ferguson|2004,Chiedozie Ogbene|1997',
  'Albania': 'Thomas Strakosha|1995,Armando Broja|2001',
  'Estados Unidos': 'Christian Pulisic|1998,Malik Tillman|2002,Weston McKennie|1998,Ricardo Pepi|2003,Timothy Weah|2000,Folarin Balogun|2001,Tyler Adams|1999,Antonee Robinson|1997',
  'México': 'Johan Vásquez|1998,Luis Malagón|1997,Alexis Vega|1997,Edson Álvarez|1997,Raúl Jiménez|1991,Gilberto Mora|2008',
  'Canadá': 'Jonathan David|2000,Alphonso Davies|2000,Tajon Buchanan|1999,Ismaël Koné|2002,Cyle Larin|1995,Stephen Eustáquio|1996',
  'Panamá': 'Adalberto Carrasquilla|1998,José Fajardo|1993,Ismael Díaz|1997,Luis Mejía|1991,Cecilio Waterman|1991',
  'Costa Rica': 'Josimar Alcócer|2004,Manfred Ugalde|2002,Francisco Calvo|1992,Keylor Navas|1986,Brandon Aguilera|2003',
  'Jamaica': 'Ethan Pinnock|1993,Leon Bailey|1997,Rumarn Burrell|2000,Demarai Gray|1996,Michail Antonio|1990,Bobby De Cordova-Reid|1993',
  'Honduras': 'Luis Palma|2000,Edwin Rodríguez|1999,Jorge Benguché|1996',
  'Haití': 'Wilson Isidor|2000,Jean-Ricner Bellegarde|1998',
  'Curazao': 'Juninho Bacuna|1997,Tahith Chong|1999',
  'Guatemala': 'Rudy Muñoz|2005,José Morales|1996',
  'El Salvador': 'Brayan Gil|2001,Jairo Henriquez|1997,Darwin Ceren|1999',
  'Marruecos': 'Achraf Hakimi|1998,Brahim Díaz|1999,Noussair Mazraoui|1997,Bilal El Khannouss|2004,Azzedine Ounahi|2000,Sofyan Amrabat|1996',
  'Senegal': 'Iliman Ndiaye|2000,Nicolas Jackson|2001,Pape Matar Sarr|2002,Lamine Camara|2004,Ismaïla Sarr|1998',
  'Costa de Marfil': 'Yan Diomande|2006,Amad Diallo|2002,Ousmane Diomande|2003,Evan Ndicka|1999,Franck Kessié|1996,Simon Adingra|2002',
  'Nigeria': 'Victor Osimhen|1998,Ademola Lookman|1997,Calvin Bassey|1999,Samuel Chukwueze|1999,Victor Boniface|2000,Alex Iwobi|1996,Wilfred Ndidi|1996',
  'Egipto': 'Mohamed Salah|1992,Omar Marmoush|1999,Mohamed Abdelmonem|1999,Mostafa Mohamed|1997',
  'Argelia': 'Rayan Aït-Nouri|2001,Amine Gouiri|2000,Farès Chaïbi|2002,Ibrahim Maza|2005,Mohamed Amoura|2000',
  'Camerún': 'Bryan Mbeumo|1999,Carlos Baleba|2004,Frank Anguissa|1995,André Onana|1996',
  'Ghana': 'Kamaldeen Sulemana|2002,Antoine Semenyo|2000,Mohammed Kudus|2000,Iñaki Williams|1994,Ernest Nuamah|2003,Jordan Ayew|1991',
  'Túnez': 'Ellyes Skhiri|1995,Montassar Talbi|1998,Hannibal Mejbri|2003,Ismaël Gharbi|2004',
  'Malí': 'El Bilal Touré|2001,Kamory Doumbia|2003,Amadou Haidara|1998,Yves Bissouma|1996,Dorgeles Nene|2002',
  'RD Congo': 'Yoane Wissa|1996,Noah Sadiki|2004,Axel Tuanzebe|1997,Arthur Masuaku|1993,Samuel Moutoussamy|1996',
  'Sudáfrica': 'Relebohile Mofokeng|2004',
  'Burkina Faso': 'Edmond Tapsoba|1999,Dango Ouattara|2002,Lassina Traoré|2001,Bertrand Traoré|1995,Issa Kaboré|2001,Gustavo Sangaré|1996',
  'Cabo Verde': 'Logan Costa|2001,Jovane Cabral|1998,Dailon Livramento|2001,Jamiro Monteiro|1993',
  'Japón': 'Wataru Endo|1993,Hiroki Itō|1999,Zion Suzuki|2002,Kaoru Mitoma|1997,Ayase Ueda|1998,Takefusa Kubo|2001,Daichi Kamada|1996,Ritsu Dōan|1998',
  'Corea del Sur': 'Kim Min-jae|1996,Lee Kang-in|2001,Hwang In-beom|1996,Hwang Hee-chan|1996,Oh Hyeon-gyu|2001,Lee Jae-sung|1992,Jens Castrop|2003',
  'Irán': 'Alireza Jahanbakhsh|1993,Mohammad Mohebi|1998',
  'Australia': 'Alessandro Circati|2003,Jordan Bos|2002,Mohamed Toure|2003,Nestory Irankunda|2006,Mathew Ryan|1992,Harry Souttar|1998',
  'Uzbekistán': 'Abdukodir Khusanov|2004,Abbosbek Fayzullaev|2003,Eldor Shomurodov|1995',
  'Arabia Saudita': 'Saud Abdulhamid|1999',
  'Jordania': 'Musa Al-Taamari|1997',
  'Irak': 'Aimar Sher|2002,Zidane Iqbal|2003,Merchas Doski|1999,Ali Al-Hamadi|2002',
  'Nueva Zelanda': 'Chris Wood|1991,Liberato Cacace|2000,Ben Old|2002,Marko Stamenić|2002,Tyler Bindon|2005'
};
/* En estos países el juego no tiene liga, así que de ahí no surgen juveniles. Cuando se retiran las figuras de hoy, aparece un nombre inventado */
const ALIAS = { 'República Checa': 'Chequia', Bosnia: 'Bosnia y Herzegovina' };
const NOMP = {
  'Estados Unidos': 'Tyler Jordan Mason Caleb Logan Brandon|Mitchell Harris Coleman Reyes Bennett Walker', Canadá: 'Liam Noah Marcus Ethan Theo Jaden|Campbell Tremblay Osei Fraser Leblanc Grant', Jamaica: 'Andre Shamar Kemar Damion Romario Tajay|Campbell Brown Francis Reid Morgan Gordon', Haití: 'Jean Wilner Frantz Ricardo Steeven Mechack|Pierre Baptiste Louis Joseph Charles Étienne', Curazao: 'Gervane Jurien Kenji Rangelo Tyrone Shermar|Martina Janga Maria Felida Antonia Hooi',
  Marruecos: 'Ayoub Soufiane Ilias Hamza Zakaria Anass|El Idrissi Bennani Tazi Chraibi Amrani Lahlou', Senegal: 'Cheikh Moussa Ibrahima Ousmane Babacar Mamadou|Diop Ndiaye Fall Gueye Sarr Cissé', 'Costa de Marfil': 'Koffi Serge Ibrahim Yao Moussa Franck|Kouassi Koné Touré Traoré Bamba Kouamé', Nigeria: 'Chidi Emeka Tunde Samuel Kelechi Ahmed|Okafor Adeyemi Eze Balogun Musa Okoro', Egipto: 'Ahmed Karim Omar Mahmoud Youssef Tarek|Hassan Ibrahim Fathy Gamal Sayed Nabil', Argelia: 'Yacine Sofiane Walid Nassim Rachid Adel|Benali Boudiaf Mansouri Khelifi Haddad Zerrouki', Camerún: 'Samuel Christian Éric Joël Patrick Martin|Mbarga Ngono Etame Fotso Ndongo Tchamba', Ghana: 'Kwame Kofi Yaw Emmanuel Daniel Kwesi|Mensah Owusu Boateng Appiah Asante Addo', Túnez: 'Amine Wassim Bilel Seif Khalil Oussama|Trabelsi Jaziri Ben Salah Gharbi Mejri Ayari', Malí: 'Adama Cheick Moussa Boubacar Sékou Lassana|Diarra Coulibaly Keïta Sissoko Traoré Dembélé', 'RD Congo': 'Merveille Jonathan Héritier Christian Glody Patrick|Ilunga Kabongo Mutombo Mbala Kalala Tshibangu', Sudáfrica: 'Themba Sipho Lebo Thabo Kagiso Bongani|Dlamini Nkosi Mokoena Khumalo Zulu Sithole', 'Burkina Faso': 'Abdoul Issouf Hassane Moussa Adama Boukary|Ouédraogo Kaboré Sawadogo Zongo Compaoré Barry', 'Cabo Verde': 'Nuno Hélder Edson Ivan Carlos Jair|Tavares Lopes Gomes Andrade Monteiro Semedo',
  Japón: 'Haruto Ren Yuto Sota Kaito Daiki|Nakamura Tanaka Sato Kobayashi Yamamoto Ito', 'Corea del Sur': 'Kim Lee Park Choi Jung Kang|Min-seok Ji-hoon Seung-woo Hyun-jun Tae-yang Dong-hyun', Irán: 'Reza Amir Milad Hossein Ali Navid|Karimi Rahimi Moradi Hosseini Ahmadi Jafari', Uzbekistán: 'Jasur Otabek Sardor Bobur Dostonbek Azizbek|Karimov Rashidov Yusupov Tursunov Aliev Nazarov', 'Arabia Saudita': 'Fahad Khalid Abdullah Nawaf Sultan Turki|Al-Harbi Al-Otaibi Al-Ghamdi Al-Shehri Al-Qahtani Al-Zahrani', Catar: 'Hassan Abdulaziz Yusuf Khalid Tarek Ahmed|Al-Kuwari Al-Marri Al-Sulaiti Al-Hajri Al-Mannai Al-Naimi', Jordania: 'Omar Laith Zaid Khaled Anas Yousef|Haddad Al-Masri Khoury Al-Rawashdeh Nasser Odeh', Irak: 'Mustafa Hussein Ali Hayder Karrar Sajjad|Al-Jubouri Al-Tamimi Kadhim Jassim Al-Saadi Abbas', 'Emiratos Árabes': 'Saif Mohammed Rashid Majid Khalifa Hamad|Al-Mansoori Al-Hammadi Al-Shamsi Al-Ketbi Al-Mazrouei Al-Balushi', China: 'Zhang Li Wang Chen Liu Zhao|Wei Jun Hao Peng Lei Tao',
  Australia: 'Jack Lachlan Cooper Riley Josh Connor|Thompson Murray Hughes Papadopoulos Kelly Barnes', 'Nueva Zelanda': 'Luke Finn Sam Matt Josh Tama|Williams Taylor Harris Wiremu Clarke Reid', 'Nueva Caledonia': 'Jean Bertrand Joseph César Patrick Roy|Wajoka Kaï Sinedo Hmaé Zeoula Gowé'
};
Object.assign(SELE, {
  /* Tres figuras inventadas por generación de ocho años, siempre las mismas */
  inventa(n) { const [f, l] = (NOMP[n] || '').split('|'); if (!l) return []; const F = f.split(' '), L = l.replace(/\b(El|Ben) /g, '$1\u00a0').split(' '), c = Math.floor((S.w.y - 3) / 8); return [0, 1, 2].map(k => { const R = semillaR(hx2(n) * 131 + c * 977 + k * 53); return [[`${F[Math.floor(R() * F.length)]} ${L[Math.floor(R() * L.length)]}`, [3, 2, 1][k], c * 8 + 3 - 20 - Math.floor(R() * 5), Math.round(this.fz(n) + 4 - k * 2 + R() * 2), 0], -1, 0]; }); },
  /* Los mejores de un país que siguen jugando: [jugador, club]. sub: solo hasta 20 años */
  cracks(n, sub) {
    const key = [n, S.w.y, S.w.wk, sub ? 1 : 0].join(), C = this._cr; if (C?.id === S.id && C.m.has(key)) return C.m.get(key); if (C?.id !== S.id || C.s !== S.w.y * 50 + S.w.wk) this._cr = { id: S.id, s: S.w.y * 50 + S.w.wk, m: new Map() };
    const q = new Set((FIGP[n] || '').split(',')), L = []; PACK.arma(); S.w.sq.forEach((pl, i) => { let cas = null; for (const p of pl) { if (sub && S.w.y - p[2] > 20) continue; if (q.has(p[0] + '|' + p[2])) L.push([p, i, 1]); else if (p[3] > 62 || sub) { cas ??= paisDe(i) === (ALIAS[n] || n); if (cas && !PACK.id.has(p[0] + '|' + p[2] + '|' + p[1])) L.push([p, i, 0]); } } });
    const ya = new Set(), o = L.sort((a, b) => b[0][3] - a[0][3] || b[2] - a[2]).filter(x => { const k = x[0][0]; return ya.has(k) ? false : ya.add(k); }).slice(0, 9); if (o.length < 3 && !sub) o.push(...this.inventa(n)); this._cr.m.set(key, o); return o;
  },
  /* Tres letras para reconocer el país cuando la camiseta sola no alcanza */
  sigla(n) { return { 'Países Bajos': 'PBA', 'Corea del Sur': 'COR', 'Costa de Marfil': 'CMA', 'Costa Rica': 'CRC', 'Cabo Verde': 'CVE', 'Estados Unidos': 'EUA', 'República Checa': 'CHE', 'Arabia Saudita': 'ARS', 'Emiratos Árabes': 'EAU', 'El Salvador': 'SLV', 'Nueva Zelanda': 'NZL', 'Nueva Caledonia': 'NCL', 'RD Congo': 'RDC', China: 'CHN', Austria: 'AUT', Australia: 'AUS', Irlanda: 'IRL', Irán: 'IRN', Irak: 'IRQ', 'Burkina Faso': 'BFA', Eslovenia: 'ESV', Eslovaquia: 'ESK', Escocia: 'ESC', España: 'ESP', Marruecos: 'MAR', Malí: 'MLI', Argelia: 'AGL', Paraguay: 'PAR', Uruguay: 'URU' }[n] || n.normalize('NFD').replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase(); },
  figura(n, sub) { const c = this.cracks(n, sub)[0]; if (!c) return null; const [p, i] = c; return { p, i, nom: RIV.ape(p[0]), pos: POSN[p[1]], f: clamp((p[3] - this.fz(n, sub) + 2) / 9, .25, 1) }; },
  /* Quién la metió y con quién jugás, cuando el partido es de selecciones */
  nombre(i) { const m = this.act; if (!m) return ''; const L = this.cracks(i === -1 ? this.A : m.sel[0], m.sub).map(x => x[0]).filter(p => p[1] > 0); return L.length > 2 ? wpick(L, p => [0, .5, 1.500, 4][p[1]])[0] : ''; },

  /* ---------- historial ---------- */
  /* u: últimos cinco de cada país [rival, condición, goles, goles, penales, simulado]. c: cruces de Argentina [año, semana, condición, goles, goles, penales, torneo] */
  hs() { const e = S.nac ||= { conf: 45, el: null, t: null, hist: [], pj20: 0, g20: 0 }; if (!e.h) { e.h = { u: {}, c: {}, y0: S.w.y }; for (let r = 0; r < 5; r++) this.resto('ami', 1); } return e.h; },
  mete(o, k, v) { (o[k] ||= []).push(v); if (o[k].length > 5) o[k].shift(); },
  apunta(a, b, g, h, p, o = {}) {
    const H = this.hs(), s = o.sub ? '*' : '', pe = p ? p[0] > p[1] ? 1 : 2 : 0, si = o.sim ? 1 : 0; this.mete(H.u, a + s, [b, o.neu ? 2 : 1, g, h, pe, si]); this.mete(H.u, b + s, [a, o.neu ? 2 : 0, h, g, pe && 3 - pe, si]);
    if (si || a !== this.A && b !== this.A) return; const ar = a === this.A; this.mete(H.c, (ar ? b : a) + s, [o.y ?? S.w.y, o.wk ?? S.w.wk, o.neu ? 2 : ar ? 1 : 0, ar ? g : h, ar ? h : g, p ? (ar ? p : [p[1], p[0]]).join('-') : '', o.n || '']);
  },
  /* En cada fecha internacional también juegan los demás, así todos llegan con partidos encima */
  resto(tipo, sim) { for (const c of 'SENFA') { if (c === 'S' && tipo === 'eli') continue; const L = shuffle(PAISES.filter(p => p[1] === c && (sim || p[0] !== this.A)).map(p => p[0])); for (let i = 0; i + 1 < L.length; i += 2) { const [g, h] = this.sim(L[i], L[i + 1]); this.apunta(L[i], L[i + 1], g, h, null, { sim }); } } },
  racha(n, sub) { return (this.hs().u[n + (sub ? '*' : '')] || []).map(([r, l, g, h, p, s]) => ({ r, l, g, h, p, s, x: g > h ? 'G' : g < h ? 'P' : 'E' })); },
  /* Cruces de Argentina con otro país, del más nuevo al más viejo. Los que faltan se simulan siempre igual y van con asterisco */
  contra(n, sub) {
    const H = this.hs(), L = (H.c[n + (sub ? '*' : '')] || []).map(([y, wk, l, g, h, pen, t]) => ({ y, wk, l, g, h, pen, t })).reverse(); if (sub) return L; const cer = this.p(n)[1] === 'S', a = this.p(this.A)[5], b = this.p(n)[5];
    for (let k = 1; L.length < 5; k++) { const y = H.y0 - (cer ? k : k * 3 - 1), R = semillaR(hx2(n) * 7919 + y * 31), l = cer ? (y + hx2(n)) % 2 : 2, [p, q] = lambdas(a, b, true), po = m => { let i = 0, u = 1; do { i++; u *= R(); } while (u > Math.exp(-m)); return i - 1; }; L.push({ y, l, g: po(p), h: po(q), sim: 1 }); } return L;
  }
});

/* Aspecto de un jugador del juego. Se sortea, sin buscar parecido; solo se evitan tonos raros para el país de las figuras conocidas */
const ZURDOS = new Set('Ángel Di María,Paulo Dybala,Marcos Acuña,Nicolás Tagliafico,Franco Mastantuono,Valentín Barco,Matías Soulé,Lautaro Blanco,Kevin Zenón,Juan Fernando Quintero,Mohamed Salah,Bukayo Saka,Lamine Yamal,Arda Güler,Martin Ødegaard,Phil Foden,Raphinha,Alphonso Davies,Erling Haaland,James Rodríguez,Gabriel Magalhães,Nuno Mendes,Pervis Estupiñán,Piero Hincapié,Estêvão,Endrick'.split(','));
RAS.persona = function (p) {
  const a = aspecto(hx(p[0]), p[2] % 17); if (!this.nac) { this.nac = new Map(); for (const n in FIGP) for (const x of FIGP[n].split(',')) this.nac.set(x, n); } { const z = ZURDOS.has(p[0]); if (z || this.nac.has(p[0] + '|' + p[2])) a.zur = z ? 1 : 0; } const n = this.nac.get(p[0] + '|' + p[2]) || Object.keys(NOMP).find(k => SELE.inventa(k).some(x => x[0][0] === p[0] && x[0][2] === p[2])); if (!n) return a;
  const c = SELE.p(n)?.[1], h = hx(p[0]), norte = ['Egipto', 'Marruecos', 'Argelia', 'Túnez'].includes(n), osc = c === 'F' && !norte || ['Jamaica', 'Haití', 'Curazao'].includes(n); if (c !== 'E' && c !== 'O' && !['Canadá', 'Estados Unidos'].includes(n)) a.pelo = PELOS[h % 3]; if (osc) { a.piel = PIELES[h % 3 ? 4 : 3]; if (a.pe === 2 || a.pe === 5 || a.pe === 8) a.pe = [0, 6, 1][h % 3]; } else if (norte && a.piel === '#f0c6a4') a.piel = PIELES[1]; return a;
};
/* La previa de un partido de selecciones, con las mismas partes que la de clubes */
PREV.sel = function (m, P) {
  const A = SELE.A, r = m.sel[0], sub = m.sub, N = m.vis ? [r, A] : [A, r], sh = (n, t) => camiseta(SELE.k(n), t), E = RIV.EST[P.est], T = SELE.cup, G = T && !T.al && T.g.find(g => g.t.includes(A));
  const fig = n => { const f = SELE.figura(n, sub), yo = n === A && (!f || ovr() >= f.p[3]); if (!f && !yo) return ''; const k = SELE.k(n), gk = yo ? S.me.pos === 'ARQ' : f.p[1] === 0, v = yo ? Math.round(ovr()) : f.p[3], ca = FOTO.cara({ k: gk ? arqK(k) : k, n: 0, ...(yo ? RAS.mio() : RAS.persona(f.p)) }); return `<div class="figu">${ca}<div><small>${esc(n)}</small><b>${esc(yo ? S.me.nom + ' ' + S.me.ape : f.p[0])}</b><p>${yo ? `${PUESTO[S.me.pos].n}, ${edad()} años` : `${{ ARQ: 'Arquero', DEF: 'Defensor', MED: 'Mediocampista', DEL: 'Delantero' }[f.pos]}, ${S.w.y - f.p[2]} años${f.i >= 0 ? ', ' + esc(cn(f.i)) : ''}`}</p>${yo ? '<em>La figura sos vos</em>' : n === r ? `<em>${RIV.aviso(P)}</em>` : ''}</div><span class="num">${v}</span></div>`; };
  const W = { G: 'Ganó', E: 'Empató', P: 'Perdió' }; let sim = 0; const rac = n => { const L = SELE.racha(n, sub); if (!L.length) return `<div class="rac"><b>${esc(n)}</b><p class="mut">Todavía no jugó.</p></div>`; return `<div class="rac"><b>${esc(n)}</b><div>${Array.from({ length: 5 - L.length }, () => '<span class="nada" aria-hidden="true"><i>–</i></span>').join('')}${L.map(x => { sim ||= x.s; const t = `${W[x.x]} ${x.g}-${x.h} con ${x.r}${x.p ? x.p === 1 ? ', ganó por penales' : ', perdió por penales' : ''}`; return `<span class="r${x.x}" role="img" aria-label="${esc(t)}" title="${esc(t)}"><i>${x.x}</i>${sh(x.r, 28)}<em>${SELE.sigla(x.r)}</em><small class="num">${x.g}-${x.h}</small></span>`; }).join('')}</div></div>`; }, ra = rac(N[0]) + rac(N[1]);
  const C = SELE.contra(r, sub), n = [0, 0, 0]; for (const x of C) n[x.g > x.h ? 0 : x.g < x.h ? 2 : 1]++; const cr = C.length ? `<div class="bal"><div><b class="num">${n[0]}</b><span>${A}</span></div><div><b class="num">${n[1]}</b><span>${n[1] === 1 ? 'Empate' : 'Empates'}</span></div><div><b class="num">${n[2]}</b><span>${esc(r)}</span></div></div><ol class="crz">${C.map(x => { const v = x.l === 0, a = v ? r : A, b = v ? A : r, g = v ? x.h : x.g, h = v ? x.g : x.h; return `<li><small>${x.sim ? `${x.y} *` : `${x.y}, semana ${x.wk}${x.t ? ` · ${esc(x.t)}` : ''}`}</small><span class="${g > h ? 'gan' : ''}">${esc(a)}${sh(a, 28)}</span><b class="num">${g}-${h}</b><span class="${h > g ? 'gan' : ''}">${sh(b, 28)}${esc(b)}</span>${x.pen ? `<small>Penales: ${v ? x.pen.split('-').reverse().join('-') : x.pen}</small>` : ''}</li>`; }).join('')}</ol>${C.some(x => x.sim) ? '<p class="ch mut">* De antes de que el juego llevara la cuenta: resultado simulado.</p>' : ''}` : '<p class="mut">Es la primera vez que se cruzan en juveniles.</p>';
  const po = m.tn.startsWith('Elim') ? `<h3>Posiciones</h3><p class="mut">Los seis primeros van al Mundial.</p>${SELE.tablaH(SELE.e.el, 6, 1)}` : G ? `<h3>${esc(G.n)}</h3>${SELE.tablaH(G, 2)}` : m.ko && T ? `<h3>El camino</h3><div class="lis">${T.mios.map(x => SELE.resH(x)).join('')}</div>` : '', fs = fig(N[0]) + fig(N[1]);
  return `<div class="pvg">${fs || P.jugo ? `<section><h3>Las figuras</h3><div class="figs">${fs}</div>${P.jugo ? `<div class="esti"><b>${esc(r)}: ${E.n[0].toLowerCase() + E.n.slice(1)}</b><p>${E.d}</p></div>` : ''}</section>` : ''}<section><h3>Últimos cinco partidos</h3>${ra}<p class="ch mut">El más reciente está a la derecha.${sim ? ' Los primeros son simulados, de antes de que el juego llevara la cuenta.' : ''}</p></section><section><h3>Cara a cara</h3>${cr}</section>${po ? `<section class="poss">${po}</section>` : ''}</div>`;
};
