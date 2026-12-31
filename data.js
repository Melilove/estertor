// Datos del mundo de Estertor: colores, arcanos, huesos, ritual y nombres.
const PALETAS = {
  visceral: { nombre: 'Visceral', b: '#100709', c1: '#4a121c', c2: '#a3303f', c3: '#e0c2ba' },
  abismo:   { nombre: 'Abismo verde', b: '#06100e', c1: '#12362f', c2: '#2f7a63', c3: '#b9e6c9' }
};

const ARCANOS = [
  ['0', 'Il Matto'], ['I', 'Il Bagatto'], ['II', 'La Papessa'], ['III', "L'Imperatrice"],
  ['IV', "L'Imperatore"], ['V', 'Il Papa'], ['VI', 'Gli Amanti'], ['VII', 'Il Carro'],
  ['VIII', 'La Forza'], ['IX', "L'Eremita"], ['X', 'La Ruota'], ['XI', 'La Giustizia'],
  ['XII', "L'Appeso"], ['XIII', 'La Morte'], ['XIV', 'La Temperanza'], ['XV', 'Il Diavolo'],
  ['XVI', 'La Torre'], ['XVII', 'La Stella'], ['XVIII', 'La Luna'], ['XIX', 'Il Sole'],
  ['XX', 'Il Giudizio'], ['XXI', 'Il Mondo']
];
const arcano = n => ARCANOS[n][0] + ' · ' + ARCANOS[n][1];

// Cada hueso se dibuja en una caja de 100 x 100, igual en SVG y en canvas.
const HUESOS = {
  sacro: {
    nombre: 'Sacro',
    d: 'M50 10C55 13 56 20 58 30C62 44 65 54 71 62C81 63 90 70 93 83C85 83 77 80 71 85C66 95 58 89 50 93C42 89 34 95 29 85C23 80 15 83 7 83C10 70 19 63 29 62C35 54 38 44 42 30C44 20 45 13 50 10Z',
    huecos: [[45,34,1.3,2],[55,34,1.3,2],[43,47,1.7,2.6],[57,47,1.7,2.6],[40,61,2.2,3.2],[60,61,2.2,3.2],[37,76,2.6,3.6],[63,76,2.6,3.6]],
    luz: [50,52]
  },
  esfenoides: {
    nombre: 'Esfenoides',
    d: 'M42 45C46 40 54 40 58 45C60 54 58 62 55 66L45 66C42 62 40 54 42 45ZM50 42C60 34 76 30 95 34C82 38 70 43 59 50L50 50ZM50 42L50 50L41 50C30 43 18 38 5 34C24 30 40 34 50 42ZM57 52C68 52 80 42 96 44C97 60 87 74 74 77C70 70 63 66 56 63ZM43 52L44 63C37 66 30 70 26 77C13 74 3 60 4 44C20 42 32 52 43 52ZM53 64C60 70 63 84 68 96C62 93 60 91 58 86C55 91 54 93 53 98C50 87 50 74 53 64ZM47 64C50 74 50 87 47 98C46 93 45 91 42 86C40 91 38 93 32 96C37 84 40 70 47 64Z',
    huecos: [[39,57,2,1.4],[61,57,2,1.4]],
    luz: [50,53]
  },
  atlas: {
    nombre: 'Atlas',
    d: 'M50 18C70 18 80 30 82 42L96 46C98 56 92 62 82 60C78 76 66 82 50 82C34 82 22 76 18 60C8 62 2 56 4 46L18 42C20 30 30 18 50 18Z',
    huecos: [[50,50,16,18],[12,51,3,3],[88,51,3,3]],
    luz: [50,50]
  },
  clavicula: {
    nombre: 'Clavícula',
    d: 'M6 58C10 44 22 36 35 43C47 50 54 58 67 52C77 48 81 38 92 36C99 39 99 52 92 56C85 60 82 68 70 72C54 78 43 68 32 62C24 58 19 62 15 68C8 70 4 65 6 58Z',
    huecos: [[13,59,2,3],[90,46,3,2]],
    luz: [50,60]
  },
  escapula: {
    nombre: 'Escápula',
    d: 'M14 20C36 14 62 16 84 10C93 12 95 22 88 27L74 33C70 54 59 76 47 93C43 97 37 95 35 89C29 66 21 44 12 28C10 23 11 21 14 20Z',
    huecos: [[80,21,4,3]],
    luz: [46,46]
  },
  hioides: {
    nombre: 'Hioides',
    d: 'M14 20C19 18 23 21 25 28C28 46 33 55 37 58L34 42C36 37 41 37 43 42L44 61C48 63 52 63 56 61L57 42C59 37 64 37 66 42L63 58C67 55 72 46 75 28C77 21 81 18 86 20C91 25 89 34 87 41C81 68 70 82 50 82C30 82 19 68 13 41C11 34 9 25 14 20Z',
    huecos: [],
    luz: [50,72]
  },
  esternon: {
    nombre: 'Esternón',
    d: 'M34 8C42 4 58 4 66 8C70 16 66 24 60 28C62 44 60 60 58 72C56 78 54 80 54 86L50 97L46 86C46 80 44 78 42 72C40 60 38 44 40 28C34 24 30 16 34 8Z',
    huecos: [[40,13,2,2],[60,13,2,2]],
    luz: [50,46]
  }
};

