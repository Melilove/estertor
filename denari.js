// Denari · L'Oro lento: las naves oscuras llegan de todos lados y se duermen al cruzar el aro.
// Tiene los mismos mandos que VIAJE, para que la app use uno u otro según el palo.
const DENARI = (() => {
  const W = 360;
  // La nave vale desde un poco antes del aro hasta que casi te alcanza.
  const ANTES = .24, DESPUES = .27, TOL = 36 * Math.PI / 180, VIDAS = 4, LUNA = 12, MADRE = 8, R = 84;
  // Il giro: con el anillo lleno, el dedo gira la nave y el radar duerme lo que barre.
  const CARGA = 8, DURA_GIRO = 4, ANCHO = 16 * Math.PI / 180, ARRASTRE = 28;
  const P = 60 / 124;
  const tiempo = b => b * P;
  const golpeEn = t => t / P;
  const OLEADAS = [
    { desde: 0, viaje: 2.4 },
    { desde: 44, viaje: 2.3, dice: ['Semina', 'los huevos también se duermen'] },
    { desde: 88, viaje: 2.2, dice: ['La corazza', 'tres ronroneos para cada una'] },
    { desde: 136, viaje: 1.8, dice: ['Lo sciame', 'llegan todas a la vez'] },
    { desde: 184, viaje: 1.7, dice: ['La Madre', 'Ciuffo está muy cerca'] }
  ];
  const oleadaDe = b => OLEADAS.reduce((n, o, i) => b >= o.desde ? i : n, 0);
  const MITAD = 88, LLEGA_MADRE = 192, TOPE = 300;
  // La gata lanza el ovillo 0,9 s antes de que el huevo llegue, y lo alcanza 0,55 s antes.
  const LANZA = .9, ALCANZA = .55;
  const ESCUDOS = { ras: 1, aco: 3, sem: 1, huevo: 1 };
  // Por dónde se lanza la madre cada vez. 0 es la derecha y se gira hacia abajo de a 45 grados.
  const RUTA = [6, 0, 4, 2, 7, 3, 5, 1];
  const lejos = (a, b) => { const d = Math.abs(a - b) % 8; return Math.min(d, 8 - d); };

  // Siempre la misma partitura, para poder aprenderla.
  function partitura() {
    let s = 3816319335;
    const azar = () => { const v = s; s = (s * 1664525 + 1013904223) >>> 0; return v / 4294967296; };
    const notas = [];
    let ultima = 6;
    // una dirección que quede a 90 grados o más de las que ya están ocupadas
    const dir = (...no) => {
      const libres = [0, 1, 2, 3, 4, 5, 6, 7].filter(d => no.every(x => lejos(d, x) >= 2));
      const c = libres.filter(d => d !== ultima);
      const de = c.length ? c : libres;
      return ultima = de[Math.floor(azar() * de.length)];
    };
    // las que llegan casi juntas no pueden venir del mismo lado
    const vecinas = beat => notas.filter(n => Math.abs(n.beat - beat) <= .5).map(n => n.dir);
    const poner = (beat, tipo, d = dir(...vecinas(beat))) => { const n = { beat, tipo, dir: d }; notas.push(n); return n; };
    const doble = b => { const a = dir(); poner(b, 'ras', a); poner(b, 'ras', (a + 4) % 8); };
    const sembrar = b => {
      const m = poner(b, 'sem');
      poner(b + 1, 'huevo', (m.dir + 1) % 8).de = m;
      Object.assign(poner(b + 2, 'huevo', (m.dir + 7) % 8), { de: m, ovillo: true }); // este es de la gata
      ultima = (m.dir + 7) % 8;
    };
    // 1: de una en una, primero por los cuatro lados
    [6, 0, 2, 4].forEach((d, i) => poner(8 + i * 4, 'ras', d));
    ultima = 4;
    for (let b = 22; b <= 42; b += 2) { poner(b, 'ras'); if (b % 8 === 6) poner(b + 1, 'ras'); }
    // 2: sembradoras
    for (let b = 48; b <= 80; b += 8) { sembrar(b); poner(b + 4.5, 'ras'); poner(b + 6, 'ras'); }
    // 3: acorazadas (ocupan tres golpes)
    for (let b = 92, i = 0; b <= 128; b += 8, i++) {
      poner(b, 'aco'); poner(b + 3.5, 'ras'); poner(b + 4.5, 'ras');
      if (i % 2) doble(b + 6); else poner(b + 6, 'ras');
    }
    // 4: todas a la vez
    for (let b = 140; b < 180; b++) {
      const c = (b - 140) % 16;
      if (c === 0) { poner(b, 'aco'); continue; }
      if (c === 1 || c === 2) continue;
      if (c === 8) { sembrar(b); continue; }
      if (c === 9 || c === 10) continue;
      if (c % 4 === 3) doble(b); else poner(b, 'ras');
      if (c === 5 || c === 13) poner(b + .5, 'ras');
    }
    // 5: la escolta de la madre, hasta que se duerma
    for (let b = LLEGA_MADRE; b < TOPE; b += 4) {
      const k = (b - LLEGA_MADRE) / 4, a = RUTA[k % 8], z = RUTA[(k + 1) % 8];
      poner(b + 2, 'ras', dir(a, z));
      if (azar() < .5) poner(b + 1, 'ras', dir(a));
    }
    // El enjambre sin amontonarse: fuera las de medio golpe y, dos veces por vuelta, una en vez de la pareja.
    // Se quitan al final para que las demás lleguen por donde siempre.
    const pareja = new Set();
    return notas.filter(n => {
      if (n.beat < 140 || n.beat >= 180) return true;
      if (n.beat % 1) return false;
      const c = (n.beat - 140) % 16;
      if (n.tipo !== 'ras' || (c !== 7 && c !== 15)) return true;
      return !pareja.has(n.beat) && !!pareja.add(n.beat);
    }).sort((a, b) => a.beat - b.beat);
  }

  // Las cartas: seis hasta el punto de retorno, seis hasta la madre y dos con ella.
  const POR_ANTES = MITAD / 6, POR_DESPUES = (LLEGA_MADRE - MITAD) / 6;
  const cartaDe = b => b < MITAD ? Math.max(0, Math.floor(b / POR_ANTES))
    : b < LLEGA_MADRE ? 6 + Math.floor((b - MITAD) / POR_DESPUES)
    : e && e.madre.golpes >= MADRE / 2 ? 13 : 12;
  const golpeDeCarta = c => c <= 6 ? c * POR_ANTES : c <= 12 ? MITAD + (c - 6) * POR_DESPUES : LLEGA_MADRE;

  const lienzo = document.getElementById('viaje');
  const g = lienzo.getContext('2d');
  let H = 640, e = null, corriendo = false, cuadro = 0, antes = 0;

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

  // ---------- Dónde está cada nave ----------
  const cy = () => Math.round(H * .53);
  const angulo = n => n.dir * Math.PI / 4;
  const separa = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  const entre = (v, a, b) => Math.max(a, Math.min(b, v));
  function borde(a) {
    const c = Math.cos(a), s = Math.sin(a);
    const x = Math.abs(c) > .01 ? (W / 2) / Math.abs(c) : 999;
    const y = Math.abs(s) > .01 ? (s > 0 ? H - cy() : cy() - 86) / Math.abs(s) : 999;
    return Math.min(x, y);
  }
  const enPolar = (a, d) => ({ x: W / 2 + Math.cos(a) * d, y: cy() + Math.sin(a) * d, a, d });
  function lugar(n, t) {
    const a = angulo(n);
    if (n.rebote !== null && t < n.t) // rebota en el aro y vuelve
      return enPolar(a, R + 46 * Math.sin(Math.PI * entre((t - n.rebote) / (n.t - n.rebote), 0, 1)));
    if (t > n.t) return enPolar(a, R - (t - n.t) / DESPUES * (R - 26));
    if (n.tipo === 'huevo') { // sale de la sembradora y va al aro
      const u = entre(1 - (n.t - t) / 1.3, 0, 1), s = lugar(n.de, n.t - 1.3), f = enPolar(a, R);
      const x = s.x + (f.x - s.x) * u, y = s.y + (f.y - s.y) * u;
      return { x, y, a: Math.atan2(y - cy(), x - W / 2), d: Math.hypot(x - W / 2, y - cy()) };
    }
    const d0 = borde(a) + 20;
    return enPolar(a, d0 + (R - d0) * entre(1 - (n.t - t) / n.viaje, 0, 1));
  }
  function lugarMadre(t) {
    const m = e.madre, a = RUTA[m.k % 8] * Math.PI / 4, lejosDe = x => Math.min(borde(x) - 24, R + 96);
    const falta = m.t - t, clava = 1.2;
    if (falta <= 0) return enPolar(a, R - (t - m.t) / DESPUES * (R - 40));
    if (falta < clava) return enPolar(a, R + (lejosDe(a) - R) * (falta / clava));
    // gira por fuera hasta su nuevo lado
    const ini = m.rebote === null ? m.t - 3 - clava : m.rebote, u = entre((t - ini) / (m.t - clava - ini), 0, 1);
    if (m.rebote === null) return enPolar(a, lejosDe(a) + (1 - u) * 200);
    const de = m.desde * Math.PI / 4, giro = Math.atan2(Math.sin(a - de), Math.cos(a - de)), x = de + giro * u;
    return enPolar(x, lejosDe(x));
  }
  // Tu gata da vueltas lentas por fuera del aro; nada la toca.
  function lugarGata(t) {
    const a = 2.3 + t * .32;
    return enPolar(a, Math.min(borde(a) - 30, R + 64));
  }

  const madreViva = t => e.madre.dormida === null && t >= tiempo(LLEGA_MADRE) - 3;
  const visible = (n, t) => !n.hecha && t >= n.t - (n.tipo === 'huevo' ? 1.3 : n.viaje) && !(n.rebote === null && n.t - t > n.viaje);

  // ---------- Reglas ----------
  const decir = (texto, y, color, dura = 1.2) => e.frases.push({ texto, y, color, t: e.t, dura });
  const susurrar = (italiano, espanol) => e.cbs.susurro && e.cbs.susurro(italiano, espanol);
  const margen = t => t < e.marea ? { antes: .34, despues: .36, tol: 44 * Math.PI / 180 } : { antes: ANTES, despues: DESPUES, tol: TOL };

  function informar() {
    const t = Math.max(0, e.t), b = golpeEn(t);
    const respiri = Math.max(0, Math.ceil((tiempo(LLEGA_MADRE + 28) - t) / RESPIRO));
    if (respiri !== e.visto.respiri) { e.visto.respiri = respiri; e.cbs.alRespiro && e.cbs.alRespiro(respiri); }
    const carta = cartaDe(Math.max(e.desde, b)); // la cuenta de entrada no retrocede de carta
    if (carta !== e.visto.carta) { e.visto.carta = carta; e.cbs.alEtapa && e.cbs.alEtapa(carta); }
    const oleada = oleadaDe(Math.max(e.desde, b)); // al renacer no repite el aviso de antes
    if (oleada !== e.visto.oleada) {
      e.visto.oleada = oleada;
      if (OLEADAS[oleada].dice) susurrar(...OLEADAS[oleada].dice);
    }
  }

  function herir(motivo) {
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
    decir({ nave: 'te alcanzó', ruido: 'no había nave', madre: 'la madre te mordió' }[motivo], cy() + 50, '#c9785a', .8);
    if (e.vidas > 0) {
      if (e.vidas === 1) susurrar('Último latido', 'que no se apague la moneda');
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

  // La luna crece con cada ronroneo; llena, tu gata actúa sola.
  function crecerLuna() {
    if (e.gato === null || e.t < e.poderHasta || e.orbita) return;
    if (e.luna < LUNA && ++e.luna < LUNA) return;
    const t = e.t;
    if (e.gato === 2) { if (!e.avisada) { e.avisada = true; SONIDO.efecto('luna'); susurrar('Luna piena', 'el fénix vela por ti'); } return; }
    if (e.gato === 7) { // Ciuffo guarda el brillo hasta que falte un latido
      if (e.vidas < VIDAS) { e.vidas++; e.luna = 0; SONIDO.efecto('luz'); susurrar('Brillo', 'Ciuffo te devuelve un latido'); }
      return;
    }
    e.luna = 0;
    if (e.gato === 0) { e.marea = e.poderHasta = t + 6; SONIDO.efecto('marea'); susurrar('Marea', 'el aro se agranda'); }
    else if (e.gato === 1) {
      e.poderHasta = t + 3;
      for (const n of e.notas) if (visible(n, t)) n.calma = 'fantasma';
      if (madreViva(t) && e.madre.t - t < 1.6) e.madre.fantasma = e.madre.k;
      SONIDO.efecto('enigma'); susurrar('Enigma', 'lo que ves te atraviesa');
    }
    else if (e.gato === 3) { e.orbita = true; SONIDO.efecto('orbita'); susurrar('Órbita', 'la soñadora te cuida'); }
    else if (e.gato === 4) {
      e.notas.filter(n => !n.hecha && !n.calma && !n.ovillo && n.t > t).slice(0, 3).forEach(n => n.calma = 'sueno');
      SONIDO.efecto('dormir'); susurrar('Aguijón', 'las tres que vienen se duermen');
    }
    else if (e.gato === 5) { e.presagio = e.poderHasta = t + 8; SONIDO.efecto('enigma'); susurrar('Presagio', 'ves por dónde vienen'); }
    else { SONIDO.efecto('dormir'); susurrar('Bajo', 'Onda duerme todo lo que ves'); bajo(); }
  }
  // El Bajo de Onda: un golpe de sueño sobre todo lo que se ve.
  function bajo() {
    const t = e.t;
    e.bajo = t; e.poderHasta = t + 1;
    for (const n of e.notas) if (visible(n, t)) { n.regalo = true; dormir(n); }
    if (madreViva(t) && e.madre.t - t < 1.6) golpeMadre();
  }
  function dormir(n) { n.pos = lugar(n, e.t); n.hecha = true; n.dormida = e.t; }
  function otraVuelta() {
    const m = e.madre, t = e.t;
    m.rebote = t; m.desde = RUTA[m.k % 8];
    m.k++;
    while (tiempo(LLEGA_MADRE + m.k * 4) < t + 1.2) m.k++;
    m.t = tiempo(LLEGA_MADRE + m.k * 4);
  }
  function golpeMadre() {
    const m = e.madre, t = e.t;
    if (++m.golpes >= MADRE) {
      m.pos = lugarMadre(t); m.dormida = t;
      for (const n of e.notas) if (visible(n, t)) dormir(n);
      for (const n of e.notas) n.hecha = true;
      SONIDO.efecto('ronroneo'); susurrar('Ninna nanna', 'la madre duerme');
    } else otraVuelta();
  }

  function acierto() {
    e.combo++; e.aciertos++; e.mejor = Math.max(e.mejor, e.combo);
    e.perdonado = false;
    if (e.t >= e.giroHasta && e.carga < CARGA && ++e.carga === CARGA) { SONIDO.efecto('luna'); decir('arrastra el dedo en círculo', cy() + R + 130, '#ffd166', 3); }
    e.ruido = Math.max(0, e.ruido - .34);
    if (e.combo % 16 === 0 && e.vidas < VIDAS) { e.vidas++; decir('un latido vuelve', H * .26, '#ffd166', 1.8); }
    crecerLuna();
  }

  function tocar(a, sinCastigo) {
    if (!e || !corriendo || e.madre.dormida !== null) return;
    const t = e.t = ahoraMismo(), m = margen(t);
    e.giro = a; e.ondas.push({ a, t });
    let mejor = null, cuanto = 9, temprano = false;
    const mirar = (n, ang, llega) => {
      const d = separa(a, ang);
      if (d > m.tol) return;
      if (t < llega - m.antes || t > llega + m.despues) { if (llega - t > m.antes) temprano = true; return; }
      if (d < cuanto - .01 || (Math.abs(d - cuanto) <= .01 && llega < mejor.t)) { mejor = n; cuanto = d; }
    };
    for (const n of e.notas) if (!n.calma && visible(n, t)) mirar(n, angulo(n), n.t);
    if (madreViva(t) && e.madre.fantasma !== e.madre.k) mirar(e.madre, RUTA[e.madre.k % 8] * Math.PI / 4, e.madre.t);
    if (!mejor) {
      if (sinCastigo) return;
      // Si ya la calmó tu gata, apuntarle no cuesta nada.
      if (e.notas.some(n => (n.regalo || n.calma) && Math.abs(t - n.t) <= .35 && separa(a, angulo(n)) <= TOL)) return;
      if (temprano) decir('aún no', cy() + 50, '#4f7a62', .5);
      // Tocar por tocar no sirve: la tercera vez apaga un latido.
      if (e.notas.length && t > e.notas[0].t - 1 && ++e.ruido >= 3) {
        // Con el anillo lleno, el primer toque de un arrastre no puede costar un latido.
        if (e.carga >= CARGA && !e.perdonado) { e.perdonado = true; e.ruido = 2; }
        else { e.ruido = 0; herir('ruido'); }
      }
      return;
    }
    SONIDO.efecto('zum');
    if (mejor === e.madre) { golpeMadre(); acierto(); return; }
    if (mejor.escudo > 1) { mejor.escudo--; mejor.rebote = t; mejor.t += P; }
    else dormir(mejor);
    acierto();
  }

  const vuelta = a => Math.atan2(Math.sin(a), Math.cos(a));
  // El radar va desde el ángulo a0 y recorre d. De la madre se encarga ondaMadre.
  function barrer(a0, d) {
    const t = e.t = ahoraMismo();
    e.giro = a0 + d; e.barrido += Math.abs(d);
    if (d) e.sentido = Math.sign(d);
    for (const n of e.notas) {
      if (n.calma || !visible(n, t)) continue;
      const desde = vuelta(lugar(n, t).a - a0);
      if (desde < Math.min(0, d) - ANCHO || desde > Math.max(0, d) + ANCHO) continue;
      if (n.escudo > 1) { // la acorazada pierde una capa por vuelta
        if (n.capa !== undefined && e.barrido - n.capa < Math.PI * 1.8) continue;
        n.capa = e.barrido; n.escudo--;
      } else { n.regalo = true; dormir(n); }
      SONIDO.efecto('zum'); acierto();
    }
  }
  function girar(a0, d) {
    e.carga = 0; e.giroHasta = ahoraMismo() + DURA_GIRO; e.barrido = 0;
    SONIDO.efecto('marea'); navigator.vibrate && navigator.vibrate(40);
    barrer(a0, d);
    e.ondaPendiente = true; ondaMadre();
  }
  // Cada giro le quita un toque a la madre. Si todavía no asoma, la onda la espera mientras dure.
  function ondaMadre() {
    const m = e.madre, t = e.t;
    if (!e.ondaPendiente || t >= e.giroHasta || !madreViva(t)) return;
    if (m.rebote === null ? m.t - t > 2 : t - m.rebote < .6) return;
    e.ondaPendiente = false; e.alcanzada = { t, pos: lugarMadre(t) };
    decir('la onda la alcanzó', cy() + R + 92, '#8ff0c0', 1.4);
    golpeMadre(); acierto();
  }

  function avanzar(dt) {
    marcar(dt);
    const t = e.t, m = margen(t);
    for (const n of e.notas) {
      if (!corriendo) return;
      if (n.hecha) continue;
      if (n.ovillo && e.gato !== null) {
        if (n.lanzado === undefined && t >= n.t - LANZA) { n.lanzado = t; n.desde = lugarGata(t); SONIDO.efecto('ovillo'); }
        if (n.lanzado !== undefined && t >= n.t - ALCANZA) { n.regalo = true; dormir(n); continue; }
      }
      if (t - n.t > m.despues) {
        n.hecha = true;
        if (!n.calma && e.madre.dormida === null) herir('nave');
      }
    }
    if (!corriendo) return;
    ondaMadre();
    if (madreViva(t) && t - e.madre.t > m.despues) {
      const atraviesa = e.madre.fantasma === e.madre.k;
      otraVuelta();
      if (!atraviesa) herir('madre');
      if (!corriendo) return;
    }
    if (!e.mitad && golpeEn(t) >= golpeDeCarta(e.palo.punto)) {
      e.mitad = true; SONIDO.efecto('punto');
      susurrar('Guarda il brillo', 'desde aquí renacerás');
      e.cbs.punto && e.cbs.punto(e.palo.punto);
    }
    if (!e.tarde && golpeEn(t) >= golpeDeCarta(e.palo.punto2)) {
      e.tarde = true; SONIDO.efecto('punto');
      susurrar('Guarda il brillo', 'desde aquí renacerás');
      e.cbs.punto && e.cbs.punto(e.palo.punto2);
    }
    e.ondas = e.ondas.filter(o => t - o.t < .4);
    e.frases = e.frases.filter(f => t - f.t < f.dura);
    informar();
    if (e.madre.dormida !== null && t - e.madre.dormida > 2.4) { parar(); e.cbs.llegada && e.cbs.llegada(); }
    else if (golpeEn(t) > TOPE) { parar(); e.cbs.caida && e.cbs.caida(13); }
  }

  // ---------- Dibujo ----------
  const camino = d => typeof Path2D === 'function' ? new Path2D(d) : undefined;
  const FORMA = {
    ras: camino('M0 14C7 6 9-4 0-14C-9-4-7 6 0 14Z'),
    rasPatas: camino('M-6-4C-16-6-16-16-12-20M6-4C16-6 16-16 12-20'),
    aco: camino('M0 18C16 14 20-6 10-16L0-12L-10-16C-20-6-16 14 0 18Z'),
    acoPlacas: camino('M-12-4Q0 2 12-4M-13 3Q0 10 13 3M-9 10Q0 15 9 10'),
    sem: camino('M-15 0C-15-15 15-15 15 0C15 15-15 15-15 0Z'),
    semPatas: camino('M-10 9q-3 7 1 11M0 11q-2 8 2 12M10 9q3 7-1 11'),
    yo: camino('M0-17C5-8 15 4 17 12L7 11L0 17L-7 11L-17 12C-15 4-5-8 0-17Z'),
    madrePatas: camino('M-14-8Q-34-18-30 4M-15 0Q-38-4-32 20M-12 8Q-30 12-22 32M14-8Q34-18 30 4M15 0Q38-4 32 20M12 8Q30 12 22 32')
  };
  function trazo(c, a, forma) { g.strokeStyle = c; g.lineWidth = a; g.lineCap = 'round'; g.lineJoin = 'round'; if (forma) g.stroke(forma); else g.stroke(); }
  function relleno(c, forma) { g.fillStyle = c; if (forma) g.fill(forma); else g.fill(); }
  function ovalo(x, y, rx, ry, dentro, linea, a = 1) {
    g.beginPath(); g.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), 0, 0, 7);
    if (dentro) relleno(dentro);
    if (linea) trazo(linea, a);
  }
  function texto(s, x, y, c, tam = 14, alinea = 'center') {
    g.fillStyle = c; g.font = tam + 'px "Share Tech Mono", monospace'; g.textAlign = alinea; g.fillText(s, x, y);
  }
  function nave(n, p) {
    const dormida = n.dormida !== null || n.calma === 'sueno', contorno = dormida ? '#8ff0c0' : '#d9b84e';
    g.save(); g.translate(p.x, p.y); g.rotate(p.a + Math.PI / 2); g.scale(1.15, 1.15);
    if (n.tipo === 'huevo') { ovalo(0, 0, 7, 9, '#14392c', '#8ff0c0', 1.6); ovalo(0, 1, 2.5, 3, dormida ? '#4f7a62' : '#ffd166'); }
    else if (n.tipo === 'ras') {
      trazo('#4f7a62', 1.6, FORMA.rasPatas); relleno('#020806', FORMA.ras); trazo(contorno, 1.5, FORMA.ras);
      if (!dormida) ovalo(0, 5, 2.2, 3, '#ffd166');
    } else if (n.tipo === 'aco') {
      relleno('#020806', FORMA.aco); trazo(contorno, 2.6, FORMA.aco); trazo('#4f7a62', 1.4, FORMA.acoPlacas);
      if (!dormida) {
        ovalo(0, -5, 3, 2.2, '#ffd166');
        // escudo en tres partes que la rodean: cada ronroneo le quita una
        for (let i = 0; i < n.escudo; i++) { g.beginPath(); g.arc(0, 0, 27, i * 2.094 - 1.4, i * 2.094 + .2); trazo('#efe6c4', 2.6); }
      }
    } else {
      trazo('#4f7a62', 1.5, FORMA.semPatas); relleno('#020806', FORMA.sem); trazo(contorno, 1.5, FORMA.sem);
      ovalo(-7, 1, 3, 3, '#4f7a62'); ovalo(1, 3, 3.6, 3.6, '#4f7a62'); ovalo(8, 0, 2.6, 2.6, '#4f7a62');
    }
    g.restore();
  }
  function madre(p, dormida) {
    g.save(); g.translate(p.x, p.y); g.rotate(p.a + Math.PI / 2); g.scale(1.9, 1.9);
    trazo('#4f7a62', 2, FORMA.madrePatas); relleno('#020806', FORMA.aco); trazo(dormida ? '#8ff0c0' : '#d9b84e', 1.8, FORMA.aco); trazo('#4f7a62', 1.2, FORMA.acoPlacas);
    if (!dormida) { ovalo(-5, 12, 2.4, 2.4, '#ffd166'); ovalo(5, 12, 2.4, 2.4, '#ffd166'); ovalo(0, -5, 4, 3, '#ffd166'); }
    g.restore();
    // lo que le queda despierto
    for (let i = 0; i < MADRE; i++) {
      const a = i / MADRE * Math.PI * 2 - Math.PI / 2;
      ovalo(p.x + Math.cos(a) * 46, p.y + Math.sin(a) * 46, 3, 3, i < MADRE - e.madre.golpes ? '#ffd166' : '#14392c');
    }
  }
  // Tu gata en su navecita, con su luna alrededor.
  function naveGata(p, t) {
    if (e.gato === null) return;
    const y = p.y + Math.sin(t * 3) * 3, activo = t < e.poderHasta || e.orbita;
    ovalo(p.x, y + 13, 24, 8, '#14392c', '#d9b84e', 1.6);
    if (e.cbs.retrato) g.drawImage(e.cbs.retrato, p.x - 20, y - 24, 40, 40);
    const parte = activo ? (e.orbita ? 1 : Math.min(1, (e.poderHasta - t) / 8)) : e.luna / LUNA;
    if (parte > 0) { g.beginPath(); g.arc(p.x, y - 3, 26, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * parte); trazo(activo ? '#c39bff' : '#ffd166', 2.5); }
    texto(PODERES[e.gato].nombre, p.x, y + 34, activo ? '#c39bff' : '#4f7a62', 10);
  }
  function ovillo(x, y, giro) {
    g.save(); g.translate(x, y); g.rotate(giro);
    ovalo(0, 0, 9, 9, '#08160f', '#ffd166', 1.8);
    g.beginPath(); g.moveTo(-8, -3); g.quadraticCurveTo(0, 3, 8, -4); g.moveTo(-7, 5); g.quadraticCurveTo(1, -3, 5, -8); g.moveTo(-3, 8); g.quadraticCurveTo(4, 3, 9, 2); trazo('#ffd166', 1.3);
    g.restore();
  }

  function pintar() {
    const t = e.t, b = golpeEn(Math.max(0, t)), pulso = t > 0 ? Math.max(0, 1 - (b % 1) * 3) : 0, X = W / 2, Y = cy(), m = margen(t);
    g.fillStyle = '#08160f'; g.fillRect(0, 0, W, H);
    if (t - e.destello < .35) { g.globalAlpha = Math.max(0, .4 * (1 - (t - e.destello) / .35)); g.fillStyle = '#8a3a22'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    for (let i = 0; i < 44; i++) { g.fillStyle = i % 3 ? '#4f7a62' : '#8a6f2e'; g.fillRect((i * 97) % W, (i * 173 + Math.max(0, t) * (6 + i % 3 * 5)) % H, i % 3 ? 1 : 2, i % 3 ? 1 : 2); }
    g.globalAlpha = .45; ovalo(X, Y, R + 46, R + 46, null, '#4f7a62', 1); ovalo(X, Y, R + 92, R + 92, null, '#4f7a62', 1); g.globalAlpha = 1;
    // El aro de la moneda.
    ovalo(X, Y, R + pulso * 2, R + pulso * 2, null, '#d9b84e', t < e.marea ? 8 : 3);
    ovalo(X, Y, R - 10, R - 10, null, '#4f7a62', 1);
    for (let i = 0; i < 8; i++) ovalo(X + Math.cos(i * Math.PI / 4) * R, Y + Math.sin(i * Math.PI / 4) * R, 4.5, 4.5, '#d9b84e');

    const vivas = e.notas.filter(n => visible(n, t));
    // El arco avisa por dónde viene y se enciende cuando es el momento.
    const aviso = (a, llega, viaje, ancho) => {
      const ya = t >= llega - m.antes && t <= llega + m.despues;
      g.globalAlpha = ya ? 1 : Math.max(0, 1 - (llega - t) / viaje) * .55;
      g.beginPath(); g.arc(X, Y, R, a - ancho, a + ancho); trazo(ya ? '#efe6c4' : '#ffd166', ya ? 9 : 5); g.globalAlpha = 1;
    };
    // el huevo de la gata y lo que ella calmó no piden nada
    vivas.forEach(n => { if (!n.calma && !(n.ovillo && e.gato !== null)) aviso(angulo(n), n.t, n.viaje, .24); });
    if (madreViva(t) && e.madre.t - t < 1.2 && e.madre.fantasma !== e.madre.k) aviso(RUTA[e.madre.k % 8] * Math.PI / 4, e.madre.t, 1.2, .38);
    // Presagio: se ve por dónde vienen antes de que asomen.
    if (t < e.presagio) {
      g.setLineDash([3, 6]);
      e.notas.filter(n => !n.hecha && !n.calma && !visible(n, t) && n.t - t < n.viaje + 1.8).forEach(n => {
        g.beginPath(); g.arc(X, Y, R + 20, angulo(n) - .2, angulo(n) + .2); trazo('#c39bff', 4);
      });
      g.setLineDash([]);
    }

    e.ondas.forEach(o => {
      const k = Math.max(0, (t - o.t) / .4);
      g.globalAlpha = Math.max(0, 1 - k);
      for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(X, Y, Math.max(1, 24 + k * (R + 26) - i * 10), o.a - .42, o.a + .42); trazo('#8ff0c0', 4 - i); }
      g.globalAlpha = 1;
    });

    vivas.slice().reverse().forEach(n => {
      const p = lugar(n, t);
      if (n.calma) g.globalAlpha = .35;
      nave(n, p);
      g.globalAlpha = 1;
      if (n.calma === 'sueno') texto('z', p.x + 14, p.y - 12, '#efe6c4', 14);
      if (n.ovillo && e.gato !== null) { g.setLineDash([3, 5]); ovalo(p.x, p.y, 15, 15, null, '#d9b84e', 1.6); g.setLineDash([]); }
    });
    e.notas.forEach(n => { // las dormidas se van flotando
      if (n.dormida === null || t - n.dormida > .8) return;
      const k = Math.max(0, (t - n.dormida) / .8), p = { x: n.pos.x + Math.cos(n.pos.a) * k * 34, y: n.pos.y + Math.sin(n.pos.a) * k * 34, a: n.pos.a + k * .9 };
      g.globalAlpha = 1 - k; nave(n, p); texto('z', p.x + 16, p.y - 14 - k * 10, '#efe6c4', 16); g.globalAlpha = 1;
    });
    const M = e.madre;
    if (M.dormida !== null) { madre(M.pos, true); texto('z z z', M.pos.x + 40, M.pos.y - 36 - (t - M.dormida) * 8, '#efe6c4', 18); }
    else if (madreViva(t)) {
      g.globalAlpha = M.fantasma === M.k ? .35 : 1; madre(lugarMadre(t), false); g.globalAlpha = 1;
    }

    const al = e.alcanzada; // dos anillos de radar donde la encontró la onda
    if (al && t - al.t < .8) for (const atraso of [0, .2]) {
      const k = (t - al.t - atraso) / .6;
      if (k < 0 || k > 1) continue;
      g.globalAlpha = 1 - k; ovalo(al.pos.x, al.pos.y, 20 + k * 70, 20 + k * 70, null, '#8ff0c0', 6 - k * 4); g.globalAlpha = 1;
    }

    if (t - e.bajo < .9) { const k = Math.max(0, (t - e.bajo) / .9); g.globalAlpha = 1 - k; ovalo(X, Y, 30 + k * 330, 30 + k * 330, null, '#8ff0c0', 8 - k * 6); g.globalAlpha = 1; }

    // Tu gata y el ovillo en el aire, con su hebra.
    const gata = lugarGata(t);
    vivas.forEach(n => {
      if (n.lanzado === undefined) return;
      const k = entre((t - n.lanzado) / Math.max(.05, n.t - ALCANZA - n.lanzado), 0, 1), h = lugar(n, t);
      const x = n.desde.x + (h.x - n.desde.x) * k, y = n.desde.y + (h.y - n.desde.y) * k;
      g.setLineDash([4, 4]); g.beginPath(); g.moveTo(gata.x, gata.y); g.lineTo(x, y); trazo('#d9b84e', 1.6); g.setLineDash([]);
      ovillo(x, y, t * 14);
    });
    naveGata(gata, t);

    // El radar de il giro, con su estela.
    if (t < e.giroHasta) {
      for (let i = 0; i < 8; i++) {
        const fin = e.giro - e.sentido * i * .38, ini = fin - e.sentido * .38;
        g.globalAlpha = .32 - i * .037; g.beginPath(); g.moveTo(X, Y); g.arc(X, Y, R + 66, ini, fin, e.sentido < 0); relleno('#8ff0c0');
      }
      g.globalAlpha = 1; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(e.giro) * (R + 66), Y + Math.sin(e.giro) * (R + 66)); trazo('#8ff0c0', 3);
      texto('quedan ' + Math.ceil(e.giroHasta - t) + ' s', X, Y + R + 130, '#8ff0c0', 16);
    }
    // El anillo que carga il giro.
    const llena = e.carga >= CARGA, resto = t < e.giroHasta ? (e.giroHasta - t) / DURA_GIRO : e.carga / CARGA;
    ovalo(X, Y, 31, 31, null, '#24382e', 5);
    if (resto > 0) { g.beginPath(); g.arc(X, Y, 31, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, resto)); trazo(t < e.giroHasta ? '#8ff0c0' : '#ffd166', llena ? 6 + pulso * 3 : 5); }
    if (llena) texto('gira', X, Y - 42, '#ffd166', 14);

    // Tu nave.
    g.save(); g.translate(X, Y); g.rotate(e.giro + Math.PI / 2); g.scale(1.3, 1.3);
    relleno('#14392c', FORMA.yo); trazo('#efe6c4', 1.5, FORMA.yo); ovalo(0, 1, 3, 5, '#efe6c4');
    g.restore();
    if (e.orbita) ovalo(X, Y, 34, 14, null, '#ffd166', 1.6);

    // Latidos, avance y racha; a la derecha quedan la pausa y el radar.
    for (let i = 0; i < VIDAS; i++) {
      const x = 12 + i * 30;
      g.beginPath(); g.moveTo(x, 24); g.lineTo(x + 8, 24); g.lineTo(x + 12, i < e.vidas ? 13 : 24); g.lineTo(x + 17, i < e.vidas ? 33 : 24); g.lineTo(x + 21, 24); g.lineTo(x + 28, 24);
      trazo(i < e.vidas ? '#efe6c4' : '#2f4a3c', 2);
    }
    const avance = b < LLEGA_MADRE ? .8 * b / LLEGA_MADRE : .8 + .2 * M.golpes / MADRE;
    g.fillStyle = '#1d3a2c'; g.fillRect(12, 41, 260, 3);
    g.fillStyle = '#d9b84e'; g.fillRect(12, 41, 260 * avance, 3);
    for (const [carta, pasada] of [[e.palo.punto, e.mitad], [e.palo.punto2, e.tarde]])
      ovalo(12 + 260 * .8 * golpeDeCarta(carta) / LLEGA_MADRE, 42.5, 5, 5, pasada ? '#ffd166' : '#08160f', '#8ff0c0', 1.5);
    texto('racha ' + e.combo, 12, 62, '#ffd166', 13, 'left');
    e.frases.forEach(f => {
      g.globalAlpha = Math.max(0, Math.min(1, (f.dura - (t - f.t)) * 3));
      texto(f.texto, X, f.y, f.color, f.dura > 1 ? 16 : 13); g.globalAlpha = 1;
    });
    const empieza = tiempo(e.desde ? e.desde + (e.desde > MITAD ? -1 : 1) : 5);
    if (t < empieza) {
      const faltan = Math.ceil((empieza - t) / P);
      texto(faltan > 3 ? 'escucha' : String(faltan), X, H * .24, '#ffd166', 34);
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

  // ---------- Dedos: se toca hacia donde viene la nave ----------
  function punta(ev) {
    const r = lienzo.getBoundingClientRect();
    const x = (ev.clientX - r.left) / r.width * W - W / 2, y = (ev.clientY - r.top) / r.height * H - cy();
    return { x, y, a: Math.atan2(y, x), lejos: Math.hypot(x, y) };
  }
  lienzo.addEventListener('pointerdown', ev => {
    if (!e || !corriendo) return;
    ev.preventDefault();
    const p = punta(ev);
    try { lienzo.setPointerCapture(ev.pointerId); } catch {}
    e.dedos.set(ev.pointerId, { ...p, ruido: e.ruido }); // cada dedo se sigue por separado
    if (p.lejos <= 18) return; // sobre tu nave no es un toque, pero desde ahí se puede arrastrar
    if (ahoraMismo() < e.giroHasta) { // durante el giro, tocar apunta el radar
      barrer(p.a, 0);
      if (madreViva(e.t)) tocar(p.a, true); // tus toques a la madre siguen contando
    } else tocar(p.a);
  });
  lienzo.addEventListener('pointermove', ev => {
    const q = e && e.dedos.get(ev.pointerId);
    if (!q || !corriendo) return;
    const p = punta(ev);
    if (ahoraMismo() < e.giroHasta) {
      if (p.lejos < 14) return; // en el centro mismo el ángulo salta solo
      barrer(q.a, vuelta(p.a - q.a));
      q.a = p.a;
    } else if (e.carga >= CARGA && e.madre.dormida === null && Math.hypot(p.x - q.x, p.y - q.y) >= ARRASTRE) {
      // basta arrastrar: el giro parte donde parta el dedo
      const desde = q.lejos > 18 ? q.a : p.a;
      e.ruido = q.ruido; q.a = p.a;
      girar(desde, vuelta(p.a - desde));
    }
  });
  const soltar = ev => { if (e) e.dedos.delete(ev.pointerId); };
  lienzo.addEventListener('pointerup', soltar);
  lienzo.addEventListener('pointercancel', soltar);
  lienzo.addEventListener('contextmenu', ev => ev.preventDefault());
  const TECLAS = { d: 0, c: 1, x: 2, z: 3, a: 4, q: 5, w: 6, e: 7, arrowright: 0, arrowdown: 2, arrowleft: 4, arrowup: 6 };
  addEventListener('keydown', ev => {
    const k = String(ev.key).toLowerCase();
    if (corriendo && k in TECLAS && !ev.repeat) { ev.preventDefault(); tocar(TECLAS[k] * Math.PI / 4); }
  });
  addEventListener('resize', () => { if (e) medir(); });

  return {
    empezar(o) {
      parar();
      e = null;
      const v = o.viaje || {}, etapa = o.etapa || 0, desde = etapa ? Math.round(golpeDeCarta(etapa)) : 0;
      // En el enjambre se entra con más aire, para que la primera nave se vea venir.
      const entrada = desde ? desde - (desde > MITAD ? 6 : 2) : 0;
      e = {
        cbs: o, palo: o.palo, gato: o.gato ?? null, desde, t: tiempo(entrada) - .2, cero: null,
        // primero se completan todas: un huevo necesita saber dónde iba su sembradora
        notas: partitura().map(n => Object.assign(n, { t: tiempo(n.beat), viaje: OLEADAS[oleadaDe(n.beat)].viaje, escudo: ESCUDOS[n.tipo], hecha: false, dormida: null, rebote: null }))
          .filter(n => n.beat >= desde),
        madre: { golpes: 0, k: 0, t: tiempo(LLEGA_MADRE), rebote: null, dormida: null, fantasma: -1 },
        carga: v.carga || 0, giroHasta: -9, ondaPendiente: false, alcanzada: null, barrido: 0, sentido: 1, dedos: new Map(), perdonado: false,
        vidas: VIDAS, combo: 0, mejor: 0, aciertos: 0, inmune: -9, ruido: 0, destello: -9, giro: -Math.PI / 2, ondas: [], frases: [],
        luna: v.luna || 0, revivio: !!v.revivio, avisada: false, orbita: false, poderHasta: -9, marea: -9, presagio: -9, bajo: -9,
        mitad: desde >= golpeDeCarta(o.palo.punto), tarde: desde >= golpeDeCarta(o.palo.punto2), visto: { respiri: null, carta: null, oleada: null }
      };
      medir();
      SONIDO.modo('denari');
      SONIDO.cancion({ cero: () => e && e.cero, tiempo, desde: entrada * 4, pasos: TOPE * 4 });
      if (!desde) susurrar(...o.palo.susurros[0]);
      e.visto.oleada = oleadaDe(Math.max(0, desde));
      informar(); seguir();
    },
    pausar: parar,
    seguir,
    usarLuna() {}, // aquí la gata actúa sola
    disparar() {},
    color() {},
    terminar() { if (!e) return; parar(); e = null; g.clearRect(0, 0, W, H); },
    etapa: () => e ? cartaDe(golpeEn(Math.max(0, e.t))) : 0,
    estado: () => e && { luna: e.luna, revivio: e.revivio, carga: e.carga },
    radar: () => {
      if (!e) return null;
      const falta = Math.max(0, tiempo(LLEGA_MADRE + 28) - Math.max(0, e.t));
      return {
        etapa: cartaDe(golpeEn(Math.max(0, e.t))), segundos: Math.ceil(falta), respiri: Math.ceil(falta / RESPIRO), palo: e.palo,
        estertor: (VIDAS - e.vidas) * 25, latidos: e.vidas, luna: e.luna, llena: LUNA
      };
    },
    // Para las pruebas.
    partitura, tiempo, tocar, lugarGata, RUTA, madreViva: t => !!e && madreViva(t), ahora: () => e
  };
})();
