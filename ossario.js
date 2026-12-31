// L'Ossario · sala I, la médula: gira las vértebras y lleva el pulso del corazón al huevo.
// Sin reloj: ella avanza un paso cada 5 giros.
const MEDULA = (() => {
  const COLS = 5, FILAS = 6, L = 56, X0 = 10, Y0 = 44, CADA = 5;
  // Lados: 0 arriba, 1 derecha, 2 abajo, 3 izquierda.
  const PASO = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  // El camino de la solución, del corazón (abajo) al huevo (arriba), como [columna, fila].
  const CAMINO = [[2, 5], [1, 5], [1, 4], [0, 4], [0, 3], [0, 2], [1, 2], [1, 3], [2, 3], [3, 3], [3, 4], [4, 4], [4, 3], [4, 2],
    [3, 2], [3, 1], [2, 1], [1, 1], [1, 0], [2, 0]];
  const indice = ([x, y]) => y * COLS + x;
  const haciaLado = (a, b) => PASO.findIndex(([x, y]) => a[0] + x === b[0] && a[1] + y === b[1]);

  // Siempre el mismo tablero, para poder pensarlo de nuevo si ella llega.
  function tablero() {
    let s = 1311008;
    const azar = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    const piezas = Array.from({ length: COLS * FILAS }, () => ({ tipo: azar() < .45 ? 'r' : 'c', meta: null }));
    CAMINO.forEach((c, i) => {
      const entra = i ? haciaLado(c, CAMINO[i - 1]) : 2, sale = i + 1 < CAMINO.length ? haciaLado(c, CAMINO[i + 1]) : 0;
      const p = piezas[indice(c)];
      if ((entra + 2) % 4 === sale) { p.tipo = 'r'; p.meta = entra % 2; }
      else { p.tipo = 'c'; p.meta = (entra + 1) % 4 === sale ? entra : sale; }
    });
    piezas.forEach(p => { p.giro = Math.floor(azar() * 4); });
    // la primera nunca parte encajada, para que no haya pulso regalado
    const primera = piezas[indice(CAMINO[0])];
    if (encaja(primera)) primera.giro++;
    return piezas;
  }
  const periodo = p => p.tipo === 'r' ? 2 : 4;
  const encaja = p => p.meta !== null && p.giro % periodo(p) === p.meta;
  const lados = p => (p.tipo === 'r' ? [0, 2] : [0, 1]).map(l => (l + p.giro) % 4);
  // Los giros que pide la solución.
  const minimo = piezas => CAMINO.reduce((n, c) => {
    const p = piezas[indice(c)], m = periodo(p);
    return n + ((p.meta - p.giro % m) + m) % m;
  }, 0);

  // Sigue el pulso desde el corazón: qué huesos enciende y si llega al huevo.
  function pulso(piezas) {
    const luz = new Set();
    let x = 2, y = FILAS - 1, entra = 2;
    while (x >= 0 && x < COLS && y >= 0 && y < FILAS) {
      const i = y * COLS + x, l = lados(piezas[i]);
      if (luz.has(i) || !l.includes(entra)) return { luz, llega: false };
      luz.add(i);
      const sale = l[0] === entra ? l[1] : l[0];
      if (x === 2 && y === 0 && sale === 0) return { luz, llega: true };
      x += PASO[sale][0]; y += PASO[sale][1]; entra = (sale + 2) % 4;
    }
    return { luz, llega: false };
  }

  const nudos = tipo => tipo === 'r' ? [[0, -15], [0, 0], [0, 15]] : [[0, -15], [0, 0], [15, 0]];
  const ELLA = '<path d="M0-24C13-24 17-10 13 2C10 12 5 20 0 24C-5 20-10 12-13 2C-17-10-13-24 0-24Z" fill="var(--c1)" stroke="var(--c2)" stroke-width="2.5"/>' +
    '<g class="ojos"><path d="M-9 0L-3 4M9 0L3 4" stroke="#ffd166" stroke-width="3" stroke-linecap="round"/></g>';

  let caja = null, e = null;

  function dibujar() {
    let s = `<svg viewBox="0 0 300 432" role="group" aria-label="La médula">` +
      `<circle cx="150" cy="22" r="17" fill="var(--c1)" stroke="#c39bff" stroke-width="2" class="huevo"/><circle cx="150" cy="22" r="7" fill="#c39bff"/>` +
      `<text x="196" y="27" fill="#c39bff" font-size="12" text-anchor="middle">huevo</text>`;
    e.piezas.forEach((p, i) => {
      const x = i % COLS, y = Math.floor(i / COLS), cx = X0 + x * L + L / 2, cy = Y0 + y * L + L / 2;
      s += `<g class="pieza" data-i="${i}" role="button" tabindex="0" aria-label="Girar el hueso, fila ${y + 1}, columna ${x + 1}" transform="translate(${cx} ${cy})">` +
        `<rect x="-26" y="-26" width="52" height="52" rx="9"/><g class="hueso" style="transform: rotate(${p.giro * 90}deg)">` +
        `<path d="${p.tipo === 'r' ? 'M0-26V26' : 'M0-26V0H26'}"/>${nudos(p.tipo).map(([a, b]) => `<circle cx="${a}" cy="${b}" r="6.5"/>`).join('')}</g></g>`;
    });
    s += `<path d="M150 381V392" class="arranque"/>` +
      `<path transform="translate(150 405) scale(1.7)" d="M0 9C-12 1-13-9-6-10C-2-11 0-7 0-5C0-7 2-11 6-10C13-9 12 1 0 9Z" fill="var(--c2)" stroke="#ffd166" stroke-width="1.2"/>` +
      `<g class="ella">${ELLA}</g>` +
      `<g class="cuenta">${[0, 1, 2, 3, 4].map(i => `<circle cx="${206 + i * 17}" cy="402" r="5.5"/>`).join('')}</g>` +
      `<text class="faltan" x="240" y="424" fill="var(--c3)" font-size="11" text-anchor="middle"></text></svg>`;
    caja.innerHTML = s;
  }

  function pintar() {
    const { luz } = pulso(e.piezas);
    caja.querySelectorAll('.pieza').forEach(g => {
      const i = Number(g.dataset.i);
      g.classList.toggle('luz', luz.has(i));
      g.classList.toggle('dica', i === e.dica);
      g.querySelector('.hueso').style.transform = `rotate(${e.piezas[i].giro * 90}deg)`;
    });
    const enPaso = e.giros % CADA, faltan = e.pasos - Math.floor(e.giros / CADA);
    caja.querySelectorAll('.cuenta circle').forEach((c, i) => c.classList.toggle('lleno', i < enPaso));
    caja.querySelector('.faltan').textContent = faltan === 1 ? 'un paso y llega' : 'ella: a ' + faltan + ' pasos';
    // se va acercando al corazón, de la orilla hacia el centro
    const cerca = Math.min(1, Math.floor(e.giros / CADA) / e.pasos);
    caja.querySelector('.ella').setAttribute('transform', `translate(${26 + 92 * cerca} 406) scale(${.8 + .35 * cerca})`);
  }

  function girar(i) {
    if (!e || e.fin) return;
    e.piezas[i].giro++; e.giros++; e.dica = -1;
    SONIDO.efecto('brasa');
    pintar();
    revisar();
  }
  function revisar() {
    if (pulso(e.piezas).llega) {
      e.fin = true; SONIDO.efecto('punto'); navigator.vibrate && navigator.vibrate(60);
      return e.cbs.ganar();
    }
    const dados = Math.floor(e.giros / CADA);
    if (dados >= e.pasos) {
      e.fin = true; SONIDO.efecto('golpe'); navigator.vibrate && navigator.vibrate(120);
      return e.cbs.llego();
    }
    if (e.giros && e.giros % CADA === 0) SONIDO.efecto(e.pasos - dados <= 2 ? 'ultimo' : 'mano');
  }

  // La gata muestra un giro: deja en su sitio el primer hueso del camino que no encaja.
  function dica() {
    if (!e || e.fin) return false;
    const c = CAMINO.find(c => !encaja(e.piezas[indice(c)]));
    if (!c) return false;
    const i = indice(c), p = e.piezas[i];
    while (!encaja(p)) p.giro++;
    e.dica = i; SONIDO.efecto('enigma'); pintar(); revisar();
    return true;
  }

  return {
    empezar(donde, cbs) {
      caja = donde;
      const piezas = tablero();
      // margen de sobra para probar, pero no para girar al azar
      e = { cbs, piezas, giros: 0, pasos: Math.ceil(minimo(piezas) * 1.8 / CADA), dica: -1, fin: false };
      dibujar(); pintar();
      caja.onclick = ev => { const g = ev.target.closest('.pieza'); if (g) girar(Number(g.dataset.i)); };
      caja.onkeydown = ev => {
        const g = ev.target.closest('.pieza');
        if (g && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); girar(Number(g.dataset.i)); }
      };
    },
    dica, ahora: () => e, pulso, minimo, tablero, CAMINO, COLS
  };
})();