const RITUAL = [
  { p: 'Algo respira detrás del mamparo. ¿Qué haces?', r: ['Me acerco', 'Me escondo', 'Contengo el aliento'] },
  { p: 'Una puerta roja se entreabre. ¿Qué escuchas al otro lado?', r: ['Un bajo lejano', 'Un ronroneo', 'Mi nombre'] },
  { p: 'La luna pide algo a cambio. ¿Qué le entregas?', r: ['Un recuerdo', 'Un latido', 'Un secreto'] }
];

// Etapas donde la nave guarda un punto de retorno: Il Carro, La Morte y La Luna.
const PUNTOS = [7, 13, 18];

// Lo que falta para llegar se cuenta en respiri: una respiración de 4 segundos.
const RESPIRO = 4;

// La historia que sube al empezar. Fenira es el ser que representa a la fundadora.
const HISTORIA = [
  'Hay una puerta roja que casi nadie ve.\nDetrás, alguien ronronea.',
  'Antes de todos los mapas hubo un lugar tan tierno que nadie lo nombraba sin sonreír: Bellisimalandia.',
  'Una noche la luna se apagó y sus gatitos se perdieron en el vacío.',
  'Entre las estrellas respira una criatura que guarda un camino dentro del cuerpo. Su nombre es Estertor.',
  'La primera en recorrer ese camino ardió, y volvió. Su nombre es Fenira.',
  'Si caes, llámala:\nTornami, Fenira.',
  'Ahora la puerta se abre para ti.\nVas a arder. Vas a volver.'
];

// Las frases de Fenira para quien juega: toca una al azar cada vez que se entra.
const FRASES = [
  { it: ['Bellisima la tua anima,', 'bellisimo il tuo essere'], es: 'bellísima es tu alma, bellísimo es tu ser' },
  { it: ['Arde e torna'], es: 'arde y vuelve' },
  { it: ['Che la luna ti ronroni'], es: 'que la luna te ronronee' }
];

// El poder de cada gato, en el orden en que llegan.
const PODERES = [
  { nombre: 'Marea', texto: 'atrae las Lumellas y aclara La Luna',
    en: { bastoni: 'agranda la franja de oro un momento', denari: 'agranda un momento el margen para acertar' } },
  { nombre: 'Enigma', texto: 'detiene lo que hay y lo atraviesas',
    en: { bastoni: 'vuelve piedra la ceniza: no quema', denari: 'las naves que hay te atraviesan sin dañarte' } },
  { nombre: 'Otra vida', texto: 'con la luna llena te revive, una vez' },
  { nombre: 'Órbita', texto: 'te cuida del próximo golpe' },
  { nombre: 'Aguijón', texto: 'duerme lo que viene; en Spade, tres ondas a la vez', // Spina
    en: { viaje: 'duerme los tres obstáculos que vienen', spade: 'tres ondas a la vez', coppe: 'duerme cinco criaturas', bastoni: 'duerme las cuatro cenizas que vienen', denari: 'duerme las tres naves que vienen' } },
  { nombre: 'Presagio', texto: 'ves el camino y los peligros un poco antes', // Augurio
    en: { viaje: 'ilumina en violeta por dónde pasar', spade: 'marca por dónde bajará cada filo', coppe: 'alarga la línea guía', bastoni: 'ves la ceniza antes de que llegue', denari: 'muestra antes por dónde llegan' } },
  { nombre: 'Bajo', texto: 'un golpe de sueño duerme todo lo que hay en pantalla', // Onda
    en: { bastoni: 'duerme la ceniza y enciende sola lo que cae' } },
  { nombre: 'Brillo', texto: 'cada peligro que duermes suelta una Lumella', // Ciuffo
    en: { viaje: 'lo que ves se vuelve Lumella', spade: 'cada filo que duermas suelta una Lumella', coppe: 'duerme tres criaturas y cada una deja Lumella',
      bastoni: 'con la luna llena te devuelve un latido', denari: 'con la luna llena te devuelve un latido' } }
];
// Lo que hace cada gata según dónde vaya.
const poderEn = (i, donde) => (PODERES[i].en && PODERES[i].en[donde]) || PODERES[i].texto;

