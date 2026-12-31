// Pantallas, ritual, naves, guardado y compartir. Todo se queda en el celular.
(() => {
  const $ = id => document.getElementById(id);
  const LLAVE = 'estertor.v1';
  const MAX_ECOS = 6, MAX_ALIADAS = 12;
  // Este computador o la red de la casa: ahí se permite saltar etapas para probar.
  const local = /^(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)$/.test(location.hostname);

  // Naves: 'principal', 'eco-…' y 'afelio'. Los avances son de la persona, no de cada nave.
  let datos = { naves: [], activa: null, color: 'visceral', sonido: true, llegadas: 0, punto: 0, viaje: null,
    gato: null, guiado: false, viajes: 0, lejos: null, lumellas: 0, aliadas: [],
    // La Porta Rossa: gatas rescatadas, punto de retorno del palo y quién acompaña.
    rescatadas: 0, puntoPalo: 0, viajePalo: null, gataPalo: null, guiadoDisparo: false,
    puntoCoppe: 0, viajeCoppe: null, guiadoCoppe: false,
    puntoBastoni: 0, viajeBastoni: null, guiadoBastoni: false,
    puntoDenari: 0, viajeDenari: null, guiadoDenari: false,
    // El traje que lleva Fenira.
    traje: 0 };
  // Quien dibuja y juega el viaje en curso: VIAJE, FALO en Bastoni o DENARI.
  let motor = VIAJE;
  try { Object.assign(datos, JSON.parse(localStorage.getItem(LLAVE)) || {}); } catch {}
  const guardar = () => { try { localStorage.setItem(LLAVE, JSON.stringify(datos)); } catch {} };

  // Lo guardado por la versión 0.1: una sola nave y el portal de XIII.
  let soloAfelio = false;
  if (datos.nave !== undefined) {
    if (datos.nave) {
      const id = datos.nave.nombre === AFELIO.nombre ? 'afelio' : 'principal';
      datos.naves = [{ ...datos.nave, id, nacio: null }];
      datos.activa = id;
      soloAfelio = id === 'afelio';
    }
    delete datos.nave;
  }
  if (datos.portal !== undefined) { if (datos.portal) datos.punto = 13; delete datos.portal; }
  if (datos.llegadas > 0 && datos.lejos === null) datos.lejos = 21;

  const activa = () => datos.naves.find(n => n.id === datos.activa) || datos.naves[0] || null;
  const principal = () => datos.naves.find(n => n.id === 'principal');
  const ecos = () => datos.naves.filter(n => n.id.startsWith('eco'));
  const reunidos = () => Math.min(4, datos.llegadas);
  const apodo = n => n.id === 'principal' ? 'nave principal' : n.id === 'afelio' ? 'nave secreta' : 'eco';
  const romano = n => ARCANOS[n][0];
  const reloj2 = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');

  // Ayudas para armar listas.
  function el(etiqueta, clase, texto) {
    const x = document.createElement(etiqueta);
    if (clase) x.className = clase;
    if (texto !== undefined) x.textContent = texto;
    return x;
  }
  function boton(texto, clase, accion) {
    const b = el('button', clase, texto);
    b.onclick = accion;
    return b;
  }
  const dato = (nombre, valor) => {
    const f = el('div', 'dato');
    f.append(el('span', '', nombre), el('span', '', valor));
    return f;
  };

  const pantallas = ['escena', 'historia', 'inicio', 'ritual', 'revelacion', 'zarpe', 'juego', 'pausa', 'radar', 'perdida', 'hogar', 'nave', 'gatos', 'habitat', 'porta', 'rescate', 'aliada', 'vestidor', 'cierre', 'ossario', 'medula', 'cerradura'];
  let enEspera = null; // versión nueva ya descargada
  // El aviso de versión nueva solo aparece en el inicio, para no interrumpir un viaje.
  const pintarNueva = () => $('nueva').hidden = !(enEspera && !$('inicio').hidden);
  function mostrar(...ids) {
    quitarFenira();
    pantallas.forEach(p => $(p).hidden = !ids.includes(p)); pintarNueva();
    if (!ids.includes('escena')) ESCENA.terminar();
    if (!ids.includes('cerradura')) CERRADURA.terminar();
  }

  // ---------- Fenira renace ----------
  let relojFenira, alTerminar = null;
  function quitarFenira() {
    clearTimeout(relojFenira); alTerminar = null;
    $('aparece').hidden = true; $('aparece').replaceChildren();
  }
  // Aparece un instante entre las llamas. Con «despues», se puede adelantar con un toque.
  function renacer(despues) {
    quitarFenira();
    const a = $('aparece');
    a.innerHTML = FENIRA.renacer(traje(), !!despues);
    a.classList.toggle('toca', !!despues);
    a.hidden = false;
    alTerminar = despues || null;
    relojFenira = setTimeout(seguirRenacer, despues ? 1700 : 2400);
  }
  function seguirRenacer() {
    const sigue = alTerminar;
    quitarFenira();
    if (sigue) sigue();
  }
  $('aparece').onclick = seguirRenacer;

  // Las escenas se saltan con un toque.
  $('escena').onclick = () => { SONIDO.iniciar(); ESCENA.tocar(); };
  $('escena').addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); $('escena').click(); } });
  // La frase de Fenira que toca en esta visita.
  const frase = FRASES[Math.floor(Math.random() * FRASES.length)];
  const saludo = () => frase.it.join(' ');
  // Al abrir el juego, el radar muestra los destinos.
  function abrir(alSeguir) {
    mostrar('escena');
    ESCENA.radar({ hueso: activa()?.hueso, pal: PALETAS[datos.color] || PALETAS.visceral, frase }, alSeguir);
  }

  // ---------- La historia ----------
  // Se cuenta la primera vez, una frase con cada latido; después se relee tocando el título.
  let versos = [], verso = 0, desdeVerso = 0, latido = 0, quieta = false, pendienteAviso = '';
  const duraVerso = () => 2.6 + $('his-texto').textContent.length * .05;
  const segundos = () => (performance.now() - desdeVerso) / 1000;

  function historia() {
    versos = [...HISTORIA.map(t => [el('span', '', t)]),
      [el('span', 'oro', frase.it.join('\n')), el('small', '', frase.es.replace(', ', ',\n') + '\n— Fenira')]];
    // Con menos movimiento no avanza sola ni late: se pasa a toques.
    quieta = matchMedia('(prefers-reduced-motion: reduce)').matches;
    SONIDO.modo('menu');
    mostrar('historia');
    verVerso(0);
    cancelAnimationFrame(latido); latir();
  }
  function verVerso(i) {
    verso = i; desdeVerso = performance.now();
    $('his-texto').replaceChildren(...versos[i]);
    $('his-texto').style.opacity = quieta ? 1 : 0;
  }
  const siguienteVerso = () => verso + 1 < versos.length ? verVerso(verso + 1) : finHistoria();

  // La frase aparece, la luz golpea y la línea de pulso la cruza.
  function latir() {
    if ($('historia').hidden) return;
    const k = quieta ? 1 : segundos(), texto = $('his-texto');
    if (!quieta) {
      texto.style.opacity = Math.max(0, Math.min(1, (k - .15) / .9, (duraVerso() - k) / .6));
      texto.style.transform = `scale(${.96 + Math.min(1, k / .9) * .04})`;
    }
    const golpe = quieta ? 0 : Math.max(0, 1 - k / .5) + .5 * Math.pow(Math.max(0, Math.sin(performance.now() / 1000 * 5.2)), 12);
    $('his-luz').style.opacity = Math.min(1, .4 + golpe * .5);
    const x = ((k % 2.4) / 2.4) * 340 - 20;
    $('his-pulso').firstElementChild.setAttribute('points', [[0, 50], [x - 24, 50], [x - 14, 28], [x - 2, 82], [x + 8, 6], [x + 18, 60], [x + 26, 50], [300, 50]].map(p => p.join(',')).join(' '));
    if (!quieta && k > duraVerso()) siguienteVerso();
    latido = requestAnimationFrame(latir);
  }

  function finHistoria() {
    if ($('historia').hidden) return;
    cancelAnimationFrame(latido);
    datos.historiaVista = true; guardar();
    inicio();
    if (pendienteAviso) { aviso(pendienteAviso); pendienteAviso = ''; }
  }
  // Un toque adelanta a la frase siguiente.
  $('historia').onclick = () => { SONIDO.iniciar(); if (quieta || segundos() > .35) siguienteVerso(); };
  $('historia').addEventListener('keydown', ev => { if (ev.target === ev.currentTarget && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); $('historia').click(); } });
  $('his-saltar').onclick = ev => { ev.stopPropagation(); SONIDO.iniciar(); finHistoria(); };
  $('titulo').onclick = () => { SONIDO.iniciar(); historia(); };
  $('titulo').addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); $('titulo').click(); } });

  let relojAviso;
  function aviso(texto) {
    $('aviso').textContent = texto; clearTimeout(relojAviso);
    relojAviso = setTimeout(() => $('aviso').textContent = '', 3200);
  }

  function pintarAjustes() {
    const pal = PALETAS[datos.color] || PALETAS.visceral;
    ['b', 'c1', 'c2', 'c3'].forEach(k => document.documentElement.style.setProperty('--' + k, pal[k]));
    document.querySelector('meta[name="theme-color"]').content = pal.b;
    VIAJE.color(pal);
    SONIDO.activar(datos.sonido);
    const color = pal.nombre.toLowerCase(), sonido = 'sonido: ' + (datos.sonido ? 'sí' : 'no');
    document.querySelectorAll('[data-accion="color"]').forEach(b => rotular(b, 'color: ' + color, color));
    document.querySelectorAll('[data-accion="sonido"]').forEach(b => rotular(b, sonido, sonido));
  }
  // Las vértebras tienen poco espacio: rótulo corto a la vista y el completo para el lector de pantalla.
  function rotular(b, completo, corto) {
    const tx = b.querySelector('.tx');
    if (!tx) return b.textContent = completo;
    tx.textContent = corto; b.setAttribute('aria-label', completo);
  }

  // ---------- Vértebras del inicio ----------
  let relojHueso;
  function asomar(b) {
    clearTimeout(relojHueso);
    document.querySelectorAll('.vertebra.abierta').forEach(x => x.classList.remove('abierta'));
    if (!b) return;
    b.classList.add('abierta');
    relojHueso = setTimeout(() => asomar(null), 3500);
  }
  document.querySelectorAll('.vertebra').forEach(b =>
    b.insertAdjacentHTML('afterbegin', ARTE.vertebra() + '<span class="ic">' + ARTE.simbolo(b.dataset.icono) + '</span>'));
  // El primer toque solo asoma y muestra el nombre; el segundo hace la acción.
  $('huesos').addEventListener('click', ev => {
    const b = ev.target.closest('.vertebra');
    if (!b) return;
    if (!b.classList.contains('abierta')) { ev.stopPropagation(); return asomar(b); }
    asomar(b.dataset.accion ? b : null); // color y sonido quedan a la vista para leer el cambio
  }, true);
  $('inicio').addEventListener('pointerdown', ev => { if (!ev.target.closest('.vertebra')) asomar(null); });

  // ---------- Inicio ----------
  function inicio() {
    tocando = false; motor.terminar(); SONIDO.modo('menu');
    if (pendiente) return verAliada();
    const n = activa();
    $('ini-nave').textContent = n ? 'nave ' + n.nombre : 'una nave viva te espera';
    $('ini-ficha').hidden = !n;
    if (n) $('ini-ficha').innerHTML = `${arcano(n.arcano)}<br>sello ${n.sello}<br>Tornami, Fenira`;
    $('mi-nave').hidden = $('mis-gatos').hidden = !n;
    abrirBloques(false);
    mostrar('inicio');
  }

  // ---------- El sacro y los bloques ----------
  // El hueso es el mismo del ícono de la app.
  function sacro() {
    const h = HUESOS.sacro, ov = (x, y, rx, ry, relleno, linea, ancho) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${relleno}" stroke="${linea}" stroke-width="${ancho}"/>`;
    return `<svg viewBox="2 4 96 94"><path d="${h.d}" fill="var(--c1)" stroke="var(--c3)" stroke-width="2.6" stroke-linejoin="round"/>` +
      h.huecos.map(q => ov(...q, 'var(--b)', 'var(--c3)', 1)).join('') + ov(50, 52, 9, 12, 'none', 'var(--c3)', 1) + ov(50, 52, 4, 6, '#fff3ee', 'none', 0) + '</svg>';
  }
  function vertebraBloque(borde, dibujo) {
    return `<svg viewBox="-42 -26 84 52" aria-hidden="true"><path d="M-22-6Q-38 0-22 8M22-6Q38 0 22 8" fill="none" stroke="${borde}" stroke-width="3" stroke-linecap="round"/>` +
      `<ellipse rx="23" ry="21" fill="var(--c1)" stroke="${borde}" stroke-width="2"/>${dibujo}</svg>`;
  }
  const DIBUJOS = {
    fuego: '<g class="llama"><path d="M0 14C-12 12-13 0-7-7C-6-2-3-1-2-3C-5-9 0-14 5-17C3-9 13-7 12 3C11 11 6 14 0 14Z" fill="#ff8a3d" stroke="#ffd166" stroke-width="1.6"/><path d="M1 12C-4 11-5 5-1 1C0 5 3 4 3 1C7 5 6 11 1 12Z" fill="#ffd166"/></g>',
    viaje: `<g transform="translate(-15 -16) scale(.3)"><path d="${HUESOS.sacro.d}" fill="var(--b)" stroke="var(--c3)" stroke-width="6"/><ellipse cx="50" cy="52" rx="7" ry="10" fill="#fff3ee"/></g>`,
    puerta: '<path d="M-10 13V-4C-10-18 10-18 10-4V13Z" fill="#d42b3c" stroke="#ff5fa8" stroke-width="2"/><circle cx="5" cy="3" r="1.8" fill="#ffd166"/>',
    hueso: '<g stroke="#8a5a5a" fill="#8a5a5a"><path d="M-7 7L7-7" stroke-width="4"/><path d="M-9 6a2.6 2.6 0 1 0 .1 0M-6 9a2.6 2.6 0 1 0 .1 0M9-11a2.6 2.6 0 1 0 .1 0M6-14a2.6 2.6 0 1 0 .1 0" stroke="none"/></g>'
  };
  DIBUJOS.huesoVivo = DIBUJOS.hueso.replaceAll('#8a5a5a', '#e0c2ba');
  function bloque(borde, dibujo, nombre, detalle, accion, cerrado) {
    const b = boton('', 'bloque' + (cerrado ? ' cerrado' : ''), accion);
    b.innerHTML = vertebraBloque(borde, DIBUJOS[dibujo]) + `<span><b>${nombre}</b><small>${detalle}</small></span>`;
    return b;
  }
  function abrirBloques(si) {
    const puerta = !!activa() && reunidos() >= 4, casa = !!activa() && reunidos() >= 1;
    $('inicio').classList.toggle('abierto', si);
    $('bloques').hidden = !si;
    $('des-texto').textContent = si ? 'cerrar' : 'despertar';
    $('despertar').setAttribute('aria-expanded', si);
    asomar(null);
    if (!si) return $('bloques').replaceChildren();
    $('bloques').replaceChildren(
      bloque(osario() ? '#e0c2ba' : '#8a5a5a', osario() ? 'huesoVivo' : 'hueso', 'III · l’ossario', osario() ? 'tres salas' : 'completa los 4 palos',
        () => osario() ? verOssario() : aviso('L’Ossario se abre cuando completes los 4 palos'), !osario()),
      bloque(puerta ? '#ff5fa8' : '#8a5a5a', 'puerta', 'II · la puerta roja', puerta ? '4 palos' : 'junta los 4 gatitos',
        () => puerta ? cruzar() : aviso('La puerta roja espera a los cuatro gatitos'), !puerta),
      bloque(casa ? '#ffd166' : '#8a5a5a', 'fuego', 'Bellisimalandia', casa ? 'Fenira y tus gatas' : 'termina el viaje una vez',
        () => casa ? volverACasa() : aviso('Bellisimalandia se abre cuando termines el viaje'), !casa),
      bloque('var(--c3)', 'viaje', 'I · el viaje', activa() && datos.punto ? 'sigue desde ' + romano(datos.punto) : '22 arcanos', preparar));
  }
  $('des-hueso').innerHTML = sacro();

  // ---------- L'Ossario ----------
  // Se abre con los cuatro palos; la nave secreta entra antes, para probar.
  const osario = () => !!activa() && (datos.rescatadas >= 4 || activa().id === 'afelio');
  const SALAS = [['I · la médula', 'ella despierta', 'gata: te muestra un giro'], ['II · la cerradura', 'abres su tumba', 'gata: te revela un amuleto'],
    ['III · la caza', 'huyes: ya te oyó', 'gata: la detiene un turno']];
  function verOssario() {
    SONIDO.iniciar(); SONIDO.modo('menu');
    $('osa-salas').replaceChildren(...SALAS.map(([nombre, que, gata], i) => {
      // La II se abre al pasar la médula (la nave secreta entra antes, para probar).
      const lista = i === 0 || (i === 1 && (datos.ossario >= 1 || activa().id === 'afelio')), hecha = datos.ossario > i;
      const b = boton('', 'sala' + (lista ? '' : ' cerrada'),
        () => lista ? (i ? verCerradura() : verMedula()) : aviso(i === 1 ? 'Primero pasa la médula' : 'Esta sala se abre pronto'));
      b.append(el('b', '', nombre), el('span', '', lista ? (hecha ? 'superada · jugar de nuevo' : que) : i === 1 ? 'pasa la médula' : 'pronto'), el('small', '', gata));
      return b;
    }));
    mostrar('ossario');
  }
  // La gata que acompaña: la última elegida o, si no hay, la primera que llegó.
  const gataDeSala = () => datos.gataPalo ?? datos.gato ?? (conmigo()[0] ?? null);
  function verMedula() {
    const gata = gataDeSala(), b = $('med-gata');
    $('med-fin').hidden = true; $('med-fin').replaceChildren();
    $('med-texto').textContent = 'gira los huesos y lleva el pulso';
    b.hidden = gata === null; b.disabled = false;
    if (gata !== null) b.innerHTML = ARTE.carita(gata) + '<span>' + FICHAS_GATOS[gata].apodo + ': muestra un giro</span>';
    mostrar('medula');
    MEDULA.empezar($('med-tablero'), {
      ganar() {
        datos.ossario = Math.max(datos.ossario || 0, 1); guardar();
        finMedula('Ella despierta.', 'La cerradura ya está abierta.', 'volver a las salas', verOssario);
      },
      llego() { finMedula('Ella llegó.', 'El tablero vuelve a empezar igual: ya lo conoces un poco más.', 'otra vez', verMedula); }
    });
  }
  function finMedula(titulo, texto, accion, sigue) {
    $('med-gata').hidden = true;
    $('med-texto').textContent = titulo;
    $('med-fin').replaceChildren(el('p', 'nota', texto), boton(accion, 'principal', sigue));
    $('med-fin').hidden = false;
  }
  $('med-gata').onclick = () => { if (MEDULA.dica()) $('med-gata').disabled = true; };
  $('med-volver').onclick = verOssario;
  function verCerradura() {
    const gata = gataDeSala(), b = $('cer-gata');
    $('cer-fin').hidden = true; $('cer-fin').replaceChildren();
    $('cer-texto').textContent = 'adivina el orden y abre la tumba';
    b.hidden = gata === null; b.disabled = false;
    if (gata !== null) b.innerHTML = ARTE.carita(gata) + '<span>' + FICHAS_GATOS[gata].apodo + ': revela un amuleto</span>';
    mostrar('cerradura');
    CERRADURA.empezar($('cer-tablero'), {
      ganar() {
        datos.ossario = Math.max(datos.ossario || 0, 2); guardar();
        finCerradura('La tumba se abre.', 'La caza se abre pronto.', 'volver a las salas', verOssario);
      },
      despierta() { finCerradura('Ella despierta.', 'Arriba quedó el orden que era. La próxima vez cambia.', 'otra vez', verCerradura); }
    });
  }
  function finCerradura(titulo, texto, accion, sigue) {
    $('cer-gata').hidden = true;
    $('cer-texto').textContent = titulo;
    $('cer-fin').replaceChildren(el('p', 'nota', texto), boton(accion, 'principal', sigue));
    $('cer-fin').hidden = false;
  }
  $('cer-gata').onclick = () => { if (CERRADURA.revelar()) $('cer-gata').disabled = true; };
  $('cer-volver').onclick = verOssario;
  // Tocar fuera de la columna la guarda.
  $('inicio').addEventListener('click', ev => { if (!$('bloques').hidden && !ev.target.closest('#pie')) abrirBloques(false); });

  // ---------- Ritual ----------
  let respuestas = [], huella = [], cargado = 0, marca = 0, tocando = false;
  let destino = 'principal', regreso = inicio, previa = null;
  const trazo = $('trazo'), tg = trazo.getContext('2d');

  function ritual(tipo, volverA = inicio) {
    destino = tipo; regreso = volverA; respuestas = [];
    $('preguntas').hidden = false; $('huella').hidden = true;
    preguntar();
    mostrar('ritual');
  }
  function preguntar() {
    const q = RITUAL[respuestas.length];
    $('pregunta').textContent = q.p;
    $('respuestas').replaceChildren(...q.r.map((texto, i) => boton(texto, '', () => {
      respuestas.push(i);
      if (respuestas.length < RITUAL.length) preguntar();
      else {
        $('preguntas').hidden = true; $('huella').hidden = false;
        huella = []; cargado = 0; tocando = false; $('carga').style.width = '0';
        tg.clearRect(0, 0, trazo.width, trazo.height);
      }
    })));
  }

  function punto(ev) {
    const r = trazo.getBoundingClientRect();
    return [(ev.clientX - r.left) * trazo.width / r.width, (ev.clientY - r.top) * trazo.height / r.height];
  }
  function brotar(x, y) {
    // La huella crece como una vértebra con costillas, en espejo.
    const pal = PALETAS[datos.color] || PALETAS.visceral;
    const largo = 14 + (huella.length % 7) * 5;
    [x, trazo.width - x].forEach((px, i) => {
      const d = i ? -1 : 1;
      tg.beginPath(); tg.moveTo(px, y); tg.quadraticCurveTo(px - d * largo, y - 10, px - d * largo * 1.3, y + 12);
      tg.strokeStyle = pal.c2; tg.lineWidth = 2; tg.stroke();
      tg.beginPath(); tg.ellipse(px, y, 5, 3.4, 0, 0, 7);
      tg.fillStyle = pal.c1; tg.fill(); tg.strokeStyle = pal.c3; tg.lineWidth = .8; tg.stroke();
    });
  }
  function cargar(ahora) {
    if (!tocando) return;
    cargado += Math.min(60, ahora - marca); marca = ahora;
    $('carga').style.width = Math.min(100, cargado / 30) + '%';
    if (cargado >= 3000) {
      tocando = false;
      const id = destino === 'principal' ? 'principal' : 'eco-' + Date.now();
      const n = { ...bautizar(respuestas, huella, Date.now()), id, nacio: Date.now() };
      datos.naves = [...datos.naves.filter(x => x.id !== id), n];
      previa = datos.activa;
      datos.activa = id; guardar();
      revelar();
    } else requestAnimationFrame(cargar);
  }
  trazo.addEventListener('pointerdown', ev => {
    tocando = true; marca = performance.now();
    try { trazo.setPointerCapture(ev.pointerId); } catch {}
    const p = punto(ev); huella.push(p); brotar(...p);
    requestAnimationFrame(cargar);
  });
  trazo.addEventListener('pointermove', ev => {
    if (!tocando) return;
    const p = punto(ev), u = huella[huella.length - 1];
    if (!u || Math.hypot(p[0] - u[0], p[1] - u[1]) > 9) { huella.push(p); brotar(...p); }
  });
  ['pointerup', 'pointercancel'].forEach(t => trazo.addEventListener(t, () => tocando = false));

  function revelar() {
    const n = activa();
    $('rev-tipo').textContent = n.id === 'principal' ? 'tu nave' : 'un eco despertó';
    $('rev-nombre').textContent = n.nombre;
    $('rev-hueso').innerHTML = ARTE.nave(n.hueso);
    $('rev-ficha').innerHTML = `${arcano(n.arcano)}<br>sello ${n.sello}<br>hueso: ${HUESOS[n.hueso].nombre}`;
    $('rev-soltar').hidden = !n.id.startsWith('eco'); // la nave principal no se borra
    SONIDO.efecto('fenix');
    mostrar('revelacion');
  }
  // Si se arrepiente del eco, se suelta y vuelve la nave que llevaba.
  $('rev-soltar').onclick = () => {
    datos.naves = datos.naves.filter(x => x.id !== datos.activa);
    datos.activa = previa; guardar(); regreso();
  };
  $('rev-volver').onclick = () => regreso();

  // ---------- Antes de zarpar ----------
  // Si hay gatos o un punto de retorno, primero se elige.
  function preparar() {
    if (!activa()) return ritual('principal');
    if (reunidos() || datos.punto) zarpe(); else zarpar();
  }
  // Todas las que ya llegaron: las del bloque 1 y las rescatadas tras la puerta.
  const conmigo = () => [...Array(reunidos()).keys(), ...[4, 5, 6, 7].slice(0, datos.rescatadas)];

  // Una fila de caritas; abajo, solo el poder de la elegida.
  // clave: la gata que más ayuda en este viaje. No se anuncia: solo brilla.
  function compania(cuales, elegido, alElegir, donde, clave) {
    if (!cuales.length) return $('zar-gatos').replaceChildren();
    const fila = el('div', cuales.length > 6 ? 'caritas muchas' : 'caritas'); // con siete u ocho, de a cuatro
    fila.append(...cuales.map(i => {
      const b = boton('', i === clave ? 'carita brilla' : 'carita', () => alElegir(i));
      b.setAttribute('aria-pressed', elegido === i);
      const dibujo = el('span'); dibujo.innerHTML = ARTE.carita(i);
      b.append(dibujo, FICHAS_GATOS[i].apodo);
      return b;
    }));
    const ficha = el('div', 'poder');
    ficha.append(el('b', '', FICHAS_GATOS[elegido].apodo), el('span', '', ARTE.gatos[elegido].nombre),
      el('em', '', PODERES[elegido].nombre + ': ' + poderEn(elegido, donde)));
    $('zar-gatos').replaceChildren(fila, ficha);
  }
  function zarpe() {
    const k = reunidos(), cuales = conmigo();
    if (k && !cuales.includes(datos.gato)) datos.gato = k - 1;
    $('zar-titulo').textContent = k ? '¿Quién te acompaña?' : 'La nave recuerda.';
    compania(cuales, datos.gato, i => { datos.gato = i; guardar(); zarpe(); }, 'viaje');
    $('zar-ir').textContent = datos.punto ? 'zarpar desde ' + romano(datos.punto) : 'zarpar';
    $('zar-cero').textContent = 'empezar desde 0';
    $('zar-cero').hidden = !datos.punto;
    $('zar-ir').onclick = () => { SONIDO.iniciar(); zarpar(); };
    $('zar-cero').onclick = () => { datos.punto = 0; SONIDO.iniciar(); zarpar(); };
    mostrar('zarpe');
  }

  // ---------- La Porta Rossa ----------
  // Al cruzar, la nave entra por la puerta roja.
  function cruzar() {
    if (!activa() || reunidos() < 4) return inicio();
    mostrar('escena');
    SONIDO.iniciar(); SONIDO.efecto('punto');
    ESCENA.puerta({ hueso: activa().hueso }, () => { porta(); $('porta').classList.add('llegando'); });
  }
  $('porta').addEventListener('animationend', ev => ev.currentTarget.classList.remove('llegando'));
  const SIGNOS = {
    spade: '<path d="M0-26V12M-10 12h20M0 12v12"/>',
    coppe: '<path d="M-18-24h36C18-4 8 4 0 4S-18-4-18-24ZM0 4v18M-12 24h24"/>',
    bastoni: '<path d="M-10 24L8-24M0-2q-10-4-14-14M2-8q12 0 16-10"/>',
    denari: '<circle r="24"/><circle r="13"/><path d="M0-8Q0 0 8 0Q0 0 0 8Q0 0-8 0Q0 0 0-8Z"/>'
  };
  // Cada palo guarda su propio punto de retorno; Spade conserva los nombres de antes.
  const CAMPOS = { spade: ['puntoPalo', 'viajePalo', 'guiadoDisparo'], coppe: ['puntoCoppe', 'viajeCoppe', 'guiadoCoppe'],
    bastoni: ['puntoBastoni', 'viajeBastoni', 'guiadoBastoni'], denari: ['puntoDenari', 'viajeDenari', 'guiadoDenari'] };
  // Dónde se guarda el fuego en cada palo: casi siempre en el Fante.
  const puntoDe = p => p.punto || CARTA_PUNTO;
  const nombrePunto = p => CARTAS[puntoDe(p)];
  // El siguiente fuego por delante; Denari tiene dos.
  const puntoQueViene = (p, etapa) => [puntoDe(p), p.punto2].find(x => x && x > etapa) || 0;
  let palo = PALOS[0];
  // Van en orden: cada gata que traes abre la puerta siguiente.
  const abierto = (p, i) => !!CAMPOS[p.id] && datos.rescatadas >= i;
  function porta() {
    if (reunidos() < 4) return inicio();
    SONIDO.modo('hogar');
    $('por-palos').replaceChildren(...PALOS.map((p, i) => {
      const c = abierto(p, i) ? boton('', 'palo', () => zarpePalo(p)) : el('div', 'palo');
      c.style.setProperty('--palo', p.color);
      c.innerHTML = `<svg viewBox="-30 -30 60 60" aria-hidden="true" fill="none" stroke="${p.color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${SIGNOS[p.id]}</svg>`;
      c.append(el('b', '', p.nombre), el('small', '', p.es + ' · ♪ ' + p.melodia),
        el('small', '', !CAMPOS[p.id] ? 'llega pronto' : !abierto(p, i) ? 'primero trae a ' + PALOS[i - 1].gata
          : datos.rescatadas > i ? p.gata + ' ya está en casa' : 'del As al Re · entrar'));
      return c;
    }));
    $('por-cierre').hidden = datos.rescatadas < 4;
    mostrar('porta');
  }

  function zarpePalo(p) {
    palo = p;
    const [kp] = CAMPOS[p.id];
    const cuales = conmigo();
    if (!cuales.includes(datos.gataPalo)) datos.gataPalo = cuales.includes(datos.gato) ? datos.gato : 3;
    $('zar-titulo').textContent = p.nombre + ' · ¿quién ronronea contigo?';
    compania(cuales, datos.gataPalo, i => { datos.gataPalo = i; guardar(); zarpePalo(p); }, p.id, p.clave);
    if (p.reglas) $('zar-gatos').append(el('p', 'nota', p.reglas));
    $('zar-ir').textContent = datos[kp] ? 'entrar desde el ' + CARTAS[datos[kp]] : 'entrar a ' + p.nombre;
    $('zar-cero').textContent = 'empezar desde el As';
    $('zar-cero').hidden = !datos[kp];
    $('zar-ir').onclick = () => { SONIDO.iniciar(); zarparPalo(); };
    $('zar-cero').onclick = () => { datos[kp] = 0; SONIDO.iniciar(); zarparPalo(); };
    mostrar('zarpe');
  }

  function zarparPalo() {
    const n = activa(), [kp, kv, kg] = CAMPOS[palo.id];
    const prueba = local ? Math.min(CARTAS.length - 1, Number(new URLSearchParams(location.search).get('etapa')) || 0) : 0;
    if (!datos[kp]) datos[kv] = null;
    mostrar('juego');
    PALOS.forEach(p => $('juego').classList.toggle(p.id, p === palo));
    aBordo = datos.gataPalo;
    motor.terminar(); motor = palo.id === 'bastoni' ? FALO : palo.id === 'denari' ? DENARI : VIAJE;
    $('btn-onda').hidden = palo.id !== 'spade'; // el ronroneo que se dispara es de Spade
    $('btn-onda').dataset.cargas = 2;
    $('btn-luna').hidden = motor !== VIAJE; // en Bastoni y Denari la gata actúa sola
    $('susurro').style.opacity = 0;
    motor.empezar({
      palo, hueso: n.hueso, nombre: n.nombre,
      etapa: prueba || datos[kp],
      gato: datos.gataPalo, gatos: 4, retrato: retrato(datos.gataPalo),
      viaje: datos[kv],
      guiar: !datos[kg],
      alEtapa: c => $('etapa').textContent = carta(c, palo),
      alRespiro: r => $('respiri').textContent = r + ' respiri a ' + palo.gata,
      alLuna: pintarLuna,
      alCargas: c => $('btn-onda').dataset.cargas = c,
      susurro,
      punto: p => { datos[kp] = p; datos[kv] = motor.estado(); guardar(); },
      lumella: () => datos.lumellas++,
      guiaLista: () => { datos[kg] = true; guardar(); },
      llegada: rescate,
      caida: caidaPalo
    });
    datos[kv] = motor.estado();
    guardar();
  }

  function caidaPalo(n) {
    const [kp, kv] = CAMPOS[palo.id];
    datos[kv] = datos[kp] ? motor.estado() : null;
    guardar();
    SONIDO.modo('menu'); SONIDO.efecto('fenix');
    $('per-fenix').innerHTML = ARTE.fenix(activa().hueso);
    $('per-etapa').textContent = 'caíste en ' + carta(n, palo);
    $('per-punto').textContent = datos[kp] ? 'último punto: ' + carta(datos[kp], palo) : 'el punto de retorno está en el ' + carta(puntoDe(palo), palo);
    $('renacer').textContent = datos[kp] ? 'renacer en el ' + CARTAS[datos[kp]] : 'volver a empezar';
    $('desde-cero').hidden = !datos[kp];
    $('renacer').onclick = () => { SONIDO.iniciar(); if (!datos[kp]) return zarparPalo(); SONIDO.efecto('fenix'); renacer(zarparPalo); };
    $('desde-cero').onclick = () => { datos[kp] = 0; SONIDO.iniciar(); zarparPalo(); };
    motor.terminar();
    mostrar('perdida');
  }

  function rescate() {
    const k = PALOS.indexOf(palo), gata = 4 + k, [kp, kv] = CAMPOS[palo.id];
    const nueva = datos.rescatadas <= k;
    datos.rescatadas = Math.max(k + 1, datos.rescatadas); datos[kp] = 0; datos[kv] = null;
    if (nueva) datos.gataPalo = gata; // la recién llegada quiere acompañar
    guardar();
    SONIDO.modo('hogar'); SONIDO.efecto('ronroneo');
    $('res-nombre').textContent = palo.gata;
    $('res-escena').innerHTML = ARTE.habitat(gata, 0);
    $('res-historia').textContent = FICHAS_GATOS[gata].historia;
    $('res-poder').textContent = PODERES[gata].nombre + ': ' + PODERES[gata].texto;
    const sigue = PALOS[k + 1];
    $('res-cierre').hidden = datos.rescatadas < 4;
    $('res-siguiente').textContent = !sigue ? 'Las cuatro gatas de la puerta roja ya están en casa.'
      : 'La puerta de ' + sigue.nombre + (CAMPOS[sigue.id] ? ' ya está abierta.' : ' se abre pronto.');
    motor.terminar();
    mostrar('rescate');
  }

  // ---------- Viaje ----------
  let apagar;
  function susurro(italiano, espanol) {
    const s = $('susurro');
    s.querySelector('span').textContent = italiano;
    s.querySelector('small').textContent = espanol;
    s.style.opacity = 1; clearTimeout(apagar);
    apagar = setTimeout(() => s.style.opacity = 0, 2600);
  }

  let aBordo = null; // la gata que va en este viaje

  // La luna pasa de nueva a llena; llena, asoma tu gata con el nombre de su poder.
  function pintarLuna(fase, despierta) {
    const r = 15, p = Math.min(1, fase / 8);
    const b = $('btn-luna');
    b.innerHTML = `<svg viewBox="-18 -18 36 36" aria-hidden="true"><circle r="${r}" fill="none" stroke="currentColor" stroke-width="1.6"/>` +
      `<path d="M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${r * Math.abs(1 - 2 * p)} ${r} 0 0 ${p < .5 ? 0 : 1} 0 ${-r}Z" fill="currentColor"/></svg>`;
    b.classList.toggle('dormida', !despierta);
    b.classList.toggle('llena', p >= 1);
    const lista = despierta && p >= 1 && aBordo !== null;
    b.classList.toggle('lista', lista);
    if (lista) b.innerHTML = ARTE.carita(aBordo) + '<small>' + PODERES[aBordo].nombre + '</small>';
    b.setAttribute('aria-label', !despierta ? 'Luna dormida' : p >= 1 ? 'Luna llena: tocar' : 'Luna ' + fase + ' de 8');
  }

  // El dibujo de cada gato se prepara una sola vez para pintarlo durante el vuelo.
  const retratos = [];
  function retrato(i) {
    if (retratos[i]) return retratos[i];
    const hoja = retratos[i] = document.createElement('canvas');
    hoja.width = hoja.height = 240;
    const imagen = new Image();
    imagen.onload = () => hoja.getContext('2d').drawImage(imagen, 0, 0, 240, 240);
    imagen.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
      ARTE.carita(i).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" '));
    return hoja;
  }

  function zarpar() {
    const n = activa();
    if (!n) return ritual('principal');
    // En el computador se puede saltar a una etapa con ?etapa=20 para probar.
    const prueba = local ? Number(new URLSearchParams(location.search).get('etapa')) || 0 : 0;
    if (!datos.punto) datos.viaje = null; // desde el comienzo es otro viaje
    if (!datos.viaje) datos.viajes++;
    mostrar('juego');
    PALOS.forEach(p => $('juego').classList.remove(p.id));
    aBordo = reunidos() ? datos.gato : null;
    motor.terminar(); motor = VIAJE;
    $('btn-onda').hidden = true;
    $('btn-luna').hidden = false;
    $('susurro').style.opacity = 0;
    VIAJE.empezar({
      hueso: n.hueso, nombre: n.nombre,
      etapa: prueba || datos.punto,
      gato: reunidos() ? datos.gato : null,
      gatos: reunidos(),
      retrato: reunidos() && datos.gato !== null ? retrato(datos.gato) : null,
      viaje: datos.viaje,
      guiar: !datos.guiado,
      alEtapa: e => { $('etapa').textContent = arcano(e); datos.lejos = Math.max(datos.lejos ?? 0, e); },
      alRespiro: r => $('respiri').textContent = r + ' respiri a casa',
      alArrullo: (a, meta) => $('respiri').textContent = 'arrúllala · ' + a + ' de ' + meta,
      alLuna: pintarLuna,
      susurro,
      punto: p => { datos.punto = p; datos.viaje = VIAJE.estado(); guardar(); },
      lumella: () => datos.lumellas++,
      guiaLista: () => { datos.guiado = true; guardar(); },
      renace: () => renacer(),
      llegada,
      caida
    });
    datos.viaje = VIAJE.estado();
    guardar();
  }

  function caida(etapa) {
    datos.viaje = datos.punto ? VIAJE.estado() : null;
    guardar();
    SONIDO.modo('menu'); SONIDO.efecto('fenix');
    $('per-fenix').innerHTML = ARTE.fenix(activa().hueso);
    $('per-etapa').textContent = 'caíste en ' + arcano(etapa);
    $('per-punto').textContent = datos.punto ? 'último punto: ' + arcano(datos.punto) : 'el primer punto de retorno está en ' + arcano(PUNTOS[0]);
    $('renacer').textContent = datos.punto ? 'renacer en ' + romano(datos.punto) : 'volver a empezar';
    $('desde-cero').hidden = !datos.punto;
    $('renacer').onclick = () => { SONIDO.iniciar(); if (!datos.punto) return zarpar(); SONIDO.efecto('fenix'); renacer(zarpar); };
    $('desde-cero').onclick = () => { datos.punto = 0; SONIDO.iniciar(); zarpar(); };
    VIAJE.terminar();
    mostrar('perdida');
  }

  function llegada() {
    datos.llegadas++; datos.punto = 0; datos.viaje = null; datos.lejos = 21;
    const k = reunidos(), nuevo = datos.llegadas <= 4;
    if (nuevo) datos.gato = k - 1; // el recién llegado quiere acompañar
    guardar();
    SONIDO.modo('hogar');
    recienLlegado = nuevo ? k - 1 : -1;
    pintarJardin();
    VIAJE.terminar();
    abrirHogar(nuevo ? 'Llegó ' + FICHAS_GATOS[k - 1].apodo + ', ' + ARTE.gatos[k - 1].nombre + ' (' + k + ' de 4).' : 'Los cuatro gatos te esperaban.');
  }

  // Lo que se lee bajo el jardín, se llegue volando o desde el inicio.
  function abrirHogar(noticia) {
    const k = reunidos();
    $('hog-texto').textContent = activa().nombre + ', estás en casa. ' + noticia;
    $('hog-frase').textContent = '«' + saludo() + '» — Fenira';
    $('hog-puerta').hidden = k < 4;
    $('hog-espera').hidden = k >= 4;
    mostrar('hogar');
  }
  // Quien ya llegó una vez puede volver sin repetir el viaje.
  function volverACasa() {
    SONIDO.iniciar(); SONIDO.modo('hogar');
    recienLlegado = -1;
    pintarJardin();
    const k = reunidos();
    abrirHogar(k >= 4 ? 'Los cuatro gatos te esperaban.' : 'Van ' + k + ' de 4 gatitos en casa.');
  }

  // ---------- Fenira: su jardín, sus trajes y el cierre ----------
  let recienLlegado = -1;
  // Cuáles puede ponerse: el primero siempre; el corsé con las ocho gatas; el tercero espera a L'Ossario.
  const ganado = n => n === 0 || (n === 1 && datos.rescatadas >= 4);
  const traje = () => ganado(datos.traje) ? datos.traje : 0;
  function pintarJardin() {
    $('hog-carta').innerHTML = JARDIN({ hueso: activa().hueso, cuantos: Math.max(1, reunidos()), rescatadas: datos.rescatadas,
      nuevo: recienLlegado, fenira: FENIRA.enJardin(traje()) });
  }
  let deEspaldas = false;
  function verVestidor() {
    SONIDO.modo('hogar');
    $('ves-figura').innerHTML = FENIRA.entera(traje(), deEspaldas);
    $('ves-espalda').textContent = deEspaldas ? 'ver de frente' : 'ver de espaldas';
    $('ves-trajes').replaceChildren(...FENIRA.trajes.map((t, n) => {
      const si = ganado(n), b = boton('', 'traje' + (si ? '' : ' cerrado'), () => {
        if (!si) return aviso(t.falta);
        datos.traje = n; guardar(); SONIDO.iniciar(); SONIDO.efecto('ronroneo'); verVestidor();
      });
      b.setAttribute('aria-pressed', si && n === traje());
      const cara = el('span'); cara.innerHTML = FENIRA.busto(n);
      if (!si) cara.insertAdjacentHTML('beforeend', '<svg class="candado" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="#ffd166" stroke-width="2.4"/><rect x="4" y="10" width="16" height="12" rx="3" fill="#ffd166"/></svg>');
      b.append(cara, el('b', '', t.nombre), el('small', '', si ? (n === traje() ? 'puesto' : 'poner') : t.gana));
      return b;
    }));
    mostrar('vestidor');
  }
  $('ves-espalda').onclick = () => { deEspaldas = !deEspaldas; verVestidor(); };
  $('ves-volver').onclick = () => { pintarJardin(); mostrar('hogar'); };
  $('hog-vestidor').onclick = () => { deEspaldas = false; verVestidor(); };

  // El cierre se ve cuando las cuatro gatas de la puerta roja ya están en casa.
  let trasCierre = porta;
  let relojCierre = 0;
  function verCierre(volverA) {
    trasCierre = volverA;
    const cuadro = FENIRA.caminata($('cie-escena'), traje());
    SONIDO.modo('hogar'); SONIDO.efecto('fenix');
    mostrar('cierre');
    cancelAnimationFrame(relojCierre);
    const cero = performance.now();
    const paso = ahora => { if (!$('cierre').hidden && !cuadro(Math.max(0, ahora - cero) / 1000)) relojCierre = requestAnimationFrame(paso); };
    cuadro(0); relojCierre = requestAnimationFrame(paso);
  }
  $('cie-seguir').onclick = () => trasCierre();
  $('res-cierre').onclick = () => verCierre(porta);
  $('por-cierre').onclick = () => verCierre(porta);

  // ---------- Pausa y radar ----------
  const detenido = () => !$('pausa').hidden || !$('radar').hidden;
  function detener() {
    if ($('juego').hidden || detenido()) return false;
    motor.pausar(); SONIDO.pausar(); guardar(); // Android puede cerrar la app en segundo plano
    return true;
  }
  function pausar() {
    if (!detener()) return;
    $('pau-hueso').innerHTML = ARTE.nave(activa().hueso);
    mostrar('juego', 'pausa');
  }
  function continuar() { mostrar('juego'); SONIDO.iniciar(); motor.seguir(); }

  function dibujoRadar(r) {
    let s = '<g fill="none" stroke="var(--c1)" stroke-width="1.4"><circle cx="80" cy="80" r="74"/><circle cx="80" cy="80" r="50"/><circle cx="80" cy="80" r="26"/><path d="M80 6v148M6 80h148"/></g>';
    const barrido = 'style="transform-origin:80px 80px"';
    s += `<path class="barrido" ${barrido} d="M80 80L132 28" stroke="var(--c2)" stroke-width="1.5"/>`;
    s += `<circle cx="80" cy="14" r="6" fill="#ff5fa8"/><text x="90" y="17" fill="#ff5fa8">${r.palo ? r.palo.gata : 'casa'}</text>`;
    const p = r.palo ? puntoQueViene(r.palo, r.etapa) : PUNTOS.find(x => x > r.etapa);
    if (p) {
      const y = 80 - 66 * (p - r.etapa) / ((r.palo ? CARTAS.length : 21) - r.etapa);
      s += `<path d="M80 ${y - 6}l5 6-5 6-5-6z" fill="#ffd166"/><text x="90" y="${y + 4}" fill="#ffd166">${r.palo ? CARTAS[p] : romano(p)}</text>`;
    }
    datos.aliadas.slice(0, 6).forEach((a, i) => {
      const [x, y] = [[34, 52], [128, 92], [30, 104], [122, 50], [52, 34], [108, 122]][i];
      s += `<circle cx="${x}" cy="${y}" r="3" fill="#4fe0d0"/><text x="${x}" y="${y - 5}" text-anchor="middle" fill="#4fe0d0" style="font-size:9px">${a.nombre}</text>`;
    });
    s += '<circle cx="80" cy="80" r="5" fill="#fff3ee"/>';
    const lejos = 62 - r.estertor * .48; // mientras más Estertor, más cerca
    s += `<ellipse class="pulso" cx="80" cy="${80 + lejos}" rx="${12 + r.estertor * .14}" ry="8" fill="var(--c2)"/><text x="80" y="160" text-anchor="middle" fill="var(--c3)">Estertor</text>`;
    return `<svg viewBox="0 0 160 164" role="img" aria-label="Radar de la nave">${s}</svg>`;
  }

  function radar() {
    if (!detener()) return;
    const r = motor.radar(), n = activa(), k = reunidos();
    const sigue = PUNTOS.find(x => x > r.etapa);
    const proximo = r.palo ? (puntoQueViene(r.palo, r.etapa) ? carta(puntoQueViene(r.palo, r.etapa), r.palo) : r.palo.gata) : sigue ? arcano(sigue) : 'Bellisimalandia';
    const gata = r.palo ? datos.gataPalo : datos.gato;
    $('rad-titulo').textContent = 'radar de ' + n.nombre;
    $('rad-dibujo').innerHTML = dibujoRadar(r);
    $('rad-datos').replaceChildren(
      dato(r.palo ? 'hasta ' + r.palo.gata : 'a casa', r.respiri + ' respiri'),
      dato('tiempo', r.segundos === null ? 'sin reloj: a tu ritmo' : reloj2(r.segundos)),
      dato('próximo punto', proximo),
      dato('latidos', r.latidos + ' de 4'),
      dato('luna', k ? r.luna + ' de ' + r.llena : 'dormida'),
      dato('a bordo', k && gata !== null ? ARTE.gatos[gata].nombre : 'nadie aún'),
      dato('naves aliadas', datos.aliadas.length ? datos.aliadas.map(a => a.nombre).join(', ') : 'sin señal')
    );
    mostrar('radar');
  }

  // ---------- Mi nave ----------
  function tarjeta(n) {
    const c = el('div', 'ficha tarjeta');
    const dibujo = el('div', 'hueso'); dibujo.innerHTML = ARTE.nave(n.hueso);
    c.append(el('small', '', apodo(n)), dibujo, el('b', '', n.nombre),
      dato('arcano', arcano(n.arcano)), dato('sello', n.sello), dato('hueso', HUESOS[n.hueso].nombre),
      dato('nació', n.nacio ? new Date(n.nacio).toLocaleDateString('es-CL') : 'sin registro'));
    return c;
  }
  function elegirNave(n) { datos.activa = n.id; guardar(); verNave(); aviso('Viajas con ' + n.nombre + '.'); }

  // Una fila: el nombre elige la nave; soltar pide confirmación.
  function fila(n, detalle, alElegir, alSoltar, palabra) {
    const f = el('div', 'fila-nave');
    const nombre = boton(n.nombre, 'elige', alElegir || null);
    nombre.append(el('small', '', detalle));
    f.append(nombre);
    if (alSoltar) {
      const soltar = boton(palabra, 'chico', () => {
        soltar.replaceWith(
          boton('sí, ' + palabra, 'chico peligro', alSoltar),
          boton('no', 'chico', verNave));
      });
      f.append(soltar);
    }
    return f;
  }

  function verNave() {
    const n = activa();
    if (!n) return inicio();
    const cuerpo = [tarjeta(n)];
    const historia = el('div', 'ficha tarjeta');
    historia.append(el('small', '', 'tu historia'),
      dato('viajes', datos.viajes), dato('llegadas', datos.llegadas),
      dato('lo más lejos', datos.lejos === null ? 'sin registro' : arcano(datos.lejos)),
      dato('Lumellas', datos.lumellas), dato('gatos', reunidos() + ' de 4'));
    if (reunidos() >= 4) historia.append(dato('rescatadas tras la puerta', datos.rescatadas + ' de 4'));
    cuerpo.push(historia);

    const otras = datos.naves.filter(x => x.id === 'principal' || x.id === 'afelio').filter(x => x.id !== n.id);
    otras.forEach(x => cuerpo.push(fila(x, apodo(x) + ' · tocar para viajar', () => elegirNave(x))));

    if (!principal()) cuerpo.push(boton('crear mi nave principal', 'principal', () => ritual('principal', verNave)));
    else {
      cuerpo.push(el('p', 'sub', 'ecos ' + ecos().length + ' de ' + MAX_ECOS));
      ecos().forEach(x => cuerpo.push(fila(x, x.id === n.id ? 'a bordo' : 'tocar para viajar', () => elegirNave(x), () => {
        datos.naves = datos.naves.filter(y => y.id !== x.id);
        if (datos.activa === x.id) datos.activa = 'principal';
        guardar(); verNave();
      }, 'soltar')));
      cuerpo.push(boton('despertar un eco', '', () => {
        if (ecos().length >= MAX_ECOS) return aviso('Ya tienes ' + MAX_ECOS + ' ecos: suelta uno primero.');
        ritual('eco', verNave);
      }));
    }

    cuerpo.push(el('p', 'sub', 'naves aliadas'));
    if (!datos.aliadas.length) cuerpo.push(el('p', 'nota', 'Cuando alguien te comparta su nave y abras el enlace, aparecerá aquí y en tu radar.'));
    datos.aliadas.forEach((a, i) => cuerpo.push(fila(a, arcano(a.arcano) + ' · sello ' + a.sello, null, () => {
      datos.aliadas.splice(i, 1); guardar(); verNave();
    }, 'quitar')));

    $('nave-cuerpo').replaceChildren(...cuerpo);
    mostrar('nave');
  }

  // ---------- Mis gatos ----------
  function verGatos(volverA) {
    regreso = volverA;
    const k = reunidos();
    // Las de la puerta roja asoman de a una: Spina, Augurio, Onda y Ciuffo.
    const lista = ARTE.gatos.slice(0, k >= 4 ? 4 + Math.min(4, datos.rescatadas + 1) : 4);
    const esta = i => i < 4 ? i < k : datos.rescatadas > i - 4;
    $('gat-cuenta').textContent = 'mis gatos · ' + lista.filter((_, i) => esta(i)).length + ' de ' + lista.length;
    $('gat-lista').replaceChildren(...lista.map((g, i) => {
      // Los que ya llegaron se pueden visitar; los demás son solo sombra.
      const c = esta(i) ? boton('', 'gato', () => visitar(i, () => mostrar('gatos'))) : el('div', 'gato sombra');
      const dibujo = el('span'); dibujo.innerHTML = ARTE.gato(i);
      c.append(dibujo, el('b', '', esta(i) ? FICHAS_GATOS[i].apodo : i < 4 ? 'por llegar' : 'tras la puerta roja'));
      if (esta(i)) c.append(el('small', '', g.nombre));
      c.append(el('small', '', esta(i) ? PODERES[i].nombre + ': ' + PODERES[i].texto : '?'));
      return c;
    }));
    $('gat-nota').textContent = (k < 4 ? 'Cada llegada a Bellisimalandia trae uno.' : datos.rescatadas < 4 ? 'Tras la puerta roja hay más.' : 'Ya están las ocho en casa.') + ' Toca uno para visitarlo.';
    mostrar('gatos');
  }

  // ---------- Visitar a un gato ----------
  let visita = 0, pose = 0, salirVisita = inicio;
  function visitar(i, volverA) {
    visita = i; salirVisita = volverA;
    const f = FICHAS_GATOS[i];
    $('hab-nombre').textContent = f.apodo;
    $('hab-titulo').textContent = ARTE.gatos[i].nombre + ' · ' + f.lugar;
    $('hab-ficha').replaceChildren(f.carta ? dato('carta', f.carta) : dato('arcano', arcano(f.arcano)),dato('poder', PODERES[i].nombre), dato('le gusta', f.gusta));
    $('hab-historia').textContent = f.historia;
    posar(0);
    mostrar('habitat');
  }
  function posar(p) {
    pose = p;
    $('hab-escena').innerHTML = ARTE.habitat(visita, p);
    $('hab-poses').replaceChildren(...ARTE.poses.map((nombre, n) => {
      const b = boton(nombre, '', () => posar(n));
      b.setAttribute('aria-pressed', n === p);
      return b;
    }));
    if (p === 2) { SONIDO.iniciar(); SONIDO.efecto('ronroneo'); } // de guatita ronronea
  }
  const tocarGato = () => posar((pose + 1) % ARTE.poses.length);
  $('hab-escena').onclick = tocarGato;
  $('hab-volver').onclick = () => salirVisita();
  // En la carta de Bellisimalandia, cada gatito abre su hábitat.
  function elegirEnCarta(ev) {
    if (ev.target.closest('[data-fenira]')) return $('hog-vestidor').click();
    const zona = ev.target.closest('[data-gato]');
    if (zona) visitar(Number(zona.dataset.gato), cartaHogar);
  }
  $('hog-carta').addEventListener('click', elegirEnCarta);
  $('hog-carta').addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); elegirEnCarta(ev); } });
  $('hab-escena').addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); tocarGato(); } });

  // ---------- Compartir y naves aliadas ----------
  async function compartir() {
    const n = activa();
    const texto = `Mi nave es ${n.nombre} (${arcano(n.arcano)}, sello ${n.sello}). ¿Cuál es la tuya? ${saludo()}. ESTERTOR, de melitalove®.`;
    // La nave viaja después del #, que no se envía a ningún servidor.
    const url = location.protocol === 'https:'
      ? location.origin + location.pathname + '#aliada=' + encodeURIComponent([n.nombre, n.hueso, n.arcano, n.sello].join('~'))
      : '';
    try {
      if (navigator.share) await navigator.share(url ? { text: texto, url } : { text: texto });
      else { await navigator.clipboard.writeText((texto + ' ' + url).trim()); aviso('Copiado: pégalo donde quieras.'); }
    } catch (err) {
      if (err && err.name !== 'AbortError') aviso('No se pudo compartir.');
    }
  }

  // Lee una nave del enlace. Solo se acepta si cada dato tiene la forma esperada.
  let pendiente = null;
  function leerEnlace() {
    if (!location.hash.startsWith('#aliada=')) return;
    let partes = [];
    try { partes = decodeURIComponent(location.hash.slice(8)).split('~'); } catch {}
    history.replaceState(null, '', location.pathname + location.search);
    const [nombre, hueso, num, sello] = partes;
    const arc = Number(num);
    const valida = partes.length === 4 && /^\p{L}{2,16}$/u.test(nombre) && Object.hasOwn(HUESOS, hueso) &&
      /^\d{1,2}$/.test(num) && arc <= 21 && /^\d{1,2}-\d{1,2}-\d{1,2}$/.test(sello);
    if (!valida) return aviso('Ese enlace no trae una nave.');
    const igual = x => x.nombre === nombre && x.sello === sello;
    if (datos.naves.some(igual)) return aviso('Esa nave es tuya.');
    if (datos.aliadas.some(igual)) return aviso(nombre + ' ya está en tu radar.');
    pendiente = { nombre, hueso, arcano: arc, sello };
  }
  function verAliada() {
    $('ali-nombre').textContent = pendiente.nombre;
    $('ali-hueso').innerHTML = ARTE.nave(pendiente.hueso);
    $('ali-ficha').textContent = arcano(pendiente.arcano) + ' · sello ' + pendiente.sello;
    mostrar('aliada');
  }
  $('ali-si').onclick = () => {
    const nueva = pendiente; pendiente = null;
    if (datos.aliadas.length >= MAX_ALIADAS) { inicio(); return aviso('El radar está lleno: quita una nave aliada primero.'); }
    datos.aliadas.push(nueva); guardar(); inicio(); aviso(nueva.nombre + ' apareció en tu radar.');
  };
  $('ali-no').onclick = () => { pendiente = null; inicio(); };
  addEventListener('hashchange', () => { leerEnlace(); if (pendiente && !$('inicio').hidden) verAliada(); });

  // ---------- Botones ----------
  const acciones = {
    color() { datos.color = datos.color === 'visceral' ? 'abismo' : 'visceral'; },
    sonido() { datos.sonido = !datos.sonido; },
    volver() { tocando = false; regreso(); },
    salir() { SONIDO.iniciar(); inicio(); },
    continuar,
    compartir
  };
  document.querySelectorAll('[data-accion]').forEach(b => b.addEventListener('click', () => {
    acciones[b.dataset.accion](); guardar(); pintarAjustes();
  }));

  $('despertar').onclick = () => { SONIDO.iniciar(); abrirBloques($('bloques').hidden); };
  $('zarpar').onclick = () => { SONIDO.iniciar(); preparar(); };
  $('hog-puerta').onclick = cruzar;
  $('res-visitar').onclick = () => visitar(4 + PALOS.indexOf(palo), () => mostrar('rescate'));
  $('res-volver').onclick = porta;
  $('viajar').onclick = () => { SONIDO.iniciar(); preparar(); };
  $('mi-nave').onclick = () => { regreso = inicio; verNave(); };
  $('mis-gatos').onclick = () => verGatos(inicio);
  const cartaHogar = () => mostrar('hogar');
  $('ver-gatos').onclick = () => verGatos(cartaHogar);
  $('nave-volver').onclick = inicio;
  $('pausar').onclick = pausar;
  $('btn-radar').onclick = radar;
  // La luna responde a un segundo dedo sin soltar la nave.
  $('btn-luna').addEventListener('pointerdown', () => VIAJE.usarLuna());
  $('btn-luna').addEventListener('click', ev => { if (!ev.detail) VIAJE.usarLuna(); }); // teclado
  $('btn-onda').addEventListener('pointerdown', () => VIAJE.disparar());
  $('btn-onda').addEventListener('click', ev => { if (!ev.detail) VIAJE.disparar(); });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { pausar(); SONIDO.pausar(); }
    else if (!detenido()) SONIDO.iniciar();
  });
  // El sonido solo puede partir después de un toque.
  addEventListener('pointerdown', () => { if (!detenido()) SONIDO.iniciar(); }, { once: true });

  // La Afelio: 13 toques sobre la firma.
  let toques = 0;
  $('firma').textContent = `v${ESTERTOR_VERSION} · creado por melitalove®`;
  $('firma').addEventListener('click', () => {
    if (++toques < 13) return;
    toques = 0;
    if (!datos.naves.some(n => n.id === 'afelio')) datos.naves.push({ ...AFELIO, id: 'afelio', nacio: Date.now() });
    datos.activa = 'afelio'; guardar();
    inicio(); aviso('La Afelio despertó.');
  });

  // En Android, mantener el dedo no debe abrir el menú del navegador.
  $('app').addEventListener('contextmenu', ev => ev.preventDefault());

  document.body.insertAdjacentHTML('afterbegin', FENIRA.defs);
  $('ini-musa').innerHTML = ARTE.musa();
  pintarAjustes();
  leerEnlace();

  // ---------- Versiones ----------
  // El aviso espera a que termine la apertura, para que alcance a leerse.
  const novedad = soloAfelio ? 'La Afelio es ahora tu nave secreta. Crea tu nave principal en «mi nave».'
    : datos.version && datos.version !== ESTERTOR_VERSION ? 'Estertor se actualizó a la versión ' + ESTERTOR_VERSION + '.' : '';
  datos.version = ESTERTOR_VERSION; guardar();
  pendienteAviso = novedad;
  abrir(() => {
    if (!datos.historiaVista) return historia();
    inicio();
    if (pendienteAviso) { aviso(pendienteAviso); pendienteAviso = ''; }
  });

  function ofrecer(trabajador) {
    enEspera = trabajador;
    const canal = new MessageChannel();
    canal.port1.onmessage = ev => $('nueva-texto').textContent = 'Hay una versión nueva: v' + ev.data;
    trabajador.postMessage('version', [canal.port2]);
    pintarNueva();
  }

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    const sw = navigator.serviceWorker;
    let recargar = false;
    sw.addEventListener('controllerchange', () => { if (recargar) location.reload(); });
    $('actualizar').onclick = () => { recargar = true; enEspera.postMessage('activar'); };
    sw.register('sw.js', { updateViaCache: 'none' }).then(reg => {
      // Sin controlador es la primera instalación: no hay nada que actualizar.
      if (reg.waiting && sw.controller) ofrecer(reg.waiting);
      const vigilar = nuevo => nuevo && nuevo.addEventListener('statechange', () => {
        if (nuevo.state === 'installed' && sw.controller) ofrecer(nuevo);
      });
      vigilar(reg.installing); // la descarga puede haber empezado antes de llegar aquí
      reg.addEventListener('updatefound', () => vigilar(reg.installing));
      // Revisa al abrir y cada vez que se vuelve a la app.
      reg.update().catch(() => {});
      document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
    }).catch(() => {});
  }

  // ---------- Instalar ----------
  let invitacion = null;
  addEventListener('beforeinstallprompt', ev => { ev.preventDefault(); invitacion = ev; $('instalar').hidden = false; });
  addEventListener('appinstalled', () => { invitacion = null; $('instalar').hidden = true; });
  $('instalar').onclick = async () => {
    if (!invitacion) return;
    invitacion.prompt();
    await invitacion.userChoice;
    invitacion = null; $('instalar').hidden = true;
  };
})();
