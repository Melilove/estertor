// Fenira y el jardín de Bellisimalandia. Todo es dibujo por código: no hay imágenes.
// Fenira es el ser que representa a la fundadora.
const FENIRA = (() => {
const CREMA = '#f6e7f2', ORO = '#ffd166', AMBAR = '#ff9f43', CORAL = '#ff6b6b', ROSA = '#ff5fa8', CIAN = '#4fe0d0',
  LILA = '#c39bff', MORADO = '#5b2a86', CELESTE = '#9fd8ff', TURCO = '#1746b0', NEGRO = '#141018',
  PIEL = '#b9794f', SOMBRA = '#94583a', LUZ = '#d99a6c', ROJO = '#d42b3c', VERDE = '#3fa87a', HOJA = '#7ed6a5', BOSQUE = '#1f5c4a';
const PELO = 'url(#fn-melena)', BRILLO = '#ffe7a3', ESPEJO = 'translate(240 0) scale(-1 1)';
const P = (d, s, w, x = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const F = (d, f, s = 'none', w = 1, x = '') => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" ${x}/>`;
const E = (x, y, rx, ry, f, s = 'none', w = 1, x2 = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}" ${x2}/>`;
const M = (x, y, k, s, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${s}</g>`;
const T = (s, t) => `<g transform="${t}">${s}</g>`;
const espejo = s => s + T(s, ESPEJO);
// Varias piezas con un solo borde: primero todos los contornos y encima los rellenos.
const unir = (piezas, relleno, borde) => piezas.map(([d, t]) => T(F(d, borde, borde, 2.6), t || '')).join('') + piezas.map(([d, t]) => T(F(d, relleno), t || '')).join('');

// ---------- Cosas suyas ----------
const corazon = (f, s = 'none', w = 1) => F('M0 9C-13 0-12-10-5-10C-2-10 0-7 0-5C0-7 2-10 5-10C12-10 13 0 0 9Z', f, s, w);
const helado = () => F('M-6 0L0 17L6 0Z', '#e8a96a', CREMA, .8) + P('M-4 4L2 10M4 4L-2 10', '#a9693a', .8) +
  E(0, -3, 7.5, 6, ROSA, CREMA, .8) + E(0, -10, 6, 5, CELESTE, CREMA, .8) + E(1, -15, 1.8, 1.8, ROJO);
const gatito = (c, s = CREMA) => F('M-7 5C-9-1-8-5-7-9L-3-5Q0-6 3-5L7-9C8-5 9-1 7 5Q0 10-7 5Z', c, s, .9) + E(-2.6, 1, .9, 1.3, NEGRO) + E(2.6, 1, .9, 1.3, NEGRO);
const nazar = r => E(0, 0, r, r, TURCO, CREMA, .7) + E(0, 0, r * .66, r * .66, CREMA) + E(0, 0, r * .46, r * .46, CELESTE) + E(0, 0, r * .22, r * .22, NEGRO);
const tiburon = c => F('M-24 0C-16-12 4-14 18-4L28-13L25 0L28 12L18 5C4 13-16 11-24 0Z', c, CREMA, 1.2) +
  F('M-3-10L3-20L9-9Z', c, CREMA, 1.2) + F('M-20 3C-10 10 6 10 16 4C4 6-10 6-20 3Z', CREMA) + F('M-2 7L2 15L8 6Z', c, CREMA, 1) +
  E(-13, -2, 1.9, 2.4, NEGRO) + E(-12.4, -3, .7, .7, CREMA) + P('M-21 3q4 3 8 0', NEGRO, 1) + E(-9, 2, 2.4, 1.3, ROSA);
const destello = (r, c) => F(`M0 ${-r}Q0 0 ${r} 0Q0 0 0 ${r}Q0 0 ${-r} 0Q0 0 0 ${-r}Z`, c);
const brillos = pts => pts.map(([x, y, r, c = CREMA], i) => `<g class="titila" style="animation-delay:-${i % 5 * .5}s">${M(x, y, 1, destello(r, c))}</g>`).join('');
const escorpio = (c, p) => { const pts = [[-30, -14], [-22, -4], [-12, -10], [-4, 2], [2, 14], [10, 22], [22, 22], [30, 14], [26, 4]];
  return P('M' + pts.map(q => q.join(' ')).join('L'), c, .9, 'opacity=".75"') + P('M-22-4L-30 4', c, .9, 'opacity=".75"') +
    pts.concat([[-30, 4]]).map(([x, y], i) => E(x, y, i === 3 ? 3 : 1.8, i === 3 ? 3 : 1.8, i === 3 ? ROSA : p)).join(''); };
const amuleto = () => {
  const ala = F('M-7-1C-16-4-24-14-27-23C-19-21-14-17-11-12C-12-20-9-24-6-27C-5-20-4-14-3-9Z', AMBAR, ORO, 1) + F('M-9 3C-17 4-24 0-29-7C-21-7-15-5-8-3Z', CORAL, ORO, .8);
  return ala + `<g transform="scale(-1 1)">${ala}</g>` + F('M-5 9C-9 18-6 24 0 30C6 24 9 18 5 9Z', CORAL, ORO, 1) + F('M-2 11C-4 17-2 21 0 24C2 21 4 17 2 11Z', ORO) +
    E(0, 0, 13, 13, ORO) + nazar(11) + M(0, -28, .42, escorpio(CREMA, CELESTE));
};
const colgante = y => P(`M108 130L120 ${y - 12}L132 130`, ORO, 1.1) + M(120, y, .6, amuleto());

// ---------- Cabeza ----------
const mechones = () => F('M106 33C109 24 108 19 104 15C114 15 119 20 120 26C123 17 131 12 142 14C135 18 133 23 134 28C137 26 141 26 145 28C141 30 139 33 138 37Z', PELO, BRILLO, 1.2);
const peloAtras = () => espejo(F('M96 68C80 88 88 108 70 128C82 130 90 124 94 118C93 128 89 136 82 142C98 140 106 126 107 110L120 104V50Z', PELO, BRILLO, 1));
const peloArriba = () => F('M90 86C80 46 98 26 122 26C148 26 162 48 150 90C149 76 146 68 141 62L134 72L131 56L121 70L117 52L105 69L103 56C96 64 92 72 90 86Z', PELO, BRILLO, 1.2) +
  mechones() + P('M110 37Q108 48 106 60M123 33Q122 48 120 60M137 40Q142 50 141 60', BRILLO, 1.4, 'opacity=".8"');
const oreja = () => F('M93 84C80 82 70 68 62 54C78 60 90 68 96 76Z', PIEL, SOMBRA, 1) + E(73, 66, 2.2, 2.2, ORO);
const joyas = () => M(91.5, 101, .85, gatito(LILA, ORO)) + M(148.5, 101, .85, gatito(LILA, ORO));
function cabeza(guino) {
  const ojo = F('M96 82C102 72 113 74 118 85C110 91 100 89 96 82Z', '#160d33') + E(108, 82, 5.6, 5.6, '#4b3bb0') + E(108, 82, 3.4, 3.4, '#7a5be0') +
    E(108, 82, 1.3, 5, '#0c0720') + E(108, 82, .5, 3, CELESTE) + brillos([[104, 79, 2.4], [112, 85, 1.6, ORO], [101, 84, 1, ROSA], [113, 80, .9]]) +
    E(105, 76, 13, 6.5, '#e05bd0', 'none', 1, 'opacity=".55" transform="rotate(12 105 76)"') +
    F('M95 82C100 72 112 73 118 84C112 77.5 103 76.5 98 82L85 72.5Z', '#0c0710') + P('M117 83.5L120 88', '#0c0710', 1.6) + P('M97 85Q106 91 115 86', '#0c0710', .9) + P('M94 83L86 79.5', '#0c0710', 1.2) +
    P('M96 71Q105 63 116 69', '#2a1520', 1.5);
  // El guiño: el ojo de la derecha se cierra en una curva contenta, con su delineado.
  const cerrado = T(E(105, 76, 13, 6.5, '#e05bd0', 'none', 1, 'opacity=".55" transform="rotate(12 105 76)"') + P('M97 85Q107 74 118 85', '#0c0710', 3) +
    P('M97 85L85 78M99 81L92 74', '#0c0710', 1.6) + P('M96 71Q105 63 116 69', '#2a1520', 1.5), ESPEJO) + brillos([[153, 70, 6, ORO]]);
  return espejo(oreja() + P('M70 62Q82 70 91 79', SOMBRA, 1.2)) +
    F('M120 42C146 42 154 62 151 84C148 103 133 118 120 127C107 118 92 103 89 84C86 62 94 42 120 42Z', PIEL) + (guino ? ojo + cerrado : espejo(ojo)) +
    P('M120 88L117.5 98Q120 100 122.5 98', SOMBRA, 1.3) +
    F('M111.5 109Q115.5 103.5 120 107Q124.5 103.5 128.5 109Q120 118.5 111.5 109Z', '#8e2f55') + P('M112.5 109Q120 110.5 127.5 109', '#5a1836', .8) + E(123, 112.5, 2, .9, '#fff', 'none', 1, 'opacity=".8"') +
    brillos([[97, 95, 3.2], [103, 100, 1.8, ORO], [92, 90, 1.6, CELESTE], [143, 95, 3.2], [137, 100, 1.8, ORO], [148, 90, 1.6, CELESTE], [120, 92, 1.5, ORO], [96, 66, 1.8, ROSA], [144, 66, 1.8, ROSA]]) +
    peloArriba() + joyas();
}
// La cabeza vista desde atrás: el mulet corto arriba y largo en la nuca.
const nuca = () => espejo(oreja()) +
  F('M120 26C146 26 158 46 154 72C152 90 156 108 170 128C158 130 150 124 146 118C147 128 151 136 158 143C144 141 135 130 133 118L126 134L120 120L114 134L107 118C105 130 96 141 82 143C89 136 93 128 94 118C90 124 82 130 70 128C84 108 88 90 86 72C82 46 94 26 120 26Z', PELO, BRILLO, 1.2) +
  mechones() + P('M120 30Q116 60 120 92M106 36Q96 58 98 86M134 36Q144 58 142 86M110 96Q108 108 100 116M130 96Q132 108 140 116', BRILLO, 1.4, 'opacity=".75"');

// ---------- Brazos ----------
const lerp = (A, B, t) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
const n1 = v => v.map(x => x.toFixed(1)).join(' ');
const angulo = (A, B) => Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI - 90;
// Un tramo de brazo con su músculo: anchos al inicio, al medio y al final.
function tramo(A, B, a, m, b) {
  const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy), n = [-dy / l, dx / l], u = [dx / l, dy / l];
  const q = (p, k, s = 0) => [p[0] + n[0] * k + u[0] * s, p[1] + n[1] * k + u[1] * s];
  const c = m - (a + b) / 4, mitad = lerp(A, B, .46);
  return `M${n1(q(A, a / 2))}Q${n1(q(mitad, c))} ${n1(q(B, b / 2))}Q${n1(q(B, 0, b * .6))} ${n1(q(B, -b / 2))}Q${n1(q(mitad, -c))} ${n1(q(A, -a / 2))}Q${n1(q(A, 0, -a * .6))} ${n1(q(A, a / 2))}Z`;
}
const circulo = ([x, y], r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
function brazo({ S, C, W }) {
  const lado = S[0] < 120 ? 1 : -1;
  const marca = (A, B, k, t0, t1) => { const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy), n = [-dy / l * k, dx / l * k];
    const p0 = lerp(A, B, t0), p1 = lerp(A, B, t1), pm = lerp(A, B, (t0 + t1) / 2);
    return `M${n1([p0[0] + n[0] * .4, p0[1] + n[1] * .4])}Q${n1([pm[0] + n[0] * 1.4, pm[1] + n[1] * 1.4])} ${n1([p1[0] + n[0] * .4, p1[1] + n[1] * .4])}`; };
  return unir([[circulo(S, 8.6)], [tramo(S, C, 15, 17.5, 9.5)], [tramo(C, W, 10, 14, 7)]], PIEL, SOMBRA) +
    P(marca(S, C, 3.4 * lado, .3, .85), SOMBRA, 1.3, 'opacity=".75"') + P(marca(C, W, 2.6 * lado, .12, .6), SOMBRA, 1.2, 'opacity=".65"') +
    P(marca(S, C, -3.4 * lado, .2, .72), LUZ, 2.4, 'opacity=".75"') + P(marca(C, W, -2.4 * lado, .16, .8), LUZ, 2, 'opacity=".75"') +
    P(`M${n1([S[0] - 6 * lado, S[1] + 5])}q${3 * lado} 5 ${10 * lado} 3`, SOMBRA, 1.2, 'opacity=".6"');
}
// El antebrazo se repite por delante, sin borde en el codo, para que pueda cruzar el cuerpo.
function antebrazo({ C, W }) {
  const d = tramo(C, W, 10, 14, 7), lado = C[0] < 120 ? 1 : -1, l = Math.hypot(W[0] - C[0], W[1] - C[1]), n = [-(W[1] - C[1]) / l, (W[0] - C[0]) / l];
  const q = (p, k) => [p[0] + n[0] * k, p[1] + n[1] * k], m = lerp(C, W, .46);
  const linea = (k, t0, t1) => `M${n1(q(lerp(C, W, t0), k * .5))}Q${n1(q(lerp(C, W, (t0 + t1) / 2), k * 1.3))} ${n1(q(lerp(C, W, t1), k * .5))}`;
  return F(d, PIEL) + P(`M${n1(q(C, 5))}Q${n1(q(m, 8))} ${n1(q(W, 3.5))}M${n1(q(C, -5))}Q${n1(q(m, -8))} ${n1(q(W, -3.5))}`, SOMBRA, 1.1) +
    P(linea(2.8 * lado, .12, .6), SOMBRA, 1.2, 'opacity=".65"') + P(linea(-2.6 * lado, .16, .8), LUZ, 2, 'opacity=".75"');
}
const TATU = {
  tiburon: () => M(0, 0, .34, tiburon('#bcd8f5') + M(-30, 4, .8, helado(), -20)),
  cometa: () => M(1, -3, .72, gatito(LILA, NEGRO)) + P('M-3 1C-8 5-9 9-8 13M1 4C-1 8-2 11-2 14', '#3b1d7a', 1.1) + M(-7, 12, .9, destello(3, '#3b1d7a')),
  brote: () => P('M0 8V-1', BOSQUE, 1.4) + M(0, -1, .3, F('M0 0C6-10 18-10 24 0C18 8 6 8 0 0Z', HOJA, BOSQUE, 1), -40) + M(0, -1, .3, F('M0 0C6-10 18-10 24 0C18 8 6 8 0 0Z', HOJA, BOSQUE, 1), 220) + E(0, 9, 4.2, 3.6, HOJA, BOSQUE, .9) + E(-1.5, 8.5, .6, .9, NEGRO) + E(1.5, 8.5, .6, .9, NEGRO),
  lumellas: () => [[0, 0, 3.4], [5, 7, 2.4], [-4, 9, 1.9]].map(([x, y, r]) => E(x, y, r * 1.7, r * 1.7, ORO, 'none', 1, 'opacity=".4"') + E(x, y, r, r, '#fff1c9', '#8a5a10', .7)).join('')
};
const enBrazo = (cual, A, B, t, k) => { const p = lerp(A, B, t); let g = angulo(A, B); if (Math.abs(g) > 90) g -= Math.sign(g) * 180; return M(p[0], p[1], k, TATU[cual](), g); };
const tatuajes = (i, d) => enBrazo('tiburon', i.S, i.C, .52, .85) + enBrazo('lumellas', i.C, i.W, .45, .7) + enBrazo('cometa', d.S, d.C, .48, .75) + enBrazo('brote', d.C, d.W, .5, .8);

const dedos = (largos, piel = PIEL, borde = SOMBRA) => {
  const d = largos.map(([x, y, fx, fy]) => `M${x} ${y}L${fx} ${fy}`);
  return d.map(s => P(s, borde, 4.4)).join('') + d.map(s => P(s, piel, 2.9)).join('') + largos.map(([, , fx, fy]) => E(fx, fy, 1.2, 1.4, ROSA)).join('');
};
const palma = () => F('M-4.4-1C-7 4-7 9-5.4 12.4Q0 15.4 5.4 12.4C7 9 7 4 4.4-1Z', PIEL, SOMBRA, .9);
const MANO = {
  suelta: lado => dedos([[lado * 4, 4, lado * 8.4, 13]]) + dedos([[-4, 11, -5, 20], [-1.4, 12, -1.6, 23], [1.4, 12, 1.6, 22.4], [4, 11, 4.6, 19]]) + palma(),
  garra: () => F('M-9 0C-13 9-12 17-8 19Q-6 24-2.6 20Q0 26 3 20Q6 24 8 19C12 17 13 9 9 0Q0-3-9 0Z', '#2a1b47', LILA, 1.3) +
    [[-7, 19.5, -9, 25.5], [-2.6, 22, -3.4, 29], [2.8, 22, 3.6, 29], [7.4, 19.5, 9.6, 25.5]].map(([x, y, fx, fy]) => F(`M${x - 1.5} ${y}Q${(x + fx) / 2} ${fy - 2} ${fx} ${fy}Q${x + 1} ${y + 2} ${x + 1.5} ${y - 1}Z`, CREMA, ORO, .6)).join('') +
    E(0, 11, 4.6, 3.8, ROSA) + [[-6, 7], [-2.2, 4], [2.4, 4], [6.2, 7]].map(([x, y]) => E(x, y, 1.7, 2.1, ROSA)).join(''),
};
const mano = (brazoDe, cual, k = 1) => { const lado = brazoDe.S[0] < 120 ? 1 : -1;
  return M(brazoDe.W[0], brazoDe.W[1], k, MANO[cual](lado), angulo(brazoDe.C, brazoDe.W)); };
const par = (S, C, W) => [{ S, C, W }, { S: [240 - S[0], S[1]], C: [240 - C[0], C[1]], W: [240 - W[0], W[1]] }];
const HOMBRO = [99, 147];
const POSES = {
  reposo: { brazos: par(HOMBRO, [79, 190], [68, 240]) },
  garritas: { brazos: [{ S: HOMBRO, C: [69, 180], W: [70, 134] }, { S: [141, 147], C: [166, 192], W: [163, 154] }], manos: (i, d) => mano(i, 'garra', 1.25) + mano(d, 'garra', 1.25) +
    P('M42 120l-9-8M40 134h-13M46 108l-4-11M198 138l9-7M200 152h12', ORO, 2) }
};

// ---------- Cuerpo y trajes ----------
const CUELLO = 'M111 114L108 138Q120 148 132 138L129 114Z';
const TORSO = 'M103 136Q120 130 137 136L148 151C146 170 134 186 132 208C136 224 151 236 150 256Q135 266 120 256Q105 266 90 256C89 236 104 224 108 208C106 186 94 170 92 151Z';
const PIERNA = 'M90 246C83 274 86 308 99 340C93 354 92 374 97 390C101 402 102 412 101 424L113 424C113 412 113 404 116 392C121 376 121 356 114 342C119 326 122 296 119.5 254Z';
const PIE = 'M101 414C100 421 93 425 92 430Q91 435 98 435L114 435C114 430 113 424 113 414Z';
const reflejo = (d, w = 2.2, a = .7) => P(d, '#fff', w, `opacity="${a}"`);
// Muslo y pantorrilla marcados, de frente y de atrás.
const musculos = (atras, c, a) => espejo(P(atras
  ? 'M104 280C101 300 103 320 106 334M112 292Q110 312 112 332M101 346q5-4 11 0M106 352V386M99 362Q96 376 104 388M112 364Q116 376 108 388'
  : 'M99 266C95 292 99 316 106 334M113 298Q117 322 107 337M102 345q5 5 10 0M99 358Q96 374 103 392', c, 1.4, `opacity="${a}"`));
const luzPiel = () => espejo(P('M93 270Q90 298 98 326M98 360Q96 374 100 386', LUZ, 3.4, 'opacity=".7"'));
const piernas = (atras, relleno, borde) => unir([[PIERNA], [PIERNA, ESPEJO]], relleno, borde) + musculos(atras, relleno === PIEL ? SOMBRA : '#fff', relleno === PIEL ? .75 : .3);
let serie = 0;
// La bota es la misma pierna pintada desde cierta altura, así siempre calza.
const botas = (alto, relleno, borde) => { const id = 'fn-b' + serie++;
  return `<clipPath id="${id}"><rect x="0" y="${alto}" width="240" height="200"/></clipPath>` +
    espejo(F(PIERNA, relleno, borde, 1.4, `clip-path="url(#${id})"`) + F(PIE, relleno, borde, 1.2) +
      P(`M${alto < 320 ? 91 : 97} ${alto}Q108 ${alto + 6} ${alto < 320 ? 120 : 117} ${alto}`, borde, 1.6) +
      reflejo(`M${alto < 320 ? 94 : 99} ${alto + 12}Q${alto < 320 ? 96 : 97} 336 101 ${alto < 320 ? 344 : alto + 20}M97 366Q96 378 102 394`, 2.6, .65)); };
// La cola sale de la parte baja de la espalda.
const cola = (fondo, borde, punta) => `<g class="cola">` +
  P('M122 232C140 262 178 262 186 232C192 208 176 194 184 170', borde, 11.5) + P('M122 232C140 262 178 262 186 232C192 208 176 194 184 170', fondo, 9) +
  reflejo('M146 250C166 258 182 246 184 228', 2, .55) + F('M180 172C172 160 178 150 182 140C184 150 192 150 190 160C196 158 196 154 196 152C200 164 194 176 184 172Z', punta, ORO, 1) + `</g>`;
const gluteos = (c, a, l) => espejo(P('M91 252Q101 271 119.5 260', c, 1.6, `opacity="${a}"`) + reflejo('M96 240Q92 250 99 258', 3.4, l)) + P('M120 236V260', c, 1.4, `opacity="${a}"`);
const redondo = (relleno, borde) => espejo(F('M106 226C92 232 84 248 87 260C90 273 110 274 119.8 262L119.8 232Z', relleno, borde, 1.3));
const espalda = () => P('M120 140V204', SOMBRA, 1.4, 'opacity=".7"') + espejo(P('M104 152Q108 166 117 170M112 190q3 8 1 14', SOMBRA, 1.3, 'opacity=".65"'));

const TRAJES = {
  noche: {
    cola: ['#1b1330', LILA, LILA],
    base: atras => unir([[TORSO], [PIERNA], [PIERNA, ESPEJO]], 'url(#fn-noche)', LILA) + musculos(atras, '#fff', .28) + botas(346, 'url(#fn-noche)', LILA),
    frente: () => M(120, 164, .85, corazon(PIEL, LILA, 1.4)) + P('M120 200V220M111 206q9 3 18 0M111 215q9 3 18 0', '#fff', 1.2, 'opacity=".3"') +
      reflejo('M103 152Q100 166 108 184', 3) + reflejo('M137 154Q141 166 134 182', 2, .5) + espejo(reflejo('M94 250Q90 286 98 322', 3.4, .65)) +
      P('M101 214Q120 224 139 214', MORADO, 6) + M(120, 221, .85, corazon(ORO, CREMA, .9)) + E(120, 219, 1.8, 1.8, NEGRO),
    atras: () => redondo('url(#fn-noche)', LILA) + M(120, 168, 1.9, corazon(PIEL, LILA, .7)) + P('M120 154V182', SOMBRA, 1.1, 'opacity=".7"') +
      reflejo('M103 150Q99 168 108 188', 3) + gluteos('#c39bff', .85, .75) + espejo(reflejo('M95 278Q92 302 99 322', 3, .55)) + P('M101 214Q120 224 139 214', MORADO, 6)
  },
  corse: {
    cola: ['#c39bff', CREMA, CELESTE],
    base: atras => piernas(atras, PIEL, SOMBRA) + luzPiel() + F(TORSO, PIEL, SOMBRA, .8) + botas(300, 'url(#fn-celeste)', CREMA),
    frente: () => F('M97 232Q120 246 143 232C150 242 153 256 151.5 276Q135 283 124 274L120 262L116 274Q105 283 88.5 276C87 256 90 242 97 232Z', NEGRO, LILA, 1.2) + reflejo('M95 246Q92 260 95 270', 3) +
      F('M101 158Q110 146 120 162Q130 146 139 158C139 174 134 183 133 193Q120 199 107 193C106 183 101 174 101 158Z', 'url(#fn-lila)', CREMA, 1.2) +
      P('M120 166V194M115 170L125 177M125 170L115 177M115 182L125 189M125 182L115 189', CREMA, 1) + reflejo('M105 162Q104 176 109 188', 2.6) +
      P('M120 198V218M111 204q9 3 18 0M111 213q9 3 18 0M108 198q-1 16 4 28M132 198q1 16-4 28', SOMBRA, 1.2, 'opacity=".85"') + E(120, 223, 1.3, 2, SOMBRA) +
      M(143, 248, 1, P('M0-12v8', ORO, 1) + helado()),
    atras: () => espalda() + F('M97 232Q120 244 143 232C152 240 157 252 153 264Q140 280 120 262Q100 280 87 264C83 252 88 240 97 232Z', NEGRO, LILA, 1.2) + gluteos('#c39bff', .85, .75) +
      F('M101 158Q120 168 139 158C139 174 134 183 133 193Q120 199 107 193C106 183 101 174 101 158Z', 'url(#fn-lila)', CREMA, 1.2) +
      P('M115 164L125 172L115 180L125 188L117 194M125 164L115 172L125 180L115 188L123 194', CREMA, 1) + M(120, 196, .5, corazon(ROSA, CREMA, 2))
  },
};
// Pantis de escamas y traje de baño de látex.
const CADERA = 'M106 224C96 236 89 246 90 258L150 258C151 246 144 236 134 224Z';
function piernasEscamas(atras) {
  const f = 'url(#fn-panti-escamas)';
  return F(TORSO, PIEL, SOMBRA, .8) + piernas(atras, PIEL, SOMBRA) + luzPiel() + espejo(F(PIERNA, f)) + F(CADERA, f) +
    musculos(atras, '#14081f', .35) + espejo(reflejo('M93 272Q91 298 98 324', 3, .5));
}
function banoFrente() {
  return F('M105 142L110 140Q113 157 120 159Q127 157 130 140L135 142C141 156 141 168 139 176C136 190 132 196 132 208C136 222 146 232 149 241C138 250 129 262 123 272Q120 277 117 272C111 262 102 250 91 241C94 232 104 222 108 208C108 196 104 190 101 176C99 168 99 156 105 142Z', 'url(#fn-noche)', LILA, 1.3) +
    M(120, 170, .75, corazon(PIEL, LILA, 1.5)) + reflejo('M104 152Q100 166 108 184', 3.2) + reflejo('M136 154Q140 166 134 182', 2, .5) +
    reflejo('M108 214Q103 228 97 238', 3.4, .65) + reflejo('M126 224Q128 244 122 260', 2, .4) +
    P('M108 212Q120 221 132 212', MORADO, 5) + M(120, 219, .8, corazon(ORO, CREMA, .9)) + E(120, 217, 1.7, 1.7, NEGRO) +
    brillos([[106, 234, 2.6], [134, 188, 2.4], [116, 252, 2, LILA]]);
}
function banoAtras() {
  return espalda() + F('M105 142L110 140Q111 188 120 198Q129 188 130 140L135 142C141 156 141 168 139 176C136 190 132 196 132 208C136 222 149 232 151 245C147 263 134 275 121 271L119 271C106 275 93 263 89 245C91 232 104 222 108 208C108 196 104 190 101 176C99 168 99 156 105 142Z', 'url(#fn-noche)', LILA, 1.3) +
    espejo(P('M93 252Q103 272 119 266', LILA, 1.3, 'opacity=".8"') + reflejo('M99 238Q93 249 101 259', 3.4, .7)) + P('M120 238V268', LILA, 1.3, 'opacity=".8"') +
    reflejo('M104 150Q100 168 108 188', 2.6) + P('M108 208Q120 214 132 208', MORADO, 4);
}

const fuegoPie = (x, y, kx, ky) => `<g transform="translate(${x} ${y}) scale(${kx} ${ky})">` +
  F('M-17 0C-22-12-13-17-13-29C-8-20-5-25-3-37C2-24 6-25 9-32C10-19 19-18 16 0Q0 7-17 0Z', 'url(#fn-fuego)', ORO, .8, 'opacity=".9"') +
  F('M-8 1C-11-7-4-10-4-18C0-10 3-12 5-17C7-9 11-6 8 1Q0 5-8 1Z', '#fff1c9', 'none', 1, 'opacity=".7"') + '</g>';
const burbujaPlanta = (x, y, k) => M(x, y, k, P('M0 6V-3', VERDE, 1.4) + M(0, -1, .3, F('M0 0C6-10 18-10 24 0C18 8 6 8 0 0Z', HOJA, BOSQUE, 2), -35) + M(0, 1, .3, F('M0 0C6-10 18-10 24 0C18 8 6 8 0 0Z', HOJA, BOSQUE, 2), 215) + E(7, 3, 2.2, 2.2, ROSA));
// Plataforma burbuja, con una plantita dentro.
const plataforma = () => espejo(F(PIE, PIEL, SOMBRA, .8) + F('M92 429Q103 424 114 429L114 434H92Z', MORADO, LILA, 1) + P('M101 412L113 423M113 412L101 423', LILA, 1.8) +
  F('M89 434Q89 431 93 431H115Q119 431 118 436L116 444Q104 448 91 444Z', 'url(#fn-burbuja)', CELESTE, 1.2) + burbujaPlanta(103, 440, .8) + reflejo('M93 434v7', 1.6));

// ---------- Sus tres trajes, en el orden en que se ganan ----------
const TRAJES_DE_FENIRA = [
  { nombre: 'Escamas', gana: 'al llegar', falta: '' },
  { nombre: 'Corsé lila', gana: 'con las 8 gatas', falta: 'El corsé lila se gana al reunir las 8 gatas.', id: 'corse' },
  { nombre: 'Gata nocturna', gana: "en L'Ossario", falta: "La gata nocturna espera a que se abra L'Ossario.", id: 'noche' }
];
const colaDe = n => TRAJES[TRAJES_DE_FENIRA[n].id] ? TRAJES[TRAJES_DE_FENIRA[n].id].cola : ['#1b1330', LILA, AMBAR];
function cuerpoDe(n, atras) {
  const id = TRAJES_DE_FENIRA[n].id;
  if (!id) return piernasEscamas(atras) + plataforma() + (atras ? banoAtras() : banoFrente());
  return TRAJES[id].base(atras) + (atras ? TRAJES[id].atras() : TRAJES[id].frente());
}
function frente(n, guino) {
  const p = POSES.garritas, [i, d] = p.brazos;
  return peloAtras() + cola(...colaDe(n)) + brazo(i) + brazo(d) + F(CUELLO, PIEL) + P('M111 122Q120 130 129 122', SOMBRA, 1, 'opacity=".5"') +
    cuerpoDe(n, false) + antebrazo(i) + antebrazo(d) + tatuajes(i, d) + colgante(n === 1 ? 186 : 192) + cabeza(guino) + p.manos(i, d);
}
function atras(n) {
  const [i, d] = POSES.reposo.brazos;
  return brazo(i) + brazo(d) + F(CUELLO, PIEL) + cuerpoDe(n, true) + antebrazo(i) + antebrazo(d) + enBrazo('lumellas', i.C, i.W, .45, .7) + enBrazo('brote', d.C, d.W, .5, .8) +
    mano(i, 'garra', 1.15) + mano(d, 'garra', 1.15) + cola(...colaDe(n)) + P('M109 134Q120 140 131 134', ORO, 1.2) + nuca();
}

// ---------- Cómo se la ve en cada pantalla ----------
const parada = (x, piso, k, s) => `<g transform="translate(${x - 120 * k} ${piso - 437 * k}) scale(${k})">${s}</g>`;
const texto = (x, y, t, tam, color = CREMA) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${tam}" fill="${color}" stroke="#0b0614" stroke-width="3" paint-order="stroke">${t}</text>`;
const cuadro = (vista, s, nombre) => `<svg viewBox="${vista}" role="img" aria-label="${nombre}">${s}</svg>`;
const suelo = (x, y, k = 1) => E(x, y, 56 * k, 5 * k, '#000', 'none', 1, 'opacity=".4"');

// En el jardín de Bellisimalandia.
const enJardin = n => suelo(96, 624, .54) + parada(96, 624, .54, frente(n));
// En el vestidor: entera, de frente o de espaldas; y su cara para elegir.
const entera = (n, deEspaldas) => cuadro('0 0 240 450', suelo(120, 441) + (deEspaldas ? atras(n) : frente(n)), 'Fenira, traje ' + TRAJES_DE_FENIRA[n].nombre);
const busto = n => cuadro('48 2 144 206', frente(n), TRAJES_DE_FENIRA[n].nombre);
// Cuando la nave arde y renace.
// Con letrero en la pantalla de caída; en pleno vuelo lo dice el susurro.
const renacer = (n, letrero) => cuadro('0 0 360 740', '<radialGradient id="fn-ardor"><stop offset="0" stop-color="#ff9f43" stop-opacity=".8"/><stop offset=".6" stop-color="#e8344e" stop-opacity=".35"/><stop offset="1" stop-color="#e8344e" stop-opacity="0"/></radialGradient>' +
  E(180, 380, 210, 300, 'url(#fn-ardor)') + '<g opacity=".45">' + fuegoPie(180, 610, 6.4, 11) + '</g>' + parada(180, 610, 1, frente(n)) + fuegoPie(92, 640, 4, 3.4) + fuegoPie(268, 640, 4, 3.4) + fuegoPie(180, 652, 5, 2) +
  brillos([[60, 180, 6, ORO], [306, 220, 5, AMBAR], [40, 420, 4, CORAL], [320, 470, 6, ORO], [86, 110, 4], [280, 120, 5, ORO]]) +
  (letrero ? texto(180, 70, 'Tornami, Fenira', 24, ORO) + texto(180, 700, 'la nave arde y renace', 16) : ''), 'Fenira aparece entre las llamas');
// El cierre: de espaldas en la puerta roja. La espalda va tres veces, recortada, para que dé pasos.
const RECORTES = [['fn-c-izq', 'M84 256H120V460H60V300H84Z'], ['fn-c-der', 'M120 256H156V300H180V460H120Z'], ['fn-c-alto', 'M-40 -40H280V300H156V264H84V300H-40Z']];
const umbral = n => {
  const de = atras(n), pieza = (clase, clip) => `<g class="${clase}"><g clip-path="url(#${clip})">${de}</g></g>`;
  return cuadro('0 70 360 660', RECORTES.map(([id, d]) => `<clipPath id="${id}"><path d="${d}"/></clipPath>`).join('') +
  '<linearGradient id="fn-luz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2170"/><stop offset=".55" stop-color="#f0b9d6"/><stop offset="1" stop-color="#fff1c9"/></linearGradient>' +
  Array.from({ length: 24 }, (_, i) => E((i * 89) % 352 + 4, (i * 131) % 600 + 80, i % 5 ? .9 : 1.7, i % 5 ? .9 : 1.7, i % 2 ? CELESTE : CREMA, 'none', 1, `class="titila" style="animation-delay:-${i % 6 * .4}s"`)).join('') +
  F('M62 610V240Q62 100 180 100Q298 100 298 240V610Z', '#8c1f2e', ORO, 2) + F('M80 610V242Q80 120 180 120Q280 120 280 242V610Z', 'url(#fn-luz)', ORO, 1.5) +
  F('M80 610V242Q80 196 98 166L112 188V642L80 610Z', ROJO, ORO, 1.5) + E(104, 420, 4, 4, ORO) + F('M80 610H280L332 660H28Z', '#fff1c9', 'none', 1, 'opacity=".22"') +
  M(150, 190, 2.1, burbujaPlanta(0, 0, 1)) + E(150, 190, 22, 22, 'url(#fn-burbuja)', CELESTE, 1) + M(240, 230, 1.4, burbujaPlanta(0, 0, 1)) + E(240, 230, 16, 16, 'url(#fn-burbuja)', CELESTE, 1) +
  '<g class="cie-sombra">' + suelo(184, 606) + '</g>' +
  `<g class="cie-ella" transform="translate(${184 - 120 * .96} ${606 - 437 * .96}) scale(.96)">` +
  '<g class="cie-atras">' + pieza('cie-izq', 'fn-c-izq') + pieza('cie-der', 'fn-c-der') + pieza('cie-torso', 'fn-c-alto') + '</g>' +
  `<g class="cie-frente" visibility="hidden">${frente(n)}</g><g class="cie-guino" visibility="hidden">${frente(n, true)}</g></g>` +
  brillos([[108, 260, 5], [262, 170, 4, ORO], [254, 420, 5], [120, 520, 4, ORO]]) +
  '<g class="cie-letrero">' + texto(180, 690, 'Sono tornate. Anche tu.', 19, ORO) + texto(180, 714, 'ellas volvieron. Tú también.', 14) + '</g>', 'Fenira en la puerta roja');
};
// Camina, se da vuelta, te guiña un ojo y sigue hasta perderse en la luz.
// Devuelve una función que dibuja el segundo s y responde true cuando ya terminó.
function caminata(donde, n) {
  donde.innerHTML = umbral(n);
  const q = c => donde.querySelector(c);
  const svg = q('svg'), ella = q('.cie-ella'), sombra = q('.cie-sombra'), de = q('.cie-atras'), izq = q('.cie-izq'), der = q('.cie-der'), torso = q('.cie-torso'),
    cara = q('.cie-frente'), guino = q('.cie-guino'), letrero = q('.cie-letrero');
  const entre = v => Math.max(0, Math.min(1, v)), suave = v => { const u = entre(v); return u * u * (3 - 2 * u); };
  const ver = (g, si) => g.setAttribute('visibility', si ? 'visible' : 'hidden');
  const ancho = (g, a) => g.setAttribute('transform', `translate(120 0) scale(${Math.max(.05, a)} 1) translate(-120 0)`);
  return s => {
    const antes = suave((s - .7) / 1.4), despues = suave((s - 5.3) / 3.3);
    const k = .96 - .12 * antes - .52 * despues, x = 184 - 2 * antes - 2 * despues, piso = 606 - 30 * antes - 124 * despues;
    const se_va = entre(((s - 5.3) / 3.3 - .55) / .45);
    ella.setAttribute('transform', `translate(${x - 120 * k} ${piso - 437 * k}) scale(${k})`);
    sombra.setAttribute('transform', `translate(${x} ${piso}) scale(${k / .96}) translate(-184 -606)`);
    ella.style.opacity = sombra.style.opacity = 1 - se_va;
    ella.style.filter = se_va && se_va < 1 ? `brightness(${1 + se_va * 2.5})` : '';

    const andando = (s > .7 && s < 2.1) || (s > 5.3 && s < 8.6);
    const fase = (s - (s < 4 ? .7 : 5.3)) * Math.PI * 1.8;
    const paso = (g, lado) => g.setAttribute('transform', `translate(0 ${andando ? -18 * Math.max(0, Math.sin(fase + lado)) : 0})`);
    paso(izq, 0); paso(der, Math.PI);
    const vaiven = andando ? Math.sin(fase) : 0;
    torso.setAttribute('transform', `translate(${vaiven * 3} ${andando ? -Math.abs(Math.cos(fase)) * 4 : 0}) rotate(${vaiven * 1.6} 120 260)`);

    // La media vuelta se hace angostando un lado y abriendo el otro.
    const deFrente = s >= 2.3 && s < 5.1, cierraOjo = deFrente && s >= 3.5 && s < 4.25;
    ver(de, !deFrente); ver(cara, deFrente && !cierraOjo); ver(guino, cierraOjo);
    ancho(de, s < 3 ? (2.3 - s) / .2 : s < 6 ? (s - 5.1) / .2 : 1);
    if (s < 2.1 || s >= 5.3) ancho(de, 1);
    const abre = s < 4 ? (s - 2.3) / .2 : (5.1 - s) / .2;
    ancho(cara, Math.min(1, abre)); ancho(guino, Math.min(1, abre));
    // Mientras te mira, la vista se acerca.
    const cerca = suave((s - 2.5) / .5) - suave((s - 4.5) / .4);
    svg.setAttribute('viewBox', [92 * cerca, 70 + 84 * cerca, 360 - 180 * cerca, 660 - 330 * cerca].join(' '));
    letrero.style.opacity = entre((s - 8.6) / .8);
    return s >= 9.6;
  };
}

const defs = "<svg width=\"0\" height=\"0\" style=\"position:absolute\" aria-hidden=\"true\"><linearGradient id=\"fn-melena\" gradientUnits=\"userSpaceOnUse\" x1=\"0\" y1=\"10\" x2=\"0\" y2=\"142\">\n    <stop offset=\"0\" stop-color=\"#ffd166\"/><stop offset=\".34\" stop-color=\"#ff8a3d\"/><stop offset=\".68\" stop-color=\"#e8344e\"/><stop offset=\"1\" stop-color=\"#7b2cbf\"/></linearGradient><linearGradient id=\"fn-noche\" gradientUnits=\"userSpaceOnUse\" x1=\"88\" y1=\"140\" x2=\"152\" y2=\"420\">\n    <stop offset=\"0\" stop-color=\"#3a2a55\"/><stop offset=\".3\" stop-color=\"#120d1c\"/><stop offset=\".7\" stop-color=\"#2a1b47\"/><stop offset=\"1\" stop-color=\"#08060d\"/></linearGradient><linearGradient id=\"fn-lila\" gradientUnits=\"userSpaceOnUse\" x1=\"90\" y1=\"150\" x2=\"150\" y2=\"230\">\n    <stop offset=\"0\" stop-color=\"#e3c8ff\"/><stop offset=\".35\" stop-color=\"#9a63e0\"/><stop offset=\".75\" stop-color=\"#c39bff\"/><stop offset=\"1\" stop-color=\"#5b2a86\"/></linearGradient><linearGradient id=\"fn-celeste\" gradientUnits=\"userSpaceOnUse\" x1=\"88\" y1=\"290\" x2=\"125\" y2=\"430\">\n    <stop offset=\"0\" stop-color=\"#e8f8ff\"/><stop offset=\".4\" stop-color=\"#6fb8f0\"/><stop offset=\".8\" stop-color=\"#9fd8ff\"/><stop offset=\"1\" stop-color=\"#2b6fb8\"/></linearGradient><pattern id=\"fn-panti-escamas\" patternUnits=\"userSpaceOnUse\" width=\"8\" height=\"8\"><rect width=\"8\" height=\"8\" fill=\"#2b1a66\" opacity=\".78\"/><path d=\"M0 0Q4 6 8 0M-4 4Q0 10 4 4M4 4Q8 10 12 4\" fill=\"none\" stroke=\"#4fe0d0\" stroke-width=\".9\"/><circle cx=\"4\" cy=\"1.4\" r=\".8\" fill=\"#c39bff\"/><circle cx=\"0\" cy=\"5.4\" r=\".8\" fill=\"#ff5fa8\"/></pattern><radialGradient id=\"fn-burbuja\" cx=\"38%\" cy=\"32%\" r=\"75%\"><stop offset=\"0\" stop-color=\"#ffffff\" stop-opacity=\".45\"/><stop offset=\".7\" stop-color=\"#9fd8ff\" stop-opacity=\".22\"/><stop offset=\"1\" stop-color=\"#c39bff\" stop-opacity=\".55\"/></radialGradient><linearGradient id=\"fn-fuego\" x1=\"0\" y1=\"1\" x2=\"0\" y2=\"0\"><stop offset=\"0\" stop-color=\"#ffd166\"/><stop offset=\".5\" stop-color=\"#ff9f43\"/><stop offset=\"1\" stop-color=\"#e8344e\"/></linearGradient></svg>";
return { defs, trajes: TRAJES_DE_FENIRA, enJardin, entera, busto, renacer, caminata };
})();

// Bellisimalandia: el jardín donde viven las gatas.
const JARDIN = (() => {
const CREMA = '#f6e7f2', ORO = '#ffd166', AMBAR = '#ff9f43', CORAL = '#ff6b6b', ROSA = '#ff5fa8', CIAN = '#4fe0d0',
  LILA = '#c39bff', MORADO = '#5b2a86', CELESTE = '#9fd8ff', TURCO = '#1746b0', NEGRO = '#141018',
  PIEL = '#b9794f', SOMBRA = '#94583a', LUZ = '#d99a6c', ROJO = '#d42b3c', VERDE = '#3fa87a', HOJA = '#7ed6a5', BOSQUE = '#1f5c4a',
  TRONCO = '#5a3550', VETA = '#8a5a74';
const P = (d, s, w, x = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const F = (d, f, s = 'none', w = 1, x = '') => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" ${x}/>`;
const E = (x, y, rx, ry, f, s = 'none', w = 1, x2 = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}" ${x2}/>`;
const G = (c, s, t = '') => `<g class="${c}" transform="${t}">${s}</g>`;
const M = (x, y, k, s, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${s}</g>`;
const T = (x, y, t, tam, c, x2 = '') => `<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${tam}" ${x2}>${t}</text>`;
const espejo = (s, eje = 120) => s + `<g transform="translate(${eje * 2} 0) scale(-1 1)">${s}</g>`;
const degradado = (id, paradas, dir = 'x1="0" y1="0" x2="0" y2="1"') => `<linearGradient id="${id}" ${dir}>` +
  paradas.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('') + '</linearGradient>';

// ---------- Cosas suyas, centradas en 0,0 ----------
const corazon = (f, s = 'none', w = 1) => F('M0 9C-13 0-12-10-5-10C-2-10 0-7 0-5C0-7 2-10 5-10C12-10 13 0 0 9Z', f, s, w);
const helado = () => F('M-6 0L0 17L6 0Z', '#e8a96a', CREMA, .8) + P('M-4 4L2 10M4 4L-2 10', '#a9693a', .8) +
  E(0, -3, 7.5, 6, ROSA, CREMA, .8) + E(0, -10, 6, 5, CELESTE, CREMA, .8) + E(1, -15, 1.8, 1.8, ROJO);
const gatito = (c, s = CREMA) => F('M-7 5C-9-1-8-5-7-9L-3-5Q0-6 3-5L7-9C8-5 9-1 7 5Q0 10-7 5Z', c, s, .9) + E(-2.6, 1, .9, 1.3, NEGRO) + E(2.6, 1, .9, 1.3, NEGRO);
const nazar = r => E(0, 0, r, r, TURCO, CREMA, .7) + E(0, 0, r * .66, r * .66, CREMA) + E(0, 0, r * .46, r * .46, CELESTE) + E(0, 0, r * .22, r * .22, NEGRO);
const tiburon = (c = '#8fb8e8') => F('M-24 0C-16-12 4-14 18-4L28-13L25 0L28 12L18 5C4 13-16 11-24 0Z', c, CREMA, 1.2) +
  F('M-3-10L3-20L9-9Z', c, CREMA, 1.2) + F('M-20 3C-10 10 6 10 16 4C4 6-10 6-20 3Z', CREMA) + F('M-2 7L2 15L8 6Z', c, CREMA, 1) +
  E(-13, -2, 1.9, 2.4, NEGRO) + E(-12.4, -3, .7, .7, CREMA) + P('M-21 3q4 3 8 0', NEGRO, 1) + E(-9, 2, 2.4, 1.3, ROSA);
const destello = (r, c) => F(`M0 ${-r}Q0 0 ${r} 0Q0 0 0 ${r}Q0 0 ${-r} 0Q0 0 0 ${-r}Z`, c);
const brillos = pts => pts.map(([x, y, r, c = CREMA], i) => G('titila', M(x, y, 1, destello(r, c)), '').replace('class="titila"', `class="titila" style="animation-delay:-${i % 5 * .5}s"`)).join('');
const escorpio = (c, p) => { const pts = [[-30, -14], [-22, -4], [-12, -10], [-4, 2], [2, 14], [10, 22], [22, 22], [30, 14], [26, 4]];
  return P('M' + pts.map(q => q.join(' ')).join('L'), c, .9, 'opacity=".75"') + P('M-22-4L-30 4', c, .9, 'opacity=".75"') +
    pts.concat([[-30, 4]]).map(([x, y], i) => E(x, y, i === 3 ? 3 : 1.8, i === 3 ? 3 : 1.8, i === 3 ? ROSA : p)).join(''); };
const amuleto = () => {
  const ala = F('M-7-1C-16-4-24-14-27-23C-19-21-14-17-11-12C-12-20-9-24-6-27C-5-20-4-14-3-9Z', AMBAR, ORO, 1) + F('M-9 3C-17 4-24 0-29-7C-21-7-15-5-8-3Z', CORAL, ORO, .8);
  return ala + `<g transform="scale(-1 1)">${ala}</g>` + F('M-5 9C-9 18-6 24 0 30C6 24 9 18 5 9Z', CORAL, ORO, 1) + F('M-2 11C-4 17-2 21 0 24C2 21 4 17 2 11Z', ORO) +
    E(0, 0, 13, 13, ORO) + nazar(11) + M(0, -28, .42, escorpio(CREMA, CELESTE));
};

// ========== El lugar ==========
const gata = (i, x, y, w) => ARTE.gato(i).replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${w * 196 / 176}" `);
const pose = (p, i, x, suelo, k) => M(x - 68 * k, suelo - 93 * k, k, ARTE.pose(p, i));
const halo = (x, y, r) => E(x, y, r, r, 'url(#j-halo)');
const hojas = (x, y, r, c, borde) => [[0, 0, 1], [-.9, .25, .75], [.9, .3, .75], [-.45, -.6, .7], [.5, -.55, .72], [0, .6, .65]]
  .map(([dx, dy, k]) => E(x + dx * r, y + dy * r, r * k, r * k * .82, c, borde, 1)).join('');
const hojita = (x, y, g, k, c = HOJA) => M(x, y, k, F('M0 0C6-10 18-10 24 0C18 8 6 8 0 0Z', c, BOSQUE, 1) + P('M2 0H21', BOSQUE, .8), g);
const flor = (x, y, c, k = 1) => M(x, y, k, [0, 1, 2, 3, 4].map(n => E(Math.cos(n * 1.257) * 4.6, Math.sin(n * 1.257) * 4.6, 3.4, 3.4, c)).join('') + E(0, 0, 2.4, 2.4, ORO));
const seta = (x, y, k, c) => M(x, y, k, F('M-4 0Q-6-9-3-12L3-12Q6-9 4 0Z', CREMA) + F('M-13-11Q-12-26 0-26Q12-26 13-11Q0-15-13-11Z', c, CREMA, 1) + E(-5, -18, 2, 2, CREMA) + E(4, -21, 1.6, 1.6, CREMA) + E(7, -15, 1.4, 1.4, CREMA));
const pasto = (x, y, c) => P(`M${x} ${y}q-2-9-7-13M${x} ${y}q0-11 1-17M${x} ${y}q3-9 8-12`, c, 1.6);
// Una burbuja que flota con su planta dentro.
const PLANTAS = {
  monstera: () => P('M0 14Q-2 4-8-2M0 14Q3 2 9-6', BOSQUE, 1.6) + F('M-8-2C-20 0-20-14-10-16C-2-17 2-8-2-3Z', VERDE, HOJA, 1) + F('M9-6C2-10 4-22 14-20C22-18 20-6 9-6Z', HOJA, BOSQUE, 1) + P('M-12-9l5 3M-9-13l3 5M10-14l4 3', NEGRO, 1),
  helecho: () => [-55, -28, 0, 28, 55].map(g => M(0, 12, 1, P('M0 0Q2-14 0-28', VERDE, 1.4) + [8, 14, 20, 25].map((y, i) => E(-4 + i * .4, -y, 3.6 - i * .5, 1.6, HOJA) + E(4 - i * .4, -y - 2, 3.6 - i * .5, 1.6, HOJA)).join(''), g)).join(''),
  suculenta: () => [[0, 1], [-50, .9], [50, .9], [-90, .7], [90, .7]].map(([g, k]) => M(0, 8, k, F('M0 2C-7-4-6-14 0-19C6-14 7-4 0 2Z', HOJA, VERDE, 1), g)).join('') + E(0, 8, 3, 3, ROSA),
  flor: () => P('M0 16V-4', VERDE, 1.8) + hojita(0, 8, -28, .45) + hojita(0, 10, 208, .45) + flor(0, -8, LILA, 1.6),
  seta: () => seta(-4, 14, .9, ROSA) + seta(9, 15, .55, LILA),
  arbolito: () => P('M0 16Q-3 6 1-2M0 6Q7 3 9-4', TRONCO, 3) + hojas(-2, -10, 9, VERDE, HOJA) + hojas(10, -7, 5, HOJA, VERDE),
  brote: () => P('M0 14V0', VERDE, 1.8) + hojita(0, 2, -36, .55) + hojita(0, 2, 216, .55)
};
const burbuja = (x, y, r, cual, ritmo) => G('flota ' + ritmo, M(x, y, 1,
  E(0, 0, r, r, 'url(#j-burbuja)', CELESTE, 1.2) + M(0, 1, r / 26, PLANTAS[cual]()) +
  F(`M${-r * .5} ${r * .62}Q0 ${r * .98} ${r * .5} ${r * .62}Q0 ${r * .72} ${-r * .5} ${r * .62}Z`, '#6b4a3a') +
  P(`M${-r * .68} ${-r * .28}Q${-r * .55} ${-r * .66} ${-r * .14} ${-r * .76}`, '#fff', 1.8, 'opacity=".85"') + E(r * .5, r * .42, r * .07, r * .07, '#fff', 'none', 1, 'opacity=".7"')));

// cuantos: gatos del primer viaje (1 a 4). rescatadas: gatas de la puerta roja. nuevo: el que recién llega, o -1.
const ZONAS = [[56, 196, 62, 70], [46, 292, 52, 62], [14, 538, 56, 64], [132, 410, 76, 58], [248, 192, 74, 54], [260, 272, 56, 64], [214, 410, 72, 56], [262, 538, 60, 66]];
function jardin({ hueso, cuantos, rescatadas, nuevo, fenira }) {
  const esta = i => i < 4 ? i < cuantos : rescatadas > i - 4;
  const si = (i, s) => !esta(i) ? '' : i === nuevo ? `<g class="llega">${s}</g>` : s;
  const tronco = F('M-2 560C14 500 18 420 14 340C10 270 6 210-2 150L34 140C38 200 44 260 46 330C50 420 48 500 66 560Z', TRONCO, VETA, 1.4) +
    P('M18 520Q28 440 22 360M30 320Q26 250 20 190M38 500Q34 460 38 420', VETA, 1.4, 'opacity=".7"');
  // las ramas donde descansan
  const rama = (d, w) => P(d, VETA, w + 2.4) + P(d, TRONCO, w);
  const izq = tronco + rama('M28 262Q70 258 132 270', 11) + rama('M34 352Q62 348 104 358', 9);
  const der = `<g transform="translate(360 0) scale(-1 1)">${tronco + rama('M30 244Q76 238 128 250', 11) + rama('M36 336Q66 330 108 340', 9)}</g>`;
  // La hamaca cuelga de los dos troncos.
  const tela = 'M46 396C90 446 130 463 180 463C230 463 270 446 314 396C298 478 244 500 180 500C116 500 62 478 46 396Z';
  const hamaca = P('M38 384L46 396M322 384L314 396', ORO, 2.4) + E(38, 383, 4, 4, ORO) + E(322, 383, 4, 4, ORO) +
    F('M46 396C90 424 130 432 180 432C230 432 270 424 314 396C270 440 230 452 180 452C130 452 90 440 46 396Z', '#4a2670') +
    si(3, pose(0, 3, 166, 466, .7)) + si(6, pose(0, 6, 248, 461, .66)) +
    F(tela, 'url(#j-hamaca)', LILA, 1.6) + P('M62 428Q180 520 298 428M90 458Q180 522 270 458', CREMA, 1, 'opacity=".5" stroke-dasharray="6 5"') +
    Array.from({ length: 13 }, (_, i) => { const u = (i + 1) / 14, x = 46 + 268 * u, y = 396 + 102 * 4 * u * (1 - u); return P(`M${x} ${y - 2}v13`, LILA, 1.4) + E(x, y + 13, 2, 2, ORO); }).join('');
  const copas = hojas(14, 120, 46, BOSQUE, VERDE) + hojas(62, 92, 30, VERDE, HOJA) + hojas(2, 190, 26, VERDE, HOJA) +
    hojas(348, 108, 48, BOSQUE, VERDE) + hojas(296, 76, 26, VERDE, HOJA) + hojas(362, 188, 28, VERDE, HOJA);
  // helados que crecen como frutos
  const frutos = [[88, 120, .9], [36, 158, .75], [280, 112, .85], [330, 156, .7]].map(([x, y, k]) => P(`M${x} ${y - 24}v10`, VERDE, 1.4) + M(x, y, k, helado(), 180)).join('');
  const ojos = [[118, 270, 24], [100, 357, 18], [244, 248, 30], [268, 339, 20]].map(([x, y, l]) => P(`M${x} ${y + 3}v${l}`, ORO, .8) + M(x, y + l + 9, 1, nazar(5.5))).join('');
  const nave = ARTE.nave(hueso).replace('<svg ', '<svg x="12" y="12" width="58" height="58" ');
  // Zonas para tocar: primero Fenira y encima los gatos, para que ninguno quede tapado.
  const zona = (marca, [x, y, w, h], nombre) => `<rect class="visitar" ${marca} x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="transparent" role="button" tabindex="0" aria-label="${nombre}"/>`;
  const zonas = zona('data-fenira', [58, 392, 76, 232], 'Fenira: abrir el vestidor') +
    ZONAS.map((z, i) => esta(i) ? zona(`data-gato="${i}"`, z, 'Visitar a ' + FICHAS_GATOS[i].apodo) : '').join('');
  const dibujo = '<defs>' + degradado('j-cielo', [[0, '#140a2c'], [.34, '#3a2170'], [.62, '#8c66c6'], [.8, '#f0b9d6']]) +
    degradado('j-agua', [[0, '#7fc8d8'], [1, '#2b4f8f']]) + degradado('j-hamaca', [[0, '#a06ad8'], [1, '#5b2a86']]) +
    '<radialGradient id="j-burbuja" cx="38%" cy="32%" r="70%"><stop offset="0" stop-color="#ffffff" stop-opacity=".3"/><stop offset=".7" stop-color="#9fd8ff" stop-opacity=".12"/><stop offset="1" stop-color="#c39bff" stop-opacity=".34"/></radialGradient>' +
    '<radialGradient id="j-halo"><stop offset="0" stop-color="#fff1c9" stop-opacity=".5"/><stop offset="1" stop-color="#fff1c9" stop-opacity="0"/></radialGradient></defs>' +
    '<rect width="360" height="640" fill="url(#j-cielo)"/>' +
    Array.from({ length: 30 }, (_, i) => G('titila', E((i * 97) % 352 + 4, (i * 61) % 250 + 8, i % 6 ? .8 : 1.6, i % 6 ? .8 : 1.6, CREMA))).join('') +
    F('M258 22C300 22 300 80 256 80C244 80 236 76 231 69C264 80 286 36 258 22Z', '#fff1c9', ORO, 1) + M(104, 46, .9, escorpio(CREMA, CELESTE)) +
    G('nada', M(92, 138, .72, tiburon())) + G('nada dos', `<g transform="translate(268 176) scale(-.6 .6)">${tiburon(LILA)}</g>`) +
    // colinas lejanas
    F('M0 440Q70 388 150 430T300 414Q336 400 360 420V640H0Z', '#5d4a9a') + F('M0 486Q96 444 190 478T360 462V640H0Z', '#2f6f63') +
    copas + izq + der + frutos + ojos +
    burbuja(182, 78, 22, 'brote', 'lento') + burbuja(178, 156, 34, 'arbolito', '') + burbuja(122, 208, 22, 'monstera', 'rapido') + burbuja(240, 118, 19, 'suculenta', 'rapido') +
    burbuja(182, 244, 28, 'helecho', 'lento') + burbuja(180, 328, 24, 'flor', '') + burbuja(132, 318, 15, 'seta', 'lento') + burbuja(228, 296, 17, 'brote', 'rapido') +
    // gatitas en lo alto
    si(0, halo(86, 232, 42) + gata(0, 56, 196, 62)) + si(1, halo(70, 326, 38) + gata(1, 46, 292, 52)) +
    si(4, halo(286, 224, 40) + pose(2, 4, 284, 240, .55)) + si(5, halo(288, 306, 40) + gata(5, 260, 272, 56)) +
    G('mece', halo(180, 440, 100) + hamaca) +
    // suelo, agua y plantas
    F('M0 540Q90 512 180 536T360 524V640H0Z', BOSQUE) +
    E(180, 574, 74, 24, 'url(#j-agua)', CELESTE, 1.4) + P('M132 572q12-4 24 0M196 582q14-4 28 0M160 588q10-3 20 0', CREMA, 1, 'opacity=".6"') +
    G('aleta', P('M150 578q14-7 28-3M196 576q12-2 24 3', CREMA, 1.2, 'opacity=".8"') +
      F('M167 576C170 560 180 549 195 544C191 555 192 567 200 576Z', '#8fb8e8', CREMA, 1.2) + P('M178 568q4-10 11-16', '#fff', 1.2, 'opacity=".6"') +
      P('M160 578q12 4 24 0t24 0', CREMA, 1.4, 'opacity=".9"')) +
    [[136, 566], [228, 570], [190, 590]].map(([x, y], i) => E(x, y, 11, 4.6, VERDE, HOJA, 1) + (i < 2 ? flor(x + 1, y - 3, i ? LILA : ROSA, .75) : '')).join('') +
    [[18, 566], [96, 548], [126, 612], [246, 612], [262, 546], [346, 562], [58, 622], [308, 628]].map(([x, y], i) => pasto(x, y, i % 2 ? HOJA : VERDE)).join('') +
    seta(112, 566, 1, ROSA) + seta(126, 570, .65, LILA) + seta(346, 616, .9, AMBAR) + flor(22, 590, LILA, 1.1) + flor(250, 590, CREMA, .9) + flor(58, 612, ROSA) + flor(330, 540, CELESTE) +
    hojita(2, 536, -60, 1.5) + hojita(4, 540, -18, 1.3, VERDE) + hojita(358, 530, 240, 1.5) + hojita(356, 536, 198, 1.3, VERDE) +
    halo(52, 568, 46) + M(84, 586, 1, P('M-14 2L14 9M-14 9L14 2', '#8f5a32', 5) + G('respira', F('M-10 3C-15-10-5-15-3-27C2-19 3-17 7-22C14-10 14 0 7 3Z', CORAL, ORO, 1) + F('M-4 3C-7-5 0-9 0-15C5-9 7-2 3 3Z', ORO))) + si(2, gata(2, 14, 538, 56)) +
    M(336, 568, 1, E(0, 0, 15, 24, ORO, CREMA, 1) + E(0, 0, 11, 20, '#2b2147', ORO, 1) + P('M-5 5L2-10M0 11L6-2', CREMA, 1.2, 'opacity=".6"')) + si(7, halo(284, 576, 46) + pose(1, 7, 290, 598, .6)) +
    brillos([[150, 190, 4], [226, 214, 3.4, ORO], [122, 392, 3], [252, 388, 4, ORO], [180, 516, 3.4, ORO], [66, 500, 3], [308, 502, 3.6, ORO]]);
  return `<svg viewBox="0 0 360 640" class="jardin" role="group" aria-label="Bellisimalandia">` + dibujo +
    G('flota lento', nave) + T(180, 22, 'XXI', 15, ORO) + fenira + T(180, 632, 'Bellisimalandia', 20, CREMA, 'stroke="#140a2c" stroke-width="3" paint-order="stroke"') + zonas + '</svg>';
}


return jardin;
})();