// La Porta Rossa: cada palo va del As al Re. Están construidos los cuatro.
const CARTAS = ['As', 'Due', 'Tre', 'Quattro', 'Cinque', 'Sei', 'Sette', 'Otto', 'Nove', 'Dieci', 'Fante', 'Cavaliere', 'Regina', 'Re'];
const SEG_CARTA = 7.5, CARTA_PUNTO = 10; // el Fante guarda el punto de retorno
const SALTOS_CARTA = 2; // en Coppe, cada carta son dos saltos de anillo en anillo
// gata: la que se rescata. susurros: lo que se dice al llegar a ciertas cartas.
const PALOS = [
  { id: 'spade', nombre: 'Spade', es: 'espadas', color: '#4fe0d0', melodia: 'La Lama', gata: 'Spina', clave: 3,
    paleta: { b: '#100a22', c1: '#2a1b47', c2: '#2f8f8a', c3: '#d4fbf5' },
    susurros: { 0: ['La Porta Rossa', 'Spina te espera'], 3: ['Forbici', 'los filos se cierran'], 12: ['La Regina', 'Spina está muy cerca'] } },
  { id: 'coppe', nombre: 'Coppe', es: 'copas', color: '#ff5fa8', melodia: 'La Corrente', gata: 'Augurio', clave: 4, lunaInicial: 4,
    paleta: { b: '#0b1030', c1: '#2a1b47', c2: '#a3468a', c3: '#f6e7f2' },
    susurros: { 0: ['La Porta Rossa', 'Augurio te espera'], 3: ['Nottara', 'las criaturas despiertan'], 4: ['I pianeti', 'los planetas se mueven'],
      7: ['La Corrente', 'una ola empuja tu salto'], 11: ['Si rompe', 'los planetas se quiebran'], 12: ['La Regina', 'sube por ti: no te quedes'] } },
  // En Bastoni el fuego se guarda a mitad de la canción, en el Otto (punto).
  { id: 'bastoni', nombre: 'Bastoni', es: 'bastos', color: '#ff6b6b', melodia: 'Il Falò', gata: 'Onda', clave: 5, punto: 7,
    reglas: 'Toca cuando la brasa vaya de la línea dorada al parlante, en cualquier parte de su columna. La ceniza no se toca. Las brasas largas se mantienen.',
    paleta: { b: '#1a0a14', c1: '#2a1b47', c2: '#a3303f', c3: '#e0c2ba' },
    susurros: { 0: ['La Porta Rossa', 'Onda te espera'] } },
  // En Denari la moneda se guarda dos veces: con las acorazadas (punto) y antes del enjambre (punto2).
  { id: 'denari', nombre: 'Denari', es: 'oros', color: '#ffd166', melodia: "L'Oro lento", gata: 'Ciuffo', clave: 6, punto: 6, punto2: 9,
    reglas: 'Las naves llegan de todos lados. Toca hacia donde vienen cuando crucen el aro. La acorazada pide tres ronroneos. Tu gata se lleva el huevo del anillo dorado. Con el anillo de tu nave lleno, arrastra el dedo en círculo: a la Madre le quita un toque.',
    paleta: { b: '#08160f', c1: '#14392c', c2: '#4f7a62', c3: '#efe6c4' },
    susurros: { 0: ['La Porta Rossa', 'Ciuffo te espera'] } }
];
const carta = (n, palo) => CARTAS[n] + ' di ' + palo.nombre;

