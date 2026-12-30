// Bastoni · Il Falò: las brasas bajan por las costillas y se tocan en los parlantes.
// Tiene los mismos mandos que VIAJE, para que la app use uno u otro según el palo.
const FALO = (() => {
  const W = 360;
  // La brasa vale desde un poco antes de la línea hasta que llega al parlante; la ceniza solo quema de cerca.
  const ANTES = .18, DESPUES = .24, CERCA = .12, FINO = .07, VIDAS = 4, LUNA = 12;
  const RAPIDO = 192, FINAL = 240;
  const P1 = 60 / 124, P2 = 60 / 138;
  const tiempo = b => b < RAPIDO ? b * P1 : RAPIDO * P1 + (b - RAPIDO) * P2;
  const golpeEn = t => t < RAPIDO * P1 ? t / P1 : RAPIDO + (t - RAPIDO * P1) / P2;
  const TRAMOS = [
    { desde: 0, viaje: 2.0 },
    { desde: 48, viaje: 1.85, dice: ['La cenere', 'la ceniza no se toca'] },
    { desde: 96, viaje: 1.75, dice: ['Tieni', 'las brasas largas se mantienen'] },
    { desde: 144, viaje: 1.65, dice: ['La coda', 'la cola tapa un parlante'] },
    { desde: 192, viaje: 1.35, dice: ['La Regina', 'Onda está muy cerca'] }
  ];
  const tramoDe = b => TRAMOS.reduce((n, t, i) => b >= t.desde ? i : n, 0);
  // La cola tapa un parlante: [desde, hasta, carril].
  const COLAS = [[148, 157, 0], [164, 173, 2], [178, 189, 1]];

  // Siempre la misma partitura, para poder aprenderla.
  function partitura() {
    let s = 20261230;
    const azar = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
    const notas = [], ocupado = [0, 0, 0];
    let ultimo = -1, seguidas = 0, ceniza = false;
    const libre = (b, no) => {
      const c = [0, 1, 2].filter(i => i !== no && ocupado[i] <= b && !(i === ultimo && seguidas >= 2));
      return c.length ? c[Math.floor(azar() * c.length)] : -1;
    };
    const poner = (beat, tipo, carril, largo = 0) => {
      if (carril < 0) return;
      seguidas = carril === ultimo ? seguidas + 1 : 1; ultimo = carril;
      ocupado[carril] = beat + largo + (largo ? 1 : .25);
      notas.push({ beat, tipo, carril, largo });
    };
    const quizaCeniza = p => { ceniza = !ceniza && azar() < p; return ceniza ? 'ceniza' : 'brasa'; };
    for (let b = 8; b < 48; b++) if (b >= 24 || b % 2 === 0) poner(b, 'brasa', libre(b));
    for (let b = 48; b < 96; b++) {
      poner(b, quizaCeniza(.3), libre(b));
      if (b % 8 === 6) poner(b + .5, 'brasa', libre(b + .5));
    }
    for (let b = 96; b < 144; b++) {
      if (b % 8 === 0) { poner(b, 'larga', libre(b), 2.5); continue; }
      if (b % 8 === 5) { const a = libre(b); poner(b, 'brasa', a); poner(b, 'brasa', libre(b, a)); continue; }
      poner(b, quizaCeniza(.16), libre(b));
    }
    for (let b = 144; b < 192; b++) {
      poner(b, quizaCeniza(.2), libre(b));
      if (b % 4 === 3) poner(b + .5, 'brasa', libre(b + .5));
    }
    for (let b = 192; b < FINAL - 4; b++) {
      if (b % 8 === 0) { const a = libre(b); poner(b, 'brasa', a); poner(b, 'brasa', libre(b, a)); }
      else if (b % 16 === 12) poner(b, 'larga', libre(b), 2);
      else poner(b, quizaCeniza(.2), libre(b));
      if (b % 4 === 1 || azar() < .18) poner(b + .5, 'brasa', libre(b + .5));
    }
    const a = libre(FINAL - 3); poner(FINAL - 3, 'brasa', a); poner(FINAL - 3, 'brasa', libre(FINAL - 3, a));
    return notas;
  }

  const lienzo = document.getElementById('viaje');
  const g = lienzo.getContext('2d');
  let H = 640, e = null, corriendo = false, cuadro = 0, antes = 0;

  // La carta del palo según por dónde va la canción.
  const cartaDe = b => Math.max(0, Math.min(CARTAS.length - 1, Math.floor(b / FINAL * CARTAS.length)));
  const golpeDeCarta = c => c * FINAL / CARTAS.length;

  function medir() {
    const r = lienzo.getBoundingClientRect();
    if (!r.width) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    lienzo.width = Math.round(r.width * dpr);
    lienzo.height = Math.round(r.height * dpr);
    H = Math.max(520, W * r.height / r.width);
    g.setTransform(lienzo.width / W, 0, 0, lienzo.height / H, 0, 0);
    if (e) pintar();
  }

  // ---------- El reloj de la canción ----------
  // Con sonido manda el reloj del audio; si aún no despierta, el de los cuadros.
  function marcar(dt) {
    const h = SONIDO.hora();
    if (h === null) { e.t += dt; e.cero = null; return; }
    if (e.cero === null) e.cero = h - SONIDO.atraso() - e.t;
    e.t = h - SONIDO.atraso() - e.cero;
  }
  // La hora exacta de un toque, sin esperar al próximo cuadro.
  function ahoraMismo() {
    const h = SONIDO.hora();
    return h === null || e.cero === null ? e.t : h - SONIDO.atraso() - e.cero;
  }

  // ---------- Reglas ----------
  const decir = (texto, x, y, color) => e.frases.push({ texto, x, y, color, t: e.t });
  const xLinea = i => [72, 180, 288][i];
  const susurrar = (italiano, espanol) => e.cbs.susurro && e.cbs.susurro(italiano, espanol);

  function informar() {
    const respiri = Math.max(0, Math.ceil((tiempo(FINAL) - e.t) / RESPIRO));
    if (respiri !== e.visto.respiri) { e.visto.respiri = respiri; e.cbs.alRespiro && e.cbs.alRespiro(respiri); }
    const b = golpeEn(Math.max(0, e.t)), carta = cartaDe(b);
    if (carta !== e.visto.carta) { e.visto.carta = carta; e.cbs.alEtapa && e.cbs.alEtapa(carta); }
    const tramo = tramoDe(b);
    if (tramo !== e.visto.tramo) {
      e.visto.tramo = tramo;
      if (TRAMOS[tramo].dice) susurrar(...TRAMOS[tramo].dice);
    }
  }

  function herir(motivo, carril) {
    const t = e.t;
    e.combo = 0;
    if (t < e.inmune) return;
    e.inmune = t + 1;
    if (e.orbita) {
      e.orbita = false; SONIDO.efecto('orbita'); susurrar('Órbita', 'la soñadora te abrazó');
      return;
    }
    e.vidas--; e.destello = t;
    SONIDO.efecto('golpe');
    navigator.vibrate && navigator.vibrate(90);
    decir({ brasa: 'se apagó', ceniza: 'ceniza', ruido: 'sin brasa', larga: 'la soltaste' }[motivo], xLinea(carril), H - 150, '#8b84a0');
    if (e.vidas > 0) {
      if (e.vidas === 1) susurrar('Último latido', 'no dejes morir el fuego');
      return;
    }
    // Brace: con la luna llena te revive, una vez.
    if (e.gato === 2 && e.luna >= LUNA && !e.revivio) {
      e.revivio = true; e.luna = 0; e.vidas = 2; e.inmune = t + 2;
      SONIDO.efecto('fenix'); susurrar('Otra vida', 'el gato fénix te revive');
      return;
    }
    parar();
    e.cbs.caida && e.cbs.caida(cartaDe(golpeEn(Math.max(0, t))));
  }

  // La luna crece con cada brasa; llena, tu gata actúa sola: las manos están ocupadas.
  function crecerLuna() {
    if (e.gato === null || e.t < e.poderHasta || e.orbita || (e.luna >= LUNA && e.gato !== 7)) return;
    if (e.luna < LUNA && ++e.luna < LUNA) return;
    const t = e.t;
    if (e.gato === 7) { // Ciuffo guarda el brillo hasta que falte un latido
      if (e.vidas < VIDAS) { e.vidas++; e.luna = 0; SONIDO.efecto('luz'); susurrar('Brillo', 'Ciuffo te devuelve un latido'); }
      return;
    }
    if (e.gato === 2) { SONIDO.efecto('luna'); return susurrar('Luna piena', 'el fénix vela por ti'); }
    e.luna = 0;
    if (e.gato === 0) { e.marea = e.poderHasta = t + 6; SONIDO.efecto('marea'); susurrar('Marea', 'la franja de oro se agranda'); }
    else if (e.gato === 1) { e.piedra = e.poderHasta = t + 8; SONIDO.efecto('enigma'); susurrar('Enigma', 'la ceniza es piedra: no quema'); }
    else if (e.gato === 3) { e.orbita = true; SONIDO.efecto('orbita'); susurrar('Órbita', 'la soñadora te cuida'); }
    else if (e.gato === 4) {
      e.notas.filter(n => !n.hecha && n.tipo === 'ceniza' && !n.dormida && n.t > t).slice(0, 4).forEach(n => n.dormida = true);
      SONIDO.efecto('ronroneo'); susurrar('Aguijón', 'cuatro cenizas se duermen');
    } else if (e.gato === 5) { e.presagio = e.poderHasta = t + 8; SONIDO.efecto('enigma'); susurrar('Presagio', 'ves la ceniza'); }
    else { SONIDO.efecto('dormir'); susurrar('Bajo', 'Onda duerme lo que cae'); bajo(); }
  }
  // Onda: la ceniza que se ve se duerme y las brasas se encienden solas.
  function bajo() {
    e.poderHasta = e.t + 1; // lo que ella enciende no suma a la luna
    for (const n of e.notas) {
      if (n.hecha || n.dedo !== null || n.t - e.t > viajeDe(n)) continue;
      if (n.tipo === 'ceniza') n.dormida = true;
      else { n.hecha = true; e.ondas.push({ carril: n.carril, t: e.t }); acierto(); }
    }
  }

  function acierto() {
    e.combo++; e.aciertos++; e.mejor = Math.max(e.mejor, e.combo);
    e.ruido = Math.max(0, e.ruido - .34);
    if (e.combo % 16 === 0 && e.vidas < VIDAS) { e.vidas++; decir('un latido vuelve', 180, H * .45, '#ffd166'); }
    crecerLuna();
  }

  function tocar(carril, dedo) {
    if (!e || !corriendo) return;
    const t = e.t = ahoraMismo();
    e.ondas.push({ carril, t });
    const antesDe = t < e.marea ? .3 : ANTES, despuesDe = t < e.marea ? .34 : DESPUES;
    let n = null;
    for (const q of e.notas) {
      if (q.hecha || q.dedo !== null || q.carril !== carril) continue;
      const d = t - q.t;
      if (q.tipo === 'ceniza' ? Math.abs(d) > CERCA : d < -antesDe || d > despuesDe) continue;
      // Gana la más antigua, y una brasa siempre antes que la ceniza.
      if (!n || (n.tipo === 'ceniza' && q.tipo !== 'ceniza')) n = q;
    }
    if (!n) {
      // Tocar por tocar no sirve: la tercera vez apaga un latido.
      if (e.notas.length && t > e.notas[0].t - 1 && ++e.ruido >= 3) { e.ruido = 0; herir('ruido', carril); }
      return;
    }
    if (n.tipo === 'ceniza') {
      n.hecha = true;
      if (!n.dormida && t >= e.piedra) herir('ceniza', carril);
      return;
    }
    SONIDO.efecto('brasa');
    if (Math.abs(n.t - t) <= FINO) decir('¡fuego!', xLinea(carril), H - 150, '#ffd166');
    if (n.tipo === 'larga') n.dedo = dedo; else { n.hecha = true; acierto(); }
  }
  function levantar(dedo) {
    if (!e || !corriendo) return;
    const t = e.t = ahoraMismo();
    for (const n of e.notas) {
      if (n.hecha || n.dedo !== dedo) continue;
      n.hecha = true; n.dedo = null;
      if (t < n.t + n.dur - .25) herir('larga', n.carril); else acierto();
      return;
    }
  }

  function avanzar(dt) {
    marcar(dt);
    const t = e.t, despuesDe = t < e.marea ? .34 : DESPUES;
    for (const n of e.notas) {
      if (!corriendo) return;
      if (n.hecha) continue;
      if (n.dedo !== null) { if (t >= n.t + n.dur) { n.hecha = true; n.dedo = null; acierto(); } continue; }
      if (t - n.t > despuesDe) { n.hecha = true; n.perdida = true; if (n.tipo !== 'ceniza') herir('brasa', n.carril); }
    }
    if (!corriendo) return;
    if (!e.mitad && golpeEn(t) >= golpeDeCarta(e.palo.punto)) {
      e.mitad = true; SONIDO.efecto('punto');
      susurrar('Guarda il fuoco', 'desde aquí renacerás');
      e.cbs.punto && e.cbs.punto(e.palo.punto);
    }
    e.ondas = e.ondas.filter(o => t - o.t < .45);
    e.frases = e.frases.filter(f => t - f.t < (f.y < H * .6 ? 1.8 : .6));
    informar();
    if (t > tiempo(FINAL)) { parar(); e.cbs.llegada && e.cbs.llegada(); }
  }

  // ---------- Dibujo ----------
  function trazo(c, a) { g.strokeStyle = c; g.lineWidth = a; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); }
  function ovalo(x, y, rx, ry, relleno, linea, a = 1) {
    g.beginPath(); g.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), 0, 0, 7);
    if (relleno) { g.fillStyle = relleno; g.fill(); }
    if (linea) trazo(linea, a);
  }
  function texto(s, x, y, c, tam = 14, alinea = 'center') {
    g.fillStyle = c; g.font = tam + 'px "Share Tech Mono", monospace'; g.textAlign = alinea; g.fillText(s, x, y);
  }
  const yLinea = () => H - 118, yParlante = () => H - 58;
  const BOCA = 140, SALIDA = 162, SALIDA_REGINA = 206;
  const viajeDe = n => TRAMOS[tramoDe(n.beat)].viaje;
  // Por dónde baja una brasa: p = 0 en la boca, p = 1 sobre la línea dorada.
  function punto(carril, p, y0) {
    const f = p <= 1 ? p * (.45 + .55 * p) : 1 + (p - 1) * 1.55;
    const y = y0 + (yLinea() - y0) * f;
    const x0 = 180 + (carril - 1) * 12;
    return { x: x0 + (xLinea(carril) - x0) * (y - y0) / (yParlante() - y0), y, r: 4 + 17 * Math.min(1.15, f) };
  }

  function boca(x, y, rx, ry, abre) {
    ovalo(x, y, rx, ry * (1 + abre * .18), '#2a1b47', '#e0c2ba', 2.5);
    for (const s of [-1, 1]) {
      g.beginPath();
      for (let i = 0; i <= 8; i++) {
        const px = x - rx * .8 + i * rx * .2, borde = ry * Math.sqrt(1 - Math.pow((px - x) / rx, 2)) * (1 + abre * .18);
        const py = y + s * (borde - (i % 2 ? ry * .45 : 3));
        i ? g.lineTo(px, py) : g.moveTo(px, py);
      }
      trazo('#e0c2ba', 1.6);
    }
  }
  function brasa(x, y, r) {
    g.beginPath(); g.moveTo(x, y - r * 1.75); g.quadraticCurveTo(x + r * .95, y - r * .55, x + r, y); g.arc(x, y, r, 0, Math.PI);
    g.quadraticCurveTo(x - r * .95, y - r * .55, x, y - r * 1.75); g.closePath();
    g.fillStyle = '#ff6b6b'; g.fill(); trazo('#ffd166', Math.max(1, r * .12));
    ovalo(x, y + r * .1, r * .36, r * .42, '#fff3ee');
  }
  function ceniza(x, y, r, vista, piedra) {
    ovalo(x, y, r, r, piedra ? '#4a4458' : '#05030a', vista ? '#c39bff' : '#8b84a0', Math.max(1.4, r * .16));
    g.beginPath(); g.moveTo(x - r * .42, y - r * .42); g.lineTo(x + r * .42, y + r * .42); g.moveTo(x + r * .42, y - r * .42); g.lineTo(x - r * .42, y + r * .42);
    trazo(piedra ? '#c9c4d6' : '#8b84a0', Math.max(1.2, r * .14));
    if (vista) ovalo(x, y, r + 5, r + 5, null, '#c39bff', 1.5);
  }
  // La cola de Estertor: vértebras con espinas y una punta de arpón que tapa la llegada al parlante.
  function cola(carril, k) {
    const lado = carril === 2 ? 1 : -1, desde = carril === 2 ? W + 14 : -14, hasta = punto(carril, .86, SALIDA);
    const fx = desde + (hasta.x - desde) * k, fy = hasta.y + (1 - k) * 90;
    // Una curva desde el borde hasta la base de la punta.
    const x0 = desde, y0 = hasta.y - 70, x2 = fx, y2 = fy - 42 * k, x1 = fx + lado * 8, y1 = hasta.y - 135;
    const en = u => {
      const m = 1 - u, onda = Math.sin(e.t * 3 + u * 9) * 3 * (1 - u);
      return { x: m * m * x0 + 2 * m * u * x1 + u * u * x2, y: m * m * y0 + 2 * m * u * y1 + u * u * y2 + onda,
        a: Math.atan2(m * (y1 - y0) + u * (y2 - y1), m * (x1 - x0) + u * (x2 - x1)) };
    };
    g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x1, y1, x2, y2); trazo('#a3303f', 10);
    const n = Math.max(6, Math.round((Math.abs(fx - desde) + 90) / 29));
    for (let i = 0; i < n; i++) {
      const q = en((i + .4) / n), s = 1.3 - .45 * i / n;
      g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.scale(s, s);
      g.beginPath(); g.moveTo(-5, -10); g.lineTo(-13, -23); g.lineTo(3, -12); g.quadraticCurveTo(8, 0, 3, 12); g.lineTo(-13, 23); g.lineTo(-5, 10); g.quadraticCurveTo(-1, 0, -5, -10); g.closePath();
      g.fillStyle = '#e0c2ba'; g.fill(); trazo('#4a121c', 1.4);
      ovalo(0, 0, 2.4, 3.2, '#4a121c');
      g.restore();
    }
    g.save(); g.translate(fx, fy); g.rotate(Math.PI / 2 + lado * .12); g.scale(k || .01, k || .01);
    g.beginPath(); g.moveTo(-46, -11); g.lineTo(-30, -12); g.lineTo(-42, -42); g.quadraticCurveTo(38, -46, 62, 0);
    g.quadraticCurveTo(38, 46, -42, 42); g.lineTo(-30, 12); g.lineTo(-46, 11); g.closePath();
    g.fillStyle = '#e0c2ba'; g.fill(); trazo('#a3303f', 3);
    g.beginPath(); g.moveTo(-26, 0); g.lineTo(42, 0); trazo('#a3303f', 2.5);
    g.restore();
  }
  // Tu gata, arriba a la izquierda, con su luna alrededor.
  function compania(t) {
    if (e.gato === null) return;
    const activo = t < e.poderHasta || e.orbita, llena = e.luna >= LUNA;
    ovalo(34, 104, 24, 24, '#2a1b47', activo || llena ? '#c39bff' : '#4a2c78', 2);
    if (e.cbs.retrato) g.drawImage(e.cbs.retrato, 14, 84, 40, 40);
    const parte = activo ? (e.orbita ? 1 : Math.min(1, (e.poderHasta - t) / 8)) : e.luna / LUNA;
    if (parte > 0) { g.beginPath(); g.arc(34, 104, 27, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * parte); trazo(activo ? '#c39bff' : '#ffd166', 3); }
    texto(PODERES[e.gato].nombre, 34, 146, activo ? '#c39bff' : '#8b84a0', 11);
  }

  function pintar() {
    const t = e.t, b = golpeEn(Math.max(0, t)), pulso = t > 0 ? Math.max(0, 1 - (b % 1) * 3) : 0;
    g.fillStyle = '#1a0a14'; g.fillRect(0, 0, W, H);
    if (t - e.destello < .35) { g.globalAlpha = Math.max(0, .35 * (1 - (t - e.destello) / .35)); g.fillStyle = '#a3303f'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    // Las costillas laten.
    [[150, 30, 2, .3], [210, 62, 3, .36], [298, 108, 4, .42], [414, 160, 5, .48]].forEach(([y, m, a, o], i) => {
      const yy = y * (H - 180) / 460 + 40 + pulso * i;
      g.globalAlpha = o; g.beginPath(); g.moveTo(180 - m - 20, yy); g.quadraticCurveTo(180, yy - m * .8, 180 + m + 20, yy); trazo('#e0c2ba', a); g.globalAlpha = 1;
    });
    g.globalAlpha = .55;
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) {
      const x0 = 180 + (i - 1) * 12 + s * 7, x1 = xLinea(i) + s * 46;
      g.beginPath(); g.moveTo(x0, SALIDA); g.lineTo(x1, yParlante()); trazo('#ff6b6b', 1);
    }
    g.globalAlpha = .6;
    g.beginPath(); g.moveTo(134, BOCA - 16); g.quadraticCurveTo(84, BOCA - 76, 30, BOCA - 28); g.moveTo(226, BOCA - 16); g.quadraticCurveTo(276, BOCA - 76, 330, BOCA - 28); trazo('#e0c2ba', 2.5);
    g.globalAlpha = 1;
    boca(180, BOCA, 46, 30, pulso);
    // La boquita sale antes del último tramo.
    if (b >= RAPIDO - 4) {
      const k = Math.min(1, (b - (RAPIDO - 4)) / 4);
      g.beginPath(); g.moveTo(180, BOCA + 4); g.lineTo(180, BOCA + 4 + 60 * k); trazo('#4a121c', 20 * k + 2);
      g.beginPath(); g.moveTo(180, BOCA + 4); g.lineTo(180, BOCA + 4 + 60 * k); trazo('#a3303f', 13 * k + 1);
      boca(180, BOCA + 6 + 62 * k, 24 * k + 2, 17 * k + 2, pulso);
    }
    g.beginPath(); g.moveTo(14, yLinea()); g.lineTo(346, yLinea()); trazo('#ffd166', t < e.marea ? 9 : 3 + pulso);

    // Las brasas, de la más lejana a la más cercana.
    e.notas.filter(n => !(n.hecha && !n.perdida) && n.t - t < viajeDe(n) && t - (n.t + n.dur) < .35).sort((a, c) => c.t - a.t).forEach(n => {
      const p = 1 - (n.t - t) / viajeDe(n), sale = tramoDe(n.beat) === 4 ? SALIDA_REGINA : SALIDA;
      const sujeta = n.dedo !== null;
      const q = punto(n.carril, sujeta ? 1 : p, sale);
      if (n.perdida) g.globalAlpha = Math.max(0, 1 - (t - n.t - n.dur) / .35) * .45;
      if (n.largo) {
        const fin = punto(n.carril, Math.max(0, 1 - (n.t + n.dur - t) / viajeDe(n)), sale);
        g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(fin.x, fin.y); trazo(sujeta ? '#ffd166' : '#a3303f', q.r * 1.1);
        g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(fin.x, fin.y); trazo(sujeta ? '#fff3ee' : '#ff6b6b', q.r * .45);
        ovalo(fin.x, fin.y, q.r * .5, q.r * .5, '#ffd166');
      }
      const vista = t < e.presagio, piedra = t < e.piedra;
      if (n.dormida) {
        g.globalAlpha = .35; ceniza(q.x, q.y, q.r); g.globalAlpha = 1;
        texto('z', q.x + q.r, q.y - q.r, '#f6e7f2', 14);
      } else if (n.tipo === 'ceniza' && (vista || piedra || p >= .48)) ceniza(q.x, q.y, q.r, vista, piedra);
      else brasa(q.x, q.y, q.r);
      g.globalAlpha = 1;
    });

    for (const [desde, hasta, carril] of COLAS) {
      if (b < desde - 1 || b > hasta + 1) continue;
      cola(carril, Math.max(0, Math.min(1, b - (desde - 1), hasta + 1 - b)));
    }

    // Parlantes y sus ondas.
    for (let i = 0; i < 3; i++) {
      const x = xLinea(i), y = yParlante(), toque = e.ondas.filter(o => o.carril === i).pop();
      const k = toque ? Math.max(0, 1 - (t - toque.t) / .45) : 0;
      ovalo(x, y, 46, 28, '#2a1b47', '#ff6b6b', 2.5);
      ovalo(x, y, 27 + pulso * 2, 17 + pulso, '#160d2b', '#ff6b6b', 2);
      ovalo(x, y, 13 + k * 6, 8 + k * 4, k ? '#ffd166' : '#ff6b6b');
      if (k) { g.globalAlpha = k; ovalo(x, y, 46 + (1 - k) * 30, 28 + (1 - k) * 18, null, '#ffd166', 2); g.globalAlpha = 1; }
    }

    // Latidos, avance, tu gata y la racha.
    for (let i = 0; i < VIDAS; i++) {
      const x = 12 + i * 30;
      g.beginPath(); g.moveTo(x, 24); g.lineTo(x + 8, 24); g.lineTo(x + 12, i < e.vidas ? 13 : 24); g.lineTo(x + 17, i < e.vidas ? 33 : 24); g.lineTo(x + 21, 24); g.lineTo(x + 28, 24);
      trazo(i < e.vidas ? '#e0c2ba' : '#4a2c3a', 2);
    }
    g.fillStyle = '#4a2a20'; g.fillRect(12, 41, 260, 3);
    g.fillStyle = '#ffd166'; g.fillRect(12, 41, 260 * Math.min(1, b / FINAL), 3);
    ovalo(12 + 260 * golpeDeCarta(e.palo.punto) / FINAL, 42.5, 5, 5, e.mitad ? '#ffd166' : '#1a0a14', '#ff5fa8', 1.5);
    compania(t);
    texto('racha ' + e.combo, 12, e.gato === null ? 92 : 166, '#ffd166', 13, 'left');
    e.frases.forEach(f => {
      g.globalAlpha = Math.max(0, Math.min(1, ((f.y < H * .6 ? 1.8 : .6) - (t - f.t)) * 3));
      if (f.y < H * .6) { g.fillStyle = 'rgba(26,10,20,.8)'; g.fillRect(40, f.y - 20, 280, 30); }
      texto(f.texto, f.x, f.y, f.color, f.y < H * .6 ? 16 : 14); g.globalAlpha = 1;
    });
    const empieza = tiempo(e.desde || 6);
    if (t < empieza) {
      const faltan = Math.ceil((empieza - t) / P1);
      texto(faltan > 4 ? 'escucha' : String(faltan), 180, H * .5, '#ffd166', 34);
    }
  }

  function ciclo(ahora) {
    if (!corriendo) return;
    const dt = Math.max(0, Math.min(.04, (ahora - antes) / 1000 || 0));
    antes = ahora;
    avanzar(dt);
    if (e) pintar();
    if (corriendo) cuadro = requestAnimationFrame(ciclo);
  }
  function seguir() {
    if (corriendo || !e) return;
    corriendo = true; antes = performance.now();
    cuadro = requestAnimationFrame(ciclo);
  }
  function parar() { corriendo = false; cancelAnimationFrame(cuadro); }

  // ---------- Dedos: cada uno toca la columna donde cae ----------
  lienzo.addEventListener('pointerdown', ev => {
    if (!e || !corriendo) return;
    ev.preventDefault();
    const r = lienzo.getBoundingClientRect();
    tocar(Math.max(0, Math.min(2, Math.floor((ev.clientX - r.left) / r.width * 3))), 'd' + ev.pointerId);
  });
  ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, ev => levantar('d' + ev.pointerId)));
  lienzo.addEventListener('contextmenu', ev => ev.preventDefault());
  const TECLAS = { a: 0, s: 1, d: 2, j: 0, k: 1, l: 2, arrowleft: 0, arrowdown: 1, arrowright: 2 };
  addEventListener('keydown', ev => {
    const k = String(ev.key).toLowerCase();
    if (corriendo && k in TECLAS && !ev.repeat) { ev.preventDefault(); tocar(TECLAS[k], 't' + k); }
  });
  addEventListener('keyup', ev => levantar('t' + String(ev.key).toLowerCase()));
  addEventListener('resize', () => { if (e) medir(); });

  return {
    empezar(o) {
      parar();
      const v = o.viaje || {}, desde = o.etapa ? Math.round(golpeDeCarta(o.etapa)) : 0, entrada = desde ? desde - 4 : 0;
      e = {
        cbs: o, palo: o.palo, gato: o.gato ?? null, desde, t: tiempo(entrada) - .2, cero: null,
        notas: partitura().filter(n => n.beat >= desde).map(n => ({ ...n, t: tiempo(n.beat), dur: tiempo(n.beat + n.largo) - tiempo(n.beat), hecha: false, dedo: null })),
        vidas: VIDAS, combo: 0, mejor: 0, aciertos: 0, inmune: -9, ruido: 0, destello: -9, ondas: [], frases: [],
        luna: v.luna || 0, revivio: !!v.revivio, orbita: false, poderHasta: -9, marea: -9, piedra: -9, presagio: -9,
        mitad: desde >= golpeDeCarta(o.palo.punto), visto: { respiri: null, carta: null, tramo: null }
      };
      medir();
      SONIDO.modo('bastoni');
      SONIDO.cancion({ cero: () => e && e.cero, tiempo, desde: entrada * 4, pasos: FINAL * 4 });
      if (!desde) susurrar(...o.palo.susurros[0]);
      e.visto.tramo = tramoDe(Math.max(0, desde));
      informar(); seguir();
    },
    pausar: parar,
    seguir,
    usarLuna() {}, // aquí la gata actúa sola
    disparar() {},
    color() {},
    terminar() { if (!e) return; parar(); e = null; g.clearRect(0, 0, W, H); },
    etapa: () => e ? cartaDe(golpeEn(Math.max(0, e.t))) : 0,
    estado: () => e && { luna: e.luna, revivio: e.revivio },
    radar: () => e && {
      etapa: cartaDe(golpeEn(Math.max(0, e.t))), segundos: Math.max(0, Math.ceil(tiempo(FINAL) - e.t)),
      respiri: Math.max(0, Math.ceil((tiempo(FINAL) - e.t) / RESPIRO)), palo: e.palo,
      estertor: (VIDAS - e.vidas) * 25, latidos: e.vidas, luna: e.luna, llena: LUNA
    },
    // Para las pruebas.
    partitura, tiempo, tocar, levantar, ahora: () => e
  };
})();
