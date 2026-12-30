// Dibujos en SVG: la Musa, los huesos, los gatos y Bellisimalandia.
const ARTE = (() => {
  const P = (d, s, w, x = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const F = (d, f, s = 'none', w = 1) => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const E = (x, y, rx, ry, f, s = 'none', w = 1, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}" ${extra}/>`;
  const T = (x, y, t, s, c) => `<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" style="font-size:${s}px">${t}</text>`;
  const G = (x, y, k, s, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${s}</g>`;
  const A = (c, s) => `<g class="${c}">${s}</g>`;

  const c1 = 'var(--c1)', c2 = 'var(--c2)', c3 = 'var(--c3)', fondo = 'var(--b)';
  const R = (d, w) => P(d, c1, w + 3) + P(d, c2, w) + P(d, c3, w * .22, 'transform="translate(-.6 -.8)"');
  const espejo = s => s + `<g transform="translate(120 0) scale(-1 1)">${s}</g>`;

  function musa() {
    let f = espejo(R('M45 66C16 76 8 44 26 0', 4) + P('M26 14q-8-4-12-14M25 18q4-8 10-18', c2, 1));
    f += espejo(R('M50 128C38 160 56 182 36 220', 7) + P('M46 150C30 172 30 198 14 220', c2, 2));
    f += F('M55 56C54 62 46 63 43 68C50 80 54 92 54 100C52 110 42 116 44 128C48 138 56 140 60 146C64 140 72 138 76 128C78 116 68 110 66 100C66 92 70 80 77 68C74 63 66 62 65 56Z', c1, c3);
    for (let i = 0; i < 5; i++) f += espejo(P(`M59 ${68 + i * 7}Q${46 + i} ${68 + i * 7} ${48 + i * 1.4} ${78 + i * 6}`, c3, 1.2));
    f += espejo(P('M59 112C46 112 44 124 56 134M58 118C51 118 50 124 56 128', c2, 2));
    for (let y = 62; y < 142; y += 6.5) f += E(60, y, 3, 2.2, c2, c3, .6);
    [[-1, 30], [-1, 18], [1, 18], [1, 30]].forEach(q => {
      f += R(`M60 24C${60 + q[0] * q[1]}-4 ${60 + q[0] * (q[1] + 16)} 30 ${60 + q[0] * (q[1] + 4)} 58`, 2.5);
    });
    f += F('M60 20C70 22 70 40 66 47L60 56L54 47C50 40 50 22 60 20Z', c3);
    f += espejo(P('M53 36q2.5 2.5 5 .5', c1, .9)) + P('M57 47q3 1.5 6 0', c2, 1.2) + P('M60 37l0 6', c2, .6);
    return `<svg viewBox="0 0 120 220" aria-hidden="true">${f}</svg>`;
  }

  // Grupo SVG de un hueso en caja 100x100.
  function hueso(clave, relleno, linea, hueco, luz) {
    const h = HUESOS[clave], [lx, ly] = h.luz;
    return F(h.d, relleno, linea, 2) + h.huecos.map(q => E(q[0], q[1], q[2], q[3], hueco, linea, .9)).join('') +
      E(lx, ly, 4, 6, '#fff3ee') + E(lx, ly, 9, 12, 'none', luz, 1.2, 'class="pulso"') + E(lx, ly, 15, 18, 'none', luz, .7, 'opacity=".5"');
  }
  const nave = clave => `<svg viewBox="0 0 100 100" aria-hidden="true">${hueso(clave, c1, c3, fondo, c3)}</svg>`;

  function fenix(clave) {
    let s = '';
    [-1, 1].forEach(d => {
      for (let i = 0; i < 9; i++) {
        const a = (-68 + i * 12) * Math.PI / 180, L = 96 - Math.abs(i - 2) * 6;
        const x = 100 + d * Math.cos(a) * L, y = 88 + Math.sin(a) * L;
        const mx = 100 + d * Math.cos(a - .4) * L * .62, my = 88 + Math.sin(a - .4) * L * .62;
        const camino = `M${100 + d * 14} 92Q${mx} ${my} ${x} ${y}`;
        s += P(camino, c2, 7, 'opacity=".45"') + P(camino, i % 3 ? c2 : c3, i % 3 ? 2 : 1) + E(x, y, 2.2, 3, c3);
      }
    });
    s += G(68, 56, .64, hueso(clave, c1, c3, fondo, c3));
    return `<svg viewBox="0 -12 200 166" aria-hidden="true">${A('flota', s)}</svg>`;
  }

  // --- Bellisimalandia: colores propios ---
  const rosa = '#ff5fa8', cian = '#4fe0d0', oro = '#ffd166', crema = '#f6e7f2', rojo = '#d42b3c', hondo = '#2a1b47', noche = '#160d2b';

  const cola = (d, f, s, w) => P(d, s, w + 2.4) + P(d, f, w);
  const estrella = (x, y, r, c) => F(`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`, c);
  const antena = (x, y) => P(`M${x - 4} ${y}C${x - 7} ${y - 12} ${x - 13} ${y - 12} ${x - 15} ${y - 19}M${x + 4} ${y}C${x + 7} ${y - 12} ${x + 13} ${y - 12} ${x + 15} ${y - 19}`, cian, 1) + E(x - 15, y - 20, 2.4, 2.4, cian) + E(x + 15, y - 20, 2.4, 2.4, cian);
  const ojo = (x, y, c) => F(`M${x - 7} ${y}Q${x} ${y - 7} ${x + 7} ${y - 1}Q${x} ${y + 6} ${x - 7} ${y}Z`, c, noche, .8) + E(x, y - .5, 1.4, 4, noche) + E(x + 2, y - 2, 1, 1, '#fff');

  function sentado(relleno, linea) {
    return F('M80 72C64 74 60 92 59 106C46 112 44 134 60 136L100 136C116 134 114 112 101 106C100 92 96 74 80 72Z', relleno, linea, 1.4) +
      P('M59 106C68 108 72 120 68 134M101 106C92 108 88 120 92 134', linea, 1) +
      F('M70 100L69 132Q69 138 75 137Q80 137 79 132L79 106ZM90 100L91 132Q91 138 85 137Q80 137 81 132L81 106Z', relleno, linea, 1.2) +
      F('M56 56L54 24L70 38Q80 35 90 38L106 24L104 56C104 70 92 77 80 77C68 77 56 70 56 56Z', relleno, linea, 1.4) +
      F('M58 32L66 39L59 46ZM102 32L94 39L101 46Z', rosa) + ojo(69, 55, oro) + ojo(91, 55, oro) +
      F('M77 63L83 63L80 66.5Z', rosa) +
      P('M80 66.5q-3 5-7 2M80 66.5q3 5 7 2M66 65l-18-3M66 68l-17 4M94 65l18-3M94 68l17 4', linea, .8) +
      F('M80 39C75 40 75 49 81 50C78 47 78 42 80 39Z', oro);
  }

  // Augurio: velos violeta y un tercer ojo en la frente.
  const lila = '#c39bff';
  const velos = () => F('M58 40C40 62 40 98 46 120C56 104 62 90 62 66Z', '#4a2c78', lila, 1) + F('M102 40C120 62 120 98 114 120C104 104 98 90 98 66Z', '#4a2c78', lila, 1);
  const tercerOjo = (x, y) => E(x, y, 7, 4.5, crema, lila, 1.2) + E(x, y, 2.4, 3.4, noche);

  // Spina: el signo de Escorpio y un aguijón con una perlita para no pinchar.
  const coral = '#ff6b6b';
  const signo = (x, y, w) => P(`M${x - 8} ${y - 5}v10M${x - 8} ${y - 3}q4-4 4 1v7M${x - 4} ${y - 3}q4-4 4 1v5q0 3 7 3M${x + 4} ${y}l4 6l-6 2`, coral, w);
  const aguijon = () => [[112, 132], [126, 131], [138, 122], [145, 108], [147, 93], [143, 78], [137, 65], [130, 53]]
    .map((q, i) => E(q[0], q[1], 8 - i * .4, 8 - i * .4, hondo, coral, 1.5)).join('') +
    F('M126 46C128 32 118 24 104 24C114 30 116 38 116 46C118 52 124 52 126 46Z', coral, crema, 1) + E(104, 23, 3.6, 3.6, crema);

  // Onda: audífonos, ondas a los lados y un cable con su enchufe en la punta de la cola.
  const menta = '#7cffb2';
  const audifonos = (izq, der, y, rx, ry, arco) => P(arco, menta, 5) +
    [izq, der].map(x => E(x, y, rx, ry, noche, menta, 2.2) + E(x, y, rx * .38, ry * .38, menta)).join('');
  const enchufe = (x, y) => F(`M${x - 3} ${y - 6}h12v12h-12Z`, menta, crema, 1) + P(`M${x + 9} ${y}h8`, crema, 3);

  // Ciuffo: mulet ámbar, corto adelante y largo atrás, y dos moneditas en la sien.
  const ambar = '#ff9f43';
  const melena = () => F('M60 46C42 62 46 92 24 112C40 112 46 104 52 100C50 112 42 120 34 124C56 124 68 108 70 84Z', ambar, crema, 1) +
    F('M100 46C118 62 114 92 136 112C120 112 114 104 108 100C110 112 118 120 126 124C104 124 92 108 90 84Z', ambar, crema, 1);
  const copete = () => F('M64 40L67 24L73 34L79 16L85 33L94 21L96 40C86 34 74 34 64 40Z', ambar, crema, 1) + E(56, 36, 3, 3, oro) + E(54, 43, 2, 2, oro);
  // el mismo peinado sobre la cabeza chica de la carita y de las poses
  const mechas = () => F('M30 40C12 52 18 72 4 84C18 84 26 78 32 68ZM70 40C88 52 82 72 96 84C82 84 74 78 68 68Z', ambar, crema, 1);
  const tupe = () => F('M34 38L37 20L43 32L50 12L56 31L65 19L66 38C57 33 43 33 34 38Z', ambar, crema, 1);

  const GATOS = [
    { nombre: 'la guardiana de la luna', dib: () =>
      F('M18 118C24 196 136 196 142 118C122 160 38 160 18 118Z', oro, crema, 1.2) +
      `<g transform="translate(0 10)">${sentado(hondo, crema)}</g>` +
      cola('M102 142C128 146 132 180 114 184C102 184 102 172 112 174', hondo, crema, 7) + antena(80, 42) + estrella(80, 104, 6, rosa) },
    { nombre: 'la esfinge', dib: () => {
      let s = F('M50 44C52 36 58 33 64 33L64 4L76 31L94 8L89 40C92 50 88 58 82 63C86 78 108 88 116 112C124 134 118 152 104 154L58 154C52 154 52 146 60 146L66 146L68 112C62 96 60 78 62 66C54 64 46 58 46 52C46 48 48 45 50 44Z', hondo, crema, 1.5);
      s += F('M66 12L72 31L65 33ZM90 15L85 36L79 32Z', rosa) + P('M112 126C96 112 82 128 90 152M78 108L76 146C74 154 84 154 85 150', crema, 1.1) + ojo(63, 47, cian) + F('M46 52L51 51L49 55Z', rosa);
      [[86,66],[89,74],[96,81],[103,88],[109,96],[113,105],[116,114]].forEach(q => s += E(q[0], q[1], 3.6, 2.8, oro, noche, .8));
      [[116,153],[126,152],[135,147],[141,138],[143,127],[140,117],[133,111],[126,113]].forEach((q, i) => s += E(q[0], q[1], 5.6 - i * .45, 5.6 - i * .45, hondo, cian, 1.2));
      return `<g transform="translate(0 16)">${s}${P('M62 66q10 8 20-3', oro, 2.4)}${estrella(72, 78, 6, oro)}</g>`;
    } },
    { nombre: 'el gato fénix', dib: () => {
      let s = '';
      [['M72 128C20 136 6 84 26 44', rosa], ['M88 128C140 136 154 84 134 44', cian], ['M86 132C150 160 166 112 150 80', oro]].forEach(q => s += P(q[0], q[1], 9, 'opacity=".35"') + P(q[0], q[1], 3));
      [[26,44,rosa],[134,44,cian],[150,80,oro]].forEach(q => s += E(q[0], q[1], 7, 10, q[2], crema, 1) + E(q[0], q[1], 2.5, 4, noche));
      s += sentado(hondo, cian) + antena(80, 42);
      [[54,24],[106,24],[80,77],[59,106],[101,106],[62,136],[98,136]].forEach(q => s += estrella(q[0], q[1], 5, crema));
      return `<g transform="translate(0 30)">${s}${P('M59 106L80 92L101 106M80 92L80 77', oro, .6)}${E(80, 92, 2, 2, oro)}</g>`;
    } },
    { nombre: 'la soñadora en órbita', dib: () => {
      let s = E(80, 146, 36, 36, '#4a2c78', rosa, 1.4) + E(66, 140, 7, 5, hondo) + E(96, 162, 10, 7, hondo) + E(80, 146, 70, 13, 'none', oro, 1.6, 'transform="rotate(-10 80 146)"');
      s += F('M44 114C32 84 58 58 90 60C124 62 140 90 126 108C116 120 96 118 78 118C62 120 50 122 44 114Z', hondo, crema, 1.5);
      [[70,64],[82,60],[95,61],[107,66],[117,73],[125,83]].forEach(q => s += E(q[0], q[1], 3.4, 2.8, oro, noche, .8));
      s += F('M30 94L26 68L44 78Q52 76 60 80L74 68L73 94C74 108 64 116 52 116C40 116 30 108 30 94Z', hondo, crema, 1.5) + F('M31 74L40 80L32 85ZM70 75L62 81L70 86Z', rosa) +
        P('M36 96q6 6 12 0M56 96q6 6 12 0', oro, 1.6) + F('M49 103L55 103L52 106Z', rosa) + P('M40 104l-18 0M40 107l-16 6M64 104l18-2M64 107l16 5', crema, .8) + F('M52 81C47 82 47 91 53 92C50 89 50 84 52 81Z', oro);
      return s + cola('M128 100C142 122 104 134 76 124C62 118 66 108 76 112', hondo, crema, 8) + antena(52, 76);
    } },
    { nombre: 'la escorpiona', dib: () => G(0, 30, 1, aguijon() + sentado(hondo, coral) + signo(80, 92, 1.5)) },
    { nombre: 'la tarotista', dib: () => G(0, 30, 1,
      velos(58, 102, 40, 120) + cola('M110 132C140 138 152 110 138 98C130 92 122 100 130 106', hondo, lila, 7) + sentado(hondo, lila) + tercerOjo(80, 34) +
      E(108, 32, 5, 6, 'none', oro, 1.6) + naipe(34, 112, -16, oro, estrella(0, 0, 6, oro)) + naipe(48, 130, 6, lila, F('M2-7C-8-6-8 7 2 8C-3 5-4-3 2-7Z', crema)) +
      naipe(130, 130, 14, rosa, E(0, 0, 6, 6, 'none', rosa, 1.4) + P('M0-6V6M-6 0H6', rosa, .9))) },
    { nombre: 'la DJ de los parlantes', dib: () => G(0, 30, 1,
      cola('M110 130C146 140 156 108 136 102C118 98 124 76 144 74', hondo, menta, 5) + enchufe(144, 74) + sentado(hondo, menta) +
      audifonos(55, 105, 56, 8, 13, 'M55 52C46 6 114 6 105 52') +
      P('M40 44q-8 12 0 24M31 38q-13 18 0 36M120 44q8 12 0 24M129 38q13 18 0 36', menta, 1.6, 'opacity=".75"')) },
    { nombre: 'la del mulet', dib: () => G(0, 30, 1,
      melena() + cola('M108 132C140 142 160 120 150 94', hondo, ambar, 12) + sentado(hondo, ambar) + copete()) }
  ];

  const gato = i => `<svg viewBox="0 0 176 196" aria-hidden="true">${GATOS[i].dib()}</svg>`;

  // El gato en vuelo: su carita sobre media luna. Cada uno con su color, ojos y señal.
  function carita(i) {
    const linea = [crema, cian, rosa, oro, coral, lila, menta, ambar][i], iris = i === 1 ? cian : oro, alta = i === 1 ? -10 : 0; // orejas de esfinge
    let s = F(`M26 56L22 ${22 + alta}L40 36Q50 33 60 36L78 ${22 + alta}L74 56C74 70 63 77 50 77C37 77 26 70 26 56Z`, hondo, linea, 4) +
      F(`M28 ${29 + alta}L37 38L29 45ZM72 ${29 + alta}L63 38L71 45Z`, rosa);
    s += i === 3 ? P('M33 56q6 7 12 0M55 56q6 7 12 0', oro, 3.6)
      : [39, 61].map(x => E(x, 55, 7, 6, iris) + E(x, 55, 1.8, 5, noche)).join('');
    s += F('M46 65h8L50 69Z', rosa);
    if (i === 0) s += F('M50 39C43 40 43 51 52 52C48 49 47 43 50 39Z', oro) + P('M41 34C36 20 30 20 27 13M59 34C64 20 70 20 73 13', cian, 2.6) + E(26, 12, 4, 4, cian) + E(74, 12, 4, 4, cian);
    if (i === 1) s += [-14, -5, 5, 14].map(x => E(50 + x, 82 - Math.abs(x) * .35, 4.6, 4, oro, noche)).join('');
    if (i === 2) s = F('M30 46C4 40 8 18 18 8C16 24 26 30 34 34Z', rosa) + F('M70 46C96 40 92 18 82 8C84 24 74 30 66 34Z', cian) +
      F('M50 36C40 22 46 10 50 2C54 10 60 22 50 36Z', oro) + s + estrella(50, 45, 7, crema);
    if (i === 3) s += E(50, 52, 46, 13, 'none', oro, 3, 'transform="rotate(-18 50 52)"') + estrella(84, 20, 8, crema);
    if (i === 4) s += signo(50, 45, 2) + [[80, 70], [89, 62], [91, 50], [87, 39]].map((q, n) => E(q[0], q[1], 5 - n * .5, 5 - n * .5, hondo, coral, 1.6)).join('') +
      F('M86 34C86 24 78 20 70 22C76 26 78 30 79 35Z', coral);
    if (i === 5) s = F('M28 36C10 52 14 74 20 82C28 70 30 62 30 52Z', '#4a2c78', lila, 1.5) + F('M72 36C90 52 86 74 80 82C72 70 70 62 70 52Z', '#4a2c78', lila, 1.5) + s + tercerOjo(50, 42);
    if (i === 6) s += audifonos(24, 76, 55, 7, 11, 'M24 52C14 6 86 6 76 52');
    if (i === 7) s = mechas() + s + tupe();
    const luna = F('M6 62C8 104 92 104 94 62C80 86 20 86 6 62Z', oro, crema, 2);
    return `<svg viewBox="0 0 100 100" aria-hidden="true">${luna}${G(12, 0, .76, s)}</svg>`;
  }

  // --- Los hábitats: cada gato se visita durmiendo, limpiándose o de guatita ---
  const violeta = '#4a2c78';
  const corazon = (x, y, k) => G(x, y, k, F('M0 4C-7-2-4-8 0-4C4-8 7-2 0 4Z', rosa));

  // Cabeza de cuerpo entero, con la misma identidad que la carita de vuelo.
  function cabeza(i, ojos, cx, cy, k, giro) {
    const linea = [crema, cian, rosa, oro, coral, lila, menta, ambar][i], iris = i === 1 ? cian : oro, alta = i === 1 ? -12 : 0;
    let s = F(`M26 56L21 ${20 + alta}L40 36Q50 33 60 36L79 ${20 + alta}L74 56C76 70 64 79 50 79C36 79 24 70 26 56Z`, hondo, linea, 2.2) +
      F(`M27 ${28 + alta}L37 38L29 46ZM73 ${28 + alta}L63 38L71 46Z`, rosa);
    const abierto = x => F(`M${x - 8} 55Q${x} 46 ${x + 8} 54Q${x} 63 ${x - 8} 55Z`, iris, noche, .8) + E(x, 54.5, 1.7, 5, noche) + E(x + 2.4, 52.5, 1.3, 1.3, '#fff');
    const feliz = x => P(`M${x - 7} 57q7-9 14 0`, iris, 2.4), cerrado = x => P(`M${x - 7} 53q7 8 14 0`, iris, 2.4);
    if (ojos === 'abiertos') s += abierto(39) + abierto(61);
    else if (ojos === 'guino') s += abierto(39) + cerrado(61);
    else if (ojos === 'felices') s += feliz(39) + feliz(61);
    else s += cerrado(39) + cerrado(61);
    s += F('M46.5 65h7L50 69Z', rosa) + P('M50 69q-3 5-7 2M50 69q3 5 7 2', linea, 1.2) + P('M33 66l-21-5M33 70l-20 3M67 66l21-5M67 70l20 3', linea, .9);
    if (i === 0) s += F('M50 38C44 39 44 50 52 51C48 48 47 42 50 38Z', oro) + P('M41 34C36 20 30 20 27 12M59 34C64 20 70 20 73 12', cian, 1.8) + E(26, 11, 4, 4, cian) + E(74, 11, 4, 4, cian);
    if (i === 1) s += [-15, -5, 5, 15].map(x => E(50 + x, 84 - Math.abs(x) * .35, 4.6, 3.8, oro, noche)).join('');
    if (i === 2) s = F('M30 46C4 40 8 18 18 8C16 24 26 30 34 34Z', rosa) + F('M70 46C96 40 92 18 82 8C84 24 74 30 66 34Z', cian) +
      F('M50 36C40 22 46 10 50 2C54 10 60 22 50 36Z', oro) + s + estrella(50, 44, 6, crema);
    if (i === 3) s += estrella(50, 43, 6, oro);
    if (i === 4) s += signo(50, 40, 1.8);
    if (i === 5) s += tercerOjo(50, 40);
    if (i === 6) s += audifonos(24, 76, 55, 7, 11, 'M24 52C14 6 86 6 76 52');
    if (i === 7) s = mechas() + s + tupe();
    // (cx, cy) es donde queda el centro de la cara, con cualquier giro.
    const r = giro * Math.PI / 180, dx = 50 * k, dy = 52 * k;
    return G(cx - (dx * Math.cos(r) - dy * Math.sin(r)), cy - (dx * Math.sin(r) + dy * Math.cos(r)), k, s, giro);
  }

  // Cola propia: vértebras para la esfinge, tres llamas para el fénix.
  function rabo(i, camino, cuentas, extra) {
    if (i === 1) return cuentas.map((q, n) => E(q[0], q[1], 5 - n * .3, 5 - n * .3, hondo, cian, 1.3)).join('');
    if (i === 2) return [[extra[0], rosa], [extra[1], cian], [camino, oro]].map(([d, c]) => P(d, c, 8, 'opacity=".35"') + P(d, c, 2.8)).join('');
    if (i === 4) { // cuentas y, en la punta, el aguijón con su perlita
      const [a, b] = cuentas.slice(-2), giro = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
      return cuentas.map((q, n) => E(q[0], q[1], 5.4 - n * .25, 5.4 - n * .25, hondo, coral, 1.3)).join('') +
        G(b[0], b[1], 1, F('M2-4.5C10-5 14-1 18 0C14 1 10 5 2 4.5Z', coral, crema, .8) + E(20, 0, 2.6, 2.6, crema), giro);
    }
    if (i === 6) return cola(camino, hondo, menta, 5) + enchufe(...camino.match(/[\d.]+/g).slice(-2).map(Number));
    if (i === 7) return cola(camino, hondo, ambar, 11); // cola gordita y peinada
    return cola(camino, hondo, i === 3 ? oro : i === 5 ? lila : crema, i === 3 ? 9 : 7);
  }
  const lomo = (i, pts) => (i === 1 || i === 3) ? pts.map(q => E(q[0], q[1], 3, 2.4, oro, noche, .8)).join('')
    : i === 2 ? pts.filter((_, n) => n % 2 === 0).map(q => estrella(q[0], q[1], 3.6, crema)).join('') : '';
  const anillo = (i, x, y, rx) => i === 3 ? E(x, y, rx, rx * .22, 'none', oro, 1.6, `transform="rotate(-10 ${x} ${y})"`) : '';
  const pata = (x, y, linea) => E(x, y, 9, 5, hondo, linea, 1.4) + P(`M${x - 2.6} ${y + 1.5}v3M${x + 2.6} ${y + 1.5}v3`, linea, .8);

  // Borde oscuro para que las letras se lean sobre fondos claros.
  const contorno = letras => `<g stroke="${noche}" stroke-width="2.4" paint-order="stroke">${letras}</g>`;

  // Las tres poses, en una caja con el suelo en y = 93.
  const POSES = [
    ['duerme', (i, l) =>
      rabo(i, 'M102 82C122 90 104 100 56 94', [[106, 82], [112, 87], [108, 92], [100, 94], [91, 95], [82, 95], [73, 95], [65, 94]], ['M100 80C128 76 124 102 76 96', 'M104 72C130 58 124 38 108 46']) +
      F('M22 92C10 72 30 44 62 44C96 44 114 66 108 86C106 91 100 92 94 92Z', hondo, l, 1.5) +
      P('M104 84C104 62 78 58 72 74C68 82 72 90 82 91', l, 1) + lomo(i, [[52, 49], [63, 46], [74, 46], [85, 50], [95, 57], [102, 67]]) +
      cabeza(i, 'dormidos', 37, 70, .72, 9) + pata(25, 89, l) + pata(46, 90, l) + anillo(i, 66, 74, 62) +
      A('titila', contorno(T(72, 30, 'z', 10, crema) + T(82, 20, 'z', 13, crema) + T(95, 12, 'z', 16, crema)))
    ],
    ['se limpia', (i, l) =>
      rabo(i, 'M84 88C108 96 116 74 102 66', [[88, 90], [96, 92], [104, 88], [108, 81], [107, 73], [102, 67], [96, 65]], ['M84 84C116 84 126 58 108 44', 'M42 86C14 90 8 62 22 52']) +
      F('M62 40C46 44 44 62 42 74C28 80 30 92 46 92L84 92C98 90 98 74 84 68C84 58 80 42 62 40Z', hondo, l, 1.5) +
      P('M42 74C52 74 56 84 52 92M84 68C76 72 74 84 78 92', l, 1) + lomo(i, [[79, 47], [83, 55], [86, 63], [91, 71]]) +
      F('M66 66L65 87Q65 93 71 92Q77 92 75 87L76 66Z', hondo, l, 1.3) + anillo(i, 64, 76, 56) +
      cabeza(i, 'felices', 59, 32, .72, -13) +
      F('M47 80C37 69 38 55 48 50C54 47 62 49 61 54C60 58 54 57 53 61C52 66 56 70 61 75Z', hondo, l, 1.5) + E(55, 53, 2.8, 2.3, rosa) +
      F('M60 45q-3 7 2 7q4-1 2-7Z', rosa) + A('titila', estrella(34, 46, 4, crema) + estrella(40, 34, 2.6, cian))
    ],
    ['de guatita', (i, l) => {
      // Patitas cortas: las delanteras dobladas sobre el pecho, las traseras mostrando la almohadilla.
      const manito = x => F(`M${x} 68C${x - 3} 58 ${x - 2} 48 ${x + 7} 47C${x + 16} 47 ${x + 18} 57 ${x + 13} 60C${x + 9} 61 ${x + 11} 64 ${x + 11} 69Z`, hondo, l, 1.5) + E(x + 12, 55, 2.6, 2.4, rosa);
      const planta = (x, y, giro) => G(x, y, 1, F('M-6 15C-6 8-11 4-10-2C-9-10 9-10 10-2C11 4 6 8 6 15Z', hondo, l, 1.5) + E(0, 1, 3.8, 3.2, rosa) + [[-5, -4], [0, -6], [5, -4]].map(q => E(q[0], q[1], 1.7, 1.8, rosa)).join(''), giro);
      return rabo(i, 'M104 86C124 98 132 76 118 74', [[108, 89], [115, 91], [122, 88], [125, 81], [122, 75], [117, 72]], ['M104 88C88 102 52 100 32 96', 'M108 80C134 76 132 52 120 46']) +
        planta(95, 52, 6) + planta(112, 66, 42) +
        F('M40 78C40 62 58 56 78 58C100 60 112 70 108 82C104 92 88 92 70 92C50 92 40 90 40 78Z', hondo, l, 1.5) +
        E(76, 72, 25, 12, violeta) + P('M66 70q4 4 8 0q4 4 8 0M70 77q4 4 8 0', l, .8, 'opacity=".7"') +
        manito(52) + manito(69) +
        cabeza(i, i === 3 ? 'guino' : 'abiertos', 31, 72, .72, -32) + anillo(i, 72, 72, 62) +
        A('flota', corazon(58, 28, 1.3) + corazon(72, 16, .9) + contorno(T(94, 26, 'prrr', 10, rosa)));
    }]
  ];

  const cielo = () => {
    let s = `<rect width="200" height="200" fill="${noche}"/>`;
    for (let n = 0; n < 34; n++) {
      const r = n % 8 ? .7 : 1.4;
      s += `<g class="titila" style="animation-delay:-${(n % 7) * .4}s">${E((n * 73) % 196 + 2, (n * 47) % 150 + 3, r, r, n % 3 ? crema : cian)}</g>`;
    }
    return s;
  };
  const altavoz = (x, y, c) => {
    let s = `<rect x="-17" y="-34" width="34" height="68" rx="6" fill="${hondo}" stroke="${c}" stroke-width="1.5"/>` + E(0, -17, 7, 7, noche, oro, 1.2) + E(0, 11, 12, 12, noche, c, 1.7) + E(0, 11, 4, 4, c);
    for (let n = 0; n < 3; n++) s += `<circle class="onda" style="animation-delay:-${n * .73}s" cx="0" cy="11" r="16" fill="none" stroke="${c}"/>`;
    return G(x, y, 1, s);
  };
  const naipe = (x, y, giro, c, dibujo) => G(x, y, 1, `<rect x="-10" y="-15" width="20" height="30" rx="3" fill="${hondo}" stroke="${c}" stroke-width="1.2"/>${dibujo}`, giro);
  const sobre = (x, y, w, giro) => G(x, y, 1, `<rect x="${-w / 2}" y="-6" width="${w}" height="12" rx="2" fill="#e9d8ea" stroke="${violeta}" stroke-width="1"/>${P(`M${-w / 2} -6L0 2L${w / 2} -6`, violeta, 1)}${E(0, 2, 2.6, 2.6, rojo)}`, giro);

  // Cada hábitat devuelve [dibujo, altura del suelo]. Mismo orden que los gatos.
  const HABITATS = [
    () => { // la laguna de las mareas
      let s = cielo();
      [0, 1, 2, 3, 4].forEach(n => {
        const x = 52 + n * 24;
        s += E(x, 20 - (n === 2 ? 5 : n % 2 * 2), 6, 6, hondo, oro, .7) + (n === 2 ? E(x, 15, 6, 6, crema) : E(x + (n - 2) * 2, 20 - n % 2 * 2, 3, 5.4, crema));
      });
      s += `<rect y="150" width="200" height="50" fill="#1d1140"/>`;
      for (let n = 0; n < 5; n++) s += A('flota lento', P(`M${-10 + n % 2 * 14} ${160 + n * 9}q12-5 24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0`, n % 2 ? cian : violeta, 1, 'opacity=".6"'));
      s += F('M14 126C20 188 180 188 186 126C162 166 38 166 14 126Z', oro, crema, 1.4) + E(40, 148, 4, 3, '#e8b94c') + E(150, 152, 6, 4, '#e8b94c');
      return [s, 157];
    },
    () => { // la biblioteca de las cartas
      let s = cielo();
      s += F('M66 150L66 62Q100 18 134 62L134 150Z', '#fff1c9', rojo, 5) + F('M66 150L66 62Q74 46 92 40L92 162Z', rojo, oro) + E(86, 104, 2.4, 2.4, oro);
      for (let y = 16; y < 150; y += 13) [13, 187].forEach(x => s += E(x, y, 8, 5.4, hondo, cian, 1) + E(x, y, 2, 2, noche));
      s += A('flota', naipe(40, 56, -12, oro, estrella(0, 0, 6, oro))) + A('flota rapido', naipe(160, 46, 14, rosa, F('M2-7C-8-6-8 7 2 8C-3 5-4-3 2-7Z', crema))) +
        A('flota lento', naipe(164, 100, -8, cian, E(0, 0, 6, 6, 'none', cian, 1.4) + P('M0-6V6M-6 0H6', cian, .8)));
      s += `<rect y="150" width="200" height="50" fill="#1b1035"/>` + P('M0 150H200', violeta, 1.5);
      s += sobre(74, 172, 46, -6) + sobre(130, 176, 40, 8) + sobre(100, 164, 56, 2) + sobre(34, 166, 30, 14) + sobre(170, 164, 28, -16) + E(100, 154, 60, 9, violeta, rosa, 1.2);
      return [s, 156];
    },
    () => { // la pista de brasas
      let s = cielo();
      for (let n = 0; n < 17; n++) s += `<rect class="titila" style="animation-delay:-${(n % 5) * .5}s" x="${8 + n * 11}" y="${160 - (n * 7) % 34}" width="6" height="${40 + (n * 7) % 34}" rx="2" fill="${[rosa, cian, violeta][n % 3]}" opacity=".35"/>`;
      s += A('flota', altavoz(25, 100, cian)) + A('flota rapido', altavoz(175, 100, rosa));
      s += E(100, 154, 72, 15, '#5a1f46', rosa, 1.4) + E(100, 150, 58, 9, '#7a2a3a');
      for (let n = 0; n < 9; n++) s += P(`M${34 + n * 13} ${162 - n % 2 * 4}q10-12 24-6`, n % 2 ? oro : rosa, 2.2);
      s += A('flota rapido', estrella(56, 66, 4, oro) + estrella(146, 52, 3, rosa) + estrella(126, 30, 2.4, oro) + estrella(72, 36, 2, rosa));
      return [s, 153];
    },
    () => { // el jardín en órbita
      let s = cielo();
      s += E(32, 42, 14, 14, violeta, rosa, 1) + E(32, 42, 24, 5, 'none', oro, 1, 'transform="rotate(-16 32 42)"') + E(170, 28, 7, 7, hondo, cian, 1.2);
      s += E(100, 262, 118, 114, violeta, rosa, 1.6) + E(56, 176, 12, 6, hondo) + E(146, 184, 17, 9, hondo) + E(98, 190, 8, 4, hondo);
      const flor = (x, y, h, c, giro) => G(x, y, 1, P(`M0 0q-4-${h / 2} 0-${h}`, cian, 1.4) +
        [0, 1, 2, 3, 4].map(n => E(Math.cos(n * 1.256) * 4.4, -h + Math.sin(n * 1.256) * 4.4, 3, 3, c)).join('') + E(0, -h, 2.2, 2.2, crema), giro);
      s += A('flota lento', flor(14, 180, 26, rosa, -22) + flor(30, 166, 18, oro, -16) + flor(176, 172, 30, cian, 20) + flor(190, 186, 18, rosa, 28));
      return [s, 152];
    },
    () => { // el jardín de los cristales
      let s = cielo();
      s += P('M30 30l16 10l14-4l10 12l12 4l6 14l14 2', coral, .8, 'opacity=".6"') +
        [[30, 30], [46, 40], [60, 36], [70, 48], [82, 52], [88, 66], [102, 68]].map(q => estrella(q[0], q[1], 3.4, crema)).join('');
      s += `<rect y="150" width="200" height="50" fill="#241033"/>`;
      const cristal = (x, y, h, c, giro) => G(x, y, 1, F(`M-6 0L-4-${h - 10}L0-${h}L4-${h - 10}L6 0Z`, violeta, c, 1.3) + P(`M0-${h - 4}V-4`, c, .8, 'opacity=".7"'), giro);
      s += cristal(20, 162, 62, coral, -10) + cristal(36, 168, 36, cian, 8) + cristal(180, 162, 70, cian, 10) + cristal(164, 170, 40, coral, -8);
      s += E(100, 156, 60, 10, violeta, coral, 1.2);
      return [s, 155];
    },
    () => { // la tienda de los augurios
      let s = cielo();
      s += F('M0 0H62C50 50 30 90 34 160H0Z', '#3a1c5c', lila, 1.2) + F('M200 0H138C150 50 170 90 166 160H200Z', '#3a1c5c', lila, 1.2) + P('M62 0q38 26 76 0', lila, 2);
      s += '<rect y="158" width="200" height="42" fill="#241033"/>' + E(100, 164, 66, 11, violeta, oro, 1.2);
      s += E(34, 150, 15, 15, '#8d6ad6', crema, 1) + E(29, 144, 4, 6, '#fff', 'none', 1, 'opacity=".6"') + F('M22 168L26 160H42L46 168Z', oro);
      s += A('flota', naipe(168, 118, 12, oro, estrella(0, 0, 6, oro))) + A('flota lento', naipe(52, 52, -14, rosa, F('M2-7C-8-6-8 7 2 8C-3 5-4-3 2-7Z', crema)));
      return [s, 155];
    },
    () => { // la cabina de las ondas
      let s = cielo() + A('flota', G(30, 108, 1, altavoz(0, 0, menta))) + A('flota rapido', G(170, 108, 1, altavoz(0, 0, rosa)));
      s += '<rect y="158" width="200" height="42" fill="#102a2a"/>' + E(100, 168, 62, 13, noche, menta, 1.4) + E(100, 168, 40, 8, 'none', violeta, 1) + E(100, 168, 10, 3, menta);
      [10, 17, 24, 14, 21, 11, 18, 25, 15, 22, 12].forEach((h, n) => s += `<rect class="titila" style="animation-delay:-${(n % 4) * .4}s" x="${24 + n * 14}" y="${200 - h}" width="7" height="${h}" fill="${n % 2 ? menta : rosa}" opacity=".5"/>`);
      return [s, 155];
    },
    () => { // el salón de los espejos de oro
      let s = cielo();
      const espejo = (x, y, rx, ry) => E(x, y, rx + 4, ry + 4, oro, crema, 1) + E(x, y, rx, ry, '#2b2147', oro, 1) +
        P(`M${x - rx * .5} ${y + ry * .2}L${x + rx * .1} ${y - ry * .6}M${x - rx * .1} ${y + ry * .45}L${x + rx * .45} ${y - ry * .2}`, crema, 1.4, 'opacity=".45"');
      s += espejo(34, 82, 17, 29) + espejo(166, 82, 17, 29) + espejo(100, 34, 24, 17);
      s += '<rect y="158" width="200" height="42" fill="#2a1f10"/>' + P('M0 158H200', oro, 1.5) + E(100, 168, 62, 11, '#3a2c12', oro, 1.2);
      [[22, 176], [40, 188], [164, 180], [180, 190], [150, 192], [58, 180]].forEach(([x, y]) => s += E(x, y, 9, 4, oro, crema, .8) + E(x, y, 5, 2, 'none', '#8a6f2e', .8));
      s += A('flota', estrella(64, 58, 4, oro)) + A('flota rapido', estrella(140, 48, 3.4, crema)) + A('flota lento', estrella(128, 108, 2.6, oro));
      return [s, 155];
    }
  ];

  // i: qué gato. pose: 0 duerme, 1 se limpia, 2 de guatita.
  function habitat(i, pose) {
    const [dibujo, suelo] = HABITATS[i](), k = 1.12;
    const gatito = E(100, suelo - 1, 52, 6, '#000', 'none', 1, 'opacity=".28"') + G(100 - 68 * k, suelo - 93 * k, k, POSES[pose][1](i, [crema, cian, rosa, oro, coral, lila, menta, ambar][i]));
    // El svg interior recorta lo que se sale del cuadro.
    return `<svg viewBox="0 0 200 200" aria-hidden="true"><svg width="200" height="200">${dibujo}${A(pose === 0 ? 'respira' : '', gatito)}</svg>` +
      `<rect x="2" y="2" width="196" height="196" rx="11" fill="none" stroke="${oro}" stroke-width="1.6"/></svg>`;
  }

  // Las vértebras del borde del inicio y el símbolo que asoma en cada una.
  const vertebra = () => `<svg viewBox="0 0 150 46" preserveAspectRatio="none" aria-hidden="true">` +
    F('M0 16H92C96 8 104 8 106 2C114-1 118 8 126 8C140 10 148 16 148 23C148 30 140 36 126 38C118 38 114 47 106 44C104 38 96 38 92 30H0Z', c1, c3, 1.6) +
    E(122, 23, 15, 15, fondo, c2, 1.6) + '</svg>';
  const linea = (d, w = 1.8) => P(d, 'currentColor', w);
  const SIMBOLOS = {
    // La misma nave del icono de la app.
    nave: () => `<svg viewBox="0 0 100 100">${F(HUESOS.sacro.d, c1, c3, 6)}${E(50, 52, 6, 9, '#fff3ee')}</svg>`,
    gatos: () => `<svg viewBox="0 0 24 24">${linea('M5 11L4 3l5 4h6l5-4-1 8c1 6-3 10-7 10S4 17 5 11zM8 13h2M14 13h2M11 16l1 1 1-1M2 15l4 1M22 15l-4 1', 1.6)}</svg>`,
    puerta: () => `<svg viewBox="0 0 24 24">${F('M5 22V10q7-12 14 0v12z', '#fff1c9')}${F('M5 22V10q2-4 7-6v18z', '#d42b3c')}${P('M5 22V10q7-12 14 0v12z', '#ff5fa8', 1.6)}</svg>`,
    // Los dos colores: visceral y abismo verde.
    color: () => `<svg viewBox="0 0 24 24">${F('M12 2a10 10 0 0 0 0 20z', '#a3303f')}${F('M12 2a10 10 0 0 1 0 20z', '#2f7a63')}${E(12, 12, 10, 10, 'none', '#f6e7f2', 1.4)}</svg>`,
    sonido: () => `<svg viewBox="0 0 24 24">${E(6, 12, 2.2, 2.2, 'currentColor')}${linea('M11 8q3 4 0 8M15 5q5 7 0 14M19 3q6 9 0 18')}</svg>`,
    instalar: () => `<svg viewBox="0 0 24 24">${linea('M12 3v12M7 10l5 5 5-5M4 17v4h16v-4')}</svg>`
  };
  const simbolo = nombre => SIMBOLOS[nombre]();

  const pose = (p, i) => POSES[p][1](i, [crema, cian, rosa, oro, coral, lila, menta, ambar][i]);

  return { musa, nave, fenix, habitat, pose, gato, carita, vertebra, simbolo, poses: POSES.map(p => p[0]), gatos: GATOS };
})();