// Lo que se cuenta de cada gato cuando se le visita en Bellisimalandia, en el mismo orden.
const FICHAS_GATOS = [
  { apodo: 'Perla', arcano: 18, lugar: 'la laguna de las mareas', gusta: 'contar las fases de la luna en voz baja',
    historia: 'La noche 18 la luna bajó a mojarse los pies y ella se quedó en su orilla. Desde entonces mueve la marea con la cola.' },
  { apodo: 'Sibilla', arcano: 10, lugar: 'la biblioteca de las cartas', gusta: 'las cartas que nadie se atrevió a enviar',
    historia: 'Cuida las letras de Bellisimalandia junto a la puerta roja. Antes de dejarte pasar pregunta algo, y mientras piensas todo se queda quieto.' },
  { apodo: 'Brace', arcano: 20, lugar: 'la pista de brasas', gusta: 'el bajo a todo volumen',
    historia: 'Se apagó tres veces y volvió tres veces, cada vez con una cola más. Ronronea a 112, igual que los parlantes.' },
  { apodo: 'Nanna', arcano: 17, lugar: 'el jardín en órbita', gusta: 'dormir 11 horas y soñar otras 11',
    historia: 'Sueña con un ojo entreabierto. Su anillo gira despacio, abraza tu nave y la mantiene a salvo.' },
  { apodo: 'Spina', carta: 'Regina di Spade', lugar: 'el jardín de los cristales', gusta: 'guardar perlitas entre los cristales',
    historia: 'Lleva una perlita en la punta del aguijón para no pinchar a nadie. Renació trece veces y todavía se sonroja cuando ronronea.' },
  { apodo: 'Augurio', carta: 'Regina di Coppe', lugar: 'la tienda de los augurios', gusta: 'barajar antes de dormir',
    historia: 'Baraja las cartas con la cola y siempre le sale el mismo as. Dice que es una buena noticia, pero no dice cuál.' },
  { apodo: 'Onda', carta: 'Regina di Bastoni', lugar: 'la cabina de las ondas', gusta: 'dormir encima del bajo',
    historia: 'Duerme encima de un parlante. Cuando despierta, toda Bellisimalandia mueve la cabeza a 124.' },
  { apodo: 'Ciuffo', carta: 'Regina di Denari', lugar: 'el salón de los espejos de oro', gusta: 'mirarse en las monedas',
    historia: 'Nadie le cortó el pelo: nació así, corto adelante y largo atrás. Se peina en el reflejo de una moneda.' }
];

// La nave original. No la entrega el ritual.
const AFELIO = { nombre: 'Afelio', hueso: 'sacro', arcano: 13, sello: '3-11-8' };

function mezcla(texto) {
  let h = 2166136261;
  for (const c of texto) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

// respuestas: tres índices 0..2. huella: puntos [x, y] del dedo.
function bautizar(respuestas, huella, semilla) {
  const combo = respuestas[0] * 9 + respuestas[1] * 3 + respuestas[2];
  const inicio = ['Ny','Mor','Ve','Ca','Lu','Um','Si','Er','Ys','Ne','Va','Or','Il','Fe'];
  const medio = ['xa','ta','sa','li','ne','va','ro','mi','do','la'];
  const fin = ['ra','ja','na','ria','lle','sca','the','nia','ssa','ve'];
  let largo = 0, giros = 0;
  for (let i = 2; i < huella.length; i++) {
    const [ax, ay] = huella[i - 2], [bx, by] = huella[i - 1], [cx, cy] = huella[i];
    largo += Math.hypot(cx - bx, cy - by);
    if ((bx - ax) * (cx - bx) + (by - ay) * (cy - by) < 0) giros++;
  }
  const h = mezcla(huella.map(p => p.map(Math.round).join(',')).join(';') + '|' + semilla);
  const huesos = Object.keys(HUESOS).filter(k => k !== AFELIO.hueso);
  const arcanos = ARCANOS.map((_, i) => i).filter(i => i !== 13 && i !== 21);
  return {
    nombre: inicio[combo % inicio.length] + medio[h % medio.length] + fin[(h >>> 8) % fin.length],
    hueso: huesos[combo % huesos.length],
    arcano: arcanos[(combo * 7 + 3) % arcanos.length],
    sello: [1 + Math.round(largo) % 22, 1 + (giros + huella.length) % 22, 1 + (h >>> 16) % 9].join('-')
  };
}
