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
    } }
  ];

  const gato = i => `<svg viewBox="0 0 176 196" aria-hidden="true">${GATOS[i].dib()}</svg>`;

  // Carta XXI. cuantos: gatos ya reunidos (1..4). nuevo: el que acaba de llegar.
  function hogar(claveNave, cuantos, nuevo = -1) {
    let s = `<rect width="200" height="360" rx="14" fill="${noche}"/>`;
    for (let i = 0; i < 60; i++) {
      const x = (i * 73) % 197 + 2, y = (i * 131) % 355 + 3, r = i % 9 ? .8 : 1.6;
      s += `<g class="titila" style="animation-delay:-${(i % 7) * .4}s">${E(x, y, r, r, i % 4 ? crema : cian)}</g>`;
    }
    s += E(166, 92, 13, 13, hondo, rosa) + E(166, 92, 23, 5, 'none', oro, 1, 'transform="rotate(-18 166 92)"');
    s += `<rect x="7" y="7" width="186" height="346" rx="12" fill="none" stroke="${oro}" stroke-width="1.8"/>` + T(100, 27, 'XXI', 13, oro);
    for (let k = 0; k < 8; k++) {
      const x = 40 + k * 17.15, y = 54 - Math.sin(k / 7 * Math.PI) * 16, r = 6;
      s += E(x, y, r, r, hondo, oro, .7);
      if (k === 4) s += E(x, y, r, r, crema);
      else if (k) {
        const o = k < 4 ? 1 : 0, rx = (k === 2 || k === 6) ? .01 : r * .55, vuelta = (k === 3 || k === 7) ? 1 : (k === 2) ? 1 : 0;
        s += F(`M${x} ${y - r}A${r} ${r} 0 0 ${o} ${x} ${y + r}A${rx} ${r} 0 0 ${vuelta} ${x} ${y - r}Z`, crema);
      }
    }
    let puerta = E(100, 218, 48, 11, hondo, rosa) + E(100, 171, 34, 50, 'none', oro, .8, 'opacity=".5"') + E(100, 171, 42, 60, 'none', rosa, .8, 'opacity=".3"') +
      F('M78 214L78 158Q100 126 122 158L122 214Z', '#fff1c9', rojo, 4) + F('M78 214L78 158Q84 148 96 146L96 226Z', rojo, oro) + E(92, 188, 1.8, 1.8, oro) +
      P('M121 156q9-2 4 10M122 168q10 0 4 11M122 181q9 1 3 11M121 193q8 3 1 10', cian, 2.2);
    s += A('flota lento', puerta);
    const parlante = c => {
      let o = `<rect x="-14" y="-28" width="28" height="56" rx="5" fill="${hondo}" stroke="${c}" stroke-width="1.4"/>` + E(0, -13, 6, 6, noche, oro, 1.2) + E(0, 10, 10, 10, noche, c, 1.6) + E(0, 10, 3.5, 3.5, c);
      for (let i = 0; i < 3; i++) o += `<circle class="onda" style="animation-delay:-${i * .73}s" cx="0" cy="10" r="14" fill="none" stroke="${c}"/>`;
      return o;
    };
    s += A('flota', G(30, 168, 1, parlante(cian), -9)) + A('flota rapido', G(170, 184, 1, parlante(rosa), 10));
    const lugares = [[14, 218], [122, 214], [12, 62], [122, 100]];
    for (let i = 0; i < Math.min(4, Math.max(1, cuantos)); i++) {
      const dibujo = A(['flota', 'flota rapido', 'flota lento', 'flota'][i], G(lugares[i][0], lugares[i][1], .42, GATOS[i].dib()));
      s += i === nuevo ? A('llega', dibujo) : dibujo;
    }
    s += A('flota rapido', G(79, 232, .42, hueso(claveNave, hondo, crema, noche, oro)));
    for (let y = 30; y < 345; y += 13) [10, 190].forEach(x => s += E(x, y, 5, 4.2, hondo, cian, .9) + E(x, y, 1.5, 1.5, noche));
    s += T(100, 318, 'Bellisimalandia', 18, crema);
    return `<svg viewBox="0 0 200 360" role="img" aria-label="Bellisimalandia">${s}</svg>`;
  }

  return { musa, nave, fenix, hogar, gato, gatos: GATOS };
})();
